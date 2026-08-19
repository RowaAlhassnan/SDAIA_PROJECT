"use client";

import { log } from "@/lib/log";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Account, Backend } from "@/lib/backend";
import { useLang } from "./language-provider";
import {
  BADGES,
  dayBefore,
  deedId,
  deedReward,
  evaluateBadges,
  levelFromXp,
  makeCode,
  makeId,
  questProgress,
  titleFor,
  today,
  wisdomReward,
} from "@/lib/journey";
import { authAvailable, getBackend, isFirebaseEnabled } from "@/lib/store";
import { authErrorKey, errorCodeOf } from "@/lib/auth";
import type {
  Deed,
  Fellowship,
  FellowshipMember,
  Friendship,
  Hero,
  MemberQuest,
  ProfileCard,
  Quest,
  QuestCategory,
  StageId,
} from "@/lib/types";
import { MAX_TAGLINE, buildProfileCard } from "@/lib/profile";
import { classifyHandle, normalizeUsername } from "@/lib/username";

/** How many of a hero's quests travel with them into the fellowship doc. */
const SHARED_QUEST_LIMIT = 6;

/** Picked at random when a hero is forged; changed any time in the profile. */
const STARTER_SIGILS = ["🦊", "🐺", "🦉", "🐉", "🦁", "🐢", "🦅", "🦌", "🐻", "🕊️"];

export const QUEST_COMPLETE_BONUS = 250;

export interface GameEvent {
  id: string;
  kind: "xp" | "level" | "badge" | "quest" | "wisdom" | "error";
  title: string;
  detail: string;
  icon: string;
  /** Promotes the event from a corner toast to a full-screen moment. */
  celebrate?: boolean;
}

interface GameContextValue {
  ready: boolean;
  uid: string | null;
  account: Account | null;
  online: boolean;
  backendKind: Backend["kind"] | null;
  hero: Hero | null;
  quests: Quest[];
  deeds: Deed[];
  fellowship: Fellowship | null;
  profile: ProfileCard | null;
  friends: Friendship[];
  events: GameEvent[];
  dismissEvent: (id: string) => void;
  createHero: (name: string, avatar: string, username?: string) => Promise<void>;
  claimUsername: (username: string) => Promise<boolean>;
  /**
   * Three-way on purpose. A failed lookup must never be reported as "taken" —
   * that turns an outage into a wall of false rejections.
   */
  usernameStatus: (username: string) => Promise<"free" | "taken" | "unknown">;
  findByHandle: (handle: string) => Promise<ProfileCard | null>;
  addQuest: (input: {
    title: string;
    why: string;
    category: QuestCategory;
    durationDays: number;
  }) => Promise<Quest>;
  logTriumph: (questId: string, text: string, stage: StageId) => Promise<void>;
  logWisdom: (
    questId: string,
    text: string,
    stage: StageId,
    lesson: string
  ) => Promise<void>;
  archiveQuest: (questId: string) => Promise<void>;
  foundFellowship: (name: string, motto: string) => Promise<string>;
  joinFellowship: (code: string) => Promise<boolean>;
  leaveFellowship: () => Promise<void>;
  refreshFellowship: () => Promise<void>;
  updateProfile: (patch: {
    name?: string;
    avatar?: string;
    tagline?: string;
  }) => Promise<void>;
  refreshFriends: () => Promise<void>;
  addFriendByCode: (code: string) => Promise<"ok" | "notfound" | "self" | "already">;
  removeFriend: (pairId: string) => Promise<void>;
  lookupProfile: (code: string) => Promise<ProfileCard | null>;
  callAi: <T>(path: string, payload: Record<string, unknown>) => Promise<T | null>;
  signUpWithEmail: (
    email: string,
    password: string,
    name: string,
    username?: string
  ) => Promise<boolean>;
  /** Carried from sign-up to hero creation, so it is asked for exactly once. */
  pendingIdentity: { name: string; username: string | null } | null;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
  signOut: () => Promise<void>;
  resetEverything: () => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { t, tl } = useLang();
  const backendRef = useRef<Backend | null>(null);
  const [ready, setReady] = useState(false);
  const [uid, setUid] = useState<string | null>(null);
  const [hero, setHero] = useState<Hero | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [deeds, setDeeds] = useState<Deed[]>([]);
  const [fellowship, setFellowship] = useState<Fellowship | null>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [profile, setProfile] = useState<ProfileCard | null>(null);
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [online, setOnline] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingIdentity, setPendingIdentity] = useState<
    { name: string; username: string | null } | null
  >(null);
  const createHeroRef = useRef<GameContextValue["createHero"] | null>(null);

  const push = useCallback((e: Omit<GameEvent, "id">) => {
    setEvents((prev) => [...prev, { ...e, id: makeId("e") }]);
  }, []);

  const dismissEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  /** Never swallow a failed write — the hero needs to know it did not land. */
  const reportError = useCallback(
    (err: unknown, title: string, detail: string) => {
      log.error(title, err);
      push({ kind: "error", icon: "⚠️", title, detail });
    },
    [push]
  );

  /* ---------------------------------------------------------------- */
  /*  Boot                                                            */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    let cancelled = false;
    let stopAccount: (() => void) | undefined;

    // Nothing can sign in, so nothing should appear signed in.
    if (!authAvailable) {
      setReady(true);
      return;
    }

    (async () => {
      const backend = await getBackend();
      backendRef.current = backend;

      // The account is the source of truth. No account means no chronicle —
      // there is no anonymous session to fall back on.
      stopAccount = backend.onAccountChange(async (next) => {
        if (cancelled) return;
        setAccount(next);

        if (!next) {
          setUid(null);
          setHero(null);
          setQuests([]);
          setDeeds([]);
          setFellowship(null);
          setReady(true);
          return;
        }

        try {
          const bundle = await backend.load(next.uid);
          if (cancelled) return;
          setUid(next.uid);
          setHero(bundle.hero);
          setQuests(bundle.quests);
          setDeeds(bundle.deeds);
          if (bundle.hero?.fellowshipCode) {
            const f = await backend.getFellowship(bundle.hero.fellowshipCode);
            if (!cancelled) setFellowship(f);
          }
        } catch (err) {
          log.error("Failed to open the chronicle:", err);
        } finally {
          if (!cancelled) setReady(true);
        }
      });
    })();

    return () => {
      cancelled = true;
      stopAccount?.();
    };
  }, []);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  // Live fellowship: companions move on the map as they walk, without a reload.
  useEffect(() => {
    const code = hero?.fellowshipCode;
    if (!code) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const backend = await getBackend();
      if (cancelled) return;
      stop = backend.subscribeFellowship(code, setFellowship);
    })();
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [hero?.fellowshipCode]);

  /* ---------------------------------------------------------------- */
  /*  Helpers                                                         */
  /* ---------------------------------------------------------------- */

  const memberSnapshot = useCallback(
    (h: Hero, allDeeds: Deed[], allQuests: Quest[]): FellowshipMember => ({
      id: h.id,
      name: h.name,
      avatar: h.avatar,
      xp: h.xp,
      wisdom: h.wisdom,
      streak: h.streak,
      deeds: allDeeds.length,
      // Enough of each quest for a companion to appear on someone else's map.
      quests: allQuests
        .filter((q) => !q.archived && !q.completedAt)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, SHARED_QUEST_LIMIT)
        .map<MemberQuest>((q) => ({
          id: q.id,
          title: q.title,
          category: q.category,
          deedsDone: q.deedsDone,
          durationDays: q.durationDays,
          stage: questProgress(q).currentStage.id,
        })),
    }),
    []
  );

  const persistHero = useCallback(
    async (next: Hero, allDeeds: Deed[], allQuests: Quest[]) => {
      setHero(next);
      const backend = backendRef.current;
      if (!backend || !uid) return;
      try {
        await backend.putHero(uid, next);
      } catch (err) {
        reportError(err, t("err.title"), t("err.save"));
      }
      if (next.fellowshipCode) {
        await backend
          .upsertMember(next.fellowshipCode, memberSnapshot(next, allDeeds, allQuests))
          .catch(() => {});
      }
    },
    [uid, memberSnapshot, reportError, t]
  );

  /** Applies XP, streak movement, level-up and badge checks in one place. */
  const applyOutcome = useCallback(
    async (
      quest: Quest,
      deed: Deed,
      gain: { xp: number; wisdom: number },
      keepStreakOnly: boolean
    ) => {
      if (!hero) return;
      const backend = backendRef.current;
      const day = deed.day;
      const beforeLevel = levelFromXp(hero.xp);

      // Contiguity is earned by *any* engagement, including a logged stumble —
      // that is the point of wisdom lessons. The streak only *grows* on a
      // triumph, and at most once per day however many quests are running.
      let streak = hero.streak;
      const contiguous =
        hero.lastActiveDay === day || hero.lastActiveDay === dayBefore(day);
      if (keepStreakOnly) {
        if (hero.lastActiveDay !== day) streak = contiguous ? streak : 0;
      } else if (hero.lastTriumphDay !== day) {
        streak = contiguous ? streak + 1 : 1;
      }

      const nextDeeds = [...deeds, deed];
      const nextQuest: Quest = {
        ...quest,
        deedsDone: quest.deedsDone + (keepStreakOnly ? 0 : 1),
        stumbles: quest.stumbles + (keepStreakOnly ? 1 : 0),
      };

      let bonus = 0;
      const finished =
        !nextQuest.completedAt && nextQuest.deedsDone >= nextQuest.durationDays;
      if (finished) {
        nextQuest.completedAt = Date.now();
        bonus = QUEST_COMPLETE_BONUS;
      }

      const nextQuests = quests.map((q) => (q.id === nextQuest.id ? nextQuest : q));

      let nextHero: Hero = {
        ...hero,
        xp: hero.xp + gain.xp + bonus,
        wisdom: hero.wisdom + gain.wisdom,
        streak,
        bestStreak: Math.max(hero.bestStreak, streak),
        resilience: hero.resilience + (keepStreakOnly ? 1 : 0),
        lastActiveDay: day,
        lastTriumphDay: keepStreakOnly ? hero.lastTriumphDay : day,
      };

      const unlocked = evaluateBadges({
        hero: nextHero,
        quests: nextQuests,
        deeds: nextDeeds,
        inFellowship: Boolean(nextHero.fellowshipCode),
      });
      const fresh = unlocked.filter((b) => !nextHero.badges.includes(b));
      if (fresh.length) nextHero = { ...nextHero, badges: unlocked };

      setDeeds(nextDeeds);
      setQuests(nextQuests);
      await persistHero(nextHero, nextDeeds, nextQuests);
      if (backend && uid) {
        try {
          await backend.putDeed(uid, deed);
          await backend.putQuest(uid, nextQuest);
        } catch (err) {
          reportError(err, t("err.title"), t("err.save"));
        }
      }

      if (keepStreakOnly) {
        push({
          kind: "wisdom",
          icon: "📖",
          title: t("toast.wisdomTitle", { n: gain.wisdom }),
          detail: t("toast.wisdomBody"),
        });
      } else {
        push({
          kind: "xp",
          icon: "⚡",
          title: t("toast.xpTitle", { n: gain.xp }),
          detail:
            streak > 1 ? t("toast.streakBody", { n: streak }) : t("toast.deedBody"),
        });
      }

      if (finished) {
        push({
          kind: "quest",
          icon: "👑",
          title: t("toast.questDoneTitle"),
          detail: t("toast.questDoneBody", {
            title: quest.title,
            xp: QUEST_COMPLETE_BONUS,
          }),
          celebrate: true,
        });
      }

      const afterLevel = levelFromXp(nextHero.xp);
      if (afterLevel > beforeLevel) {
        push({
          kind: "level",
          icon: "🌟",
          title: t("toast.levelTitle", { n: afterLevel }),
          detail: t("toast.levelBody", { title: tl(titleFor(afterLevel)) }),
          celebrate: true,
        });
      }

      fresh.forEach((id) => {
        const def = BADGES.find((b) => b.id === id);
        if (def)
          push({
            kind: "badge",
            icon: def.icon,
            title: t("toast.badgeTitle", { name: tl(def.name) }),
            detail: tl(def.desc),
          });
      });
    },
    [hero, deeds, quests, persistHero, push, uid, t, tl, reportError]
  );

  /**
   * Some badges unlock outside of a deed — founding a fellowship, opening a
   * second quest. Sweep after every state change so they land immediately.
   */
  useEffect(() => {
    if (!hero) return;
    const unlocked = evaluateBadges({
      hero,
      quests,
      deeds,
      inFellowship: Boolean(hero.fellowshipCode),
    });
    const fresh = unlocked.filter((b) => !hero.badges.includes(b));
    if (!fresh.length) return;
    persistHero({ ...hero, badges: unlocked }, deeds, quests);
    fresh.forEach((id) => {
      const def = BADGES.find((b) => b.id === id);
      if (def)
        push({
          kind: "badge",
          icon: def.icon,
          title: t("toast.badgeTitle", { name: tl(def.name) }),
          detail: tl(def.desc),
        });
    });
  }, [hero, quests, deeds, persistHero, push, t, tl]);

  /**
   * A signed-in account with no hero gets one straight away. There is no
   * character-creation step: the name and handle come from sign-up, and the
   * sigil is picked for you and changed later in the profile.
   */
  const forging = useRef(false);
  useEffect(() => {
    if (!ready || !uid || hero || !account || forging.current) return;
    forging.current = true;
    const name = pendingIdentity?.name || account.displayName || "Nameless One";
    const sigil = STARTER_SIGILS[Math.floor(Math.random() * STARTER_SIGILS.length)];
    createHeroRef.current?.(name, sigil, pendingIdentity?.username ?? undefined);
  }, [ready, uid, hero, account, pendingIdentity]);

  /**
   * Keeps the public card in step with the chronicle. Only ever writes the
   * hero's own profile, and only when something on the card actually changed.
   */
  useEffect(() => {
    const backend = backendRef.current;
    if (!backend || !hero || !uid) return;
    const code = hero.profileCode;
    if (!code) {
      persistHero({ ...hero, profileCode: makeCode() }, deeds, quests);
      return;
    }

    const next = buildProfileCard(hero, quests, deeds.length, code, Date.now());
    const same =
      profile &&
      profile.name === next.name &&
      profile.avatar === next.avatar &&
      profile.tagline === next.tagline &&
      profile.xp === next.xp &&
      profile.streak === next.streak &&
      profile.deeds === next.deeds &&
      profile.badges === next.badges &&
      JSON.stringify(profile.quests) === JSON.stringify(next.quests);
    if (same) return;

    setProfile(next);
    backend.putProfile(next).catch(() => {});
    // Push the same card into every friendship. Without this, the copy taken
    // when the friendship was accepted would never change, and a friend would
    // sit frozen on your journey map at the progress they had that day.
    friends.forEach((f) => {
      backend.updateFriendCard(f.id, next).catch(() => {});
    });
  }, [hero, quests, deeds, uid, profile, persistHero, friends]);

  const refreshFriends = useCallback(async () => {
    const backend = backendRef.current;
    if (!backend || !uid) return;
    try {
      setFriends(await backend.listFriends(uid));
    } catch (err) {
      log.error("Could not load friends:", err);
    }
  }, [uid]);

  // Friendships stream, so a friend's progress moves without a reload.
  useEffect(() => {
    if (!uid) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const backend = await getBackend();
      if (cancelled) return;
      stop = backend.subscribeFriends(uid, setFriends);
    })();
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [uid]);

  /* ---------------------------------------------------------------- */
  /*  Actions                                                         */
  /* ---------------------------------------------------------------- */

  const createHero = useCallback(
    async (name: string, avatar: string, username?: string) => {
      const backend = backendRef.current;
      const id = uid ?? (await backend?.currentUid());
      if (!id) return; // no account, no chronicle
      const newHero: Hero = {
        id,
        name: name.trim() || "Nameless One",
        avatar,
        xp: 0,
        wisdom: 0,
        createdAt: Date.now(),
        streak: 0,
        bestStreak: 0,
        resilience: 0,
        lastActiveDay: null,
        lastTriumphDay: null,
        badges: [],
        fellowshipCode: null,
        // The friend code doubles as the public profile's document id.
        profileCode: makeCode(),
        username: username ? normalizeUsername(username) : null,
        tagline: "",
      };
      setUid(id);
      setHero(newHero);
      await backend?.putHero(id, newHero);
      // Sign-up already claimed it; claiming again would fail (the document
      // exists) and wrongly strip a name this hero rightfully owns.
      const alreadyClaimed = pendingIdentity?.username === newHero.username;
      if (newHero.username && !alreadyClaimed) {
        // A lost race here leaves the hero without a handle, not without a
        // hero — they can claim another from their profile.
        const won = await backend?.claimUsername(newHero.username, id, null);
        if (!won) {
          const stripped = { ...newHero, username: null };
          setHero(stripped);
          await backend?.putHero(id, stripped);
        }
      }
      push({
        kind: "level",
        icon: "🕯️",
        title: t("toast.startTitle"),
        detail: t("toast.startBody", {
          name: newHero.name,
          title: tl(titleFor(1)),
        }),
      });
    },
    [uid, push, t, tl, pendingIdentity]
  );

  createHeroRef.current = createHero;

  const addQuest = useCallback(
    async (input: {
      title: string;
      why: string;
      category: QuestCategory;
      durationDays: number;
    }) => {
      const quest: Quest = {
        id: makeId("q"),
        title: input.title.trim(),
        why: input.why.trim(),
        category: input.category,
        durationDays: Math.max(5, Math.min(365, input.durationDays)),
        createdAt: Date.now(),
        completedAt: null,
        deedsDone: 0,
        stumbles: 0,
        archived: false,
      };
      setQuests((prev) => [...prev, quest]);
      if (backendRef.current && uid) await backendRef.current.putQuest(uid, quest);
      push({
        kind: "quest",
        icon: "🗺️",
        title: t("toast.questNewTitle"),
        detail: t("toast.questNewBody", {
          title: quest.title,
          days: quest.durationDays,
        }),
      });
      return quest;
    },
    [uid, push, t]
  );

  const logTriumph = useCallback(
    async (questId: string, text: string, stage: StageId) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest || !hero) return;
      const xp = deedReward(hero);
      const day = today();
      const deed: Deed = {
        id: deedId(questId, day),
        questId,
        day,
        text,
        stage,
        outcome: "triumph",
        xp,
        at: Date.now(),
      };
      await applyOutcome(quest, deed, { xp, wisdom: 0 }, false);
    },
    [quests, hero, applyOutcome]
  );

  const logWisdom = useCallback(
    async (questId: string, text: string, stage: StageId, lesson: string) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest || !hero) return;
      const gain = wisdomReward();
      const day = today();
      const deed: Deed = {
        id: deedId(questId, day),
        questId,
        day,
        text,
        stage,
        outcome: "wisdom",
        xp: gain.xp,
        lesson: lesson.trim(),
        at: Date.now(),
      };
      await applyOutcome(quest, deed, gain, true);
    },
    [quests, hero, applyOutcome]
  );

  const archiveQuest = useCallback(
    async (questId: string) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest) return;
      const next = { ...quest, archived: true };
      setQuests((prev) => prev.map((q) => (q.id === questId ? next : q)));
      if (backendRef.current && uid) await backendRef.current.putQuest(uid, next);
    },
    [quests, uid]
  );

  const foundFellowship = useCallback(
    async (name: string, motto: string) => {
      if (!hero || !backendRef.current) return "";
      const code = makeCode();
      const f: Fellowship = {
        code,
        name: name.trim() || "The Unnamed Company",
        motto: motto.trim(),
        createdAt: Date.now(),
        members: { [hero.id]: memberSnapshot(hero, deeds, quests) },
      };
      await backendRef.current.createFellowship(f);
      const stored = await backendRef.current.getFellowship(code);
      setFellowship(stored ?? f);
      const nextHero = { ...hero, fellowshipCode: code };
      await persistHero(nextHero, deeds, quests);
      push({
        kind: "badge",
        icon: "🤝",
        title: t("toast.felFoundedTitle"),
        detail: t("toast.felFoundedBody", { code }),
      });
      return code;
    },
    [hero, deeds, quests, memberSnapshot, persistHero, push, t]
  );

  const joinFellowship = useCallback(
    async (rawCode: string) => {
      if (!hero || !backendRef.current) return false;
      const code = rawCode.trim().toUpperCase();
      const f = await backendRef.current.getFellowship(code);
      if (!f) return false;
      await backendRef.current.upsertMember(code, memberSnapshot(hero, deeds, quests));
      const refreshed = await backendRef.current.getFellowship(code);
      setFellowship(refreshed);
      await persistHero({ ...hero, fellowshipCode: code }, deeds, quests);
      push({
        kind: "badge",
        icon: "🤝",
        title: t("toast.felJoinedTitle", { name: f.name }),
        detail: t("toast.felJoinedBody"),
      });
      return true;
    },
    [hero, deeds, quests, memberSnapshot, persistHero, push, t]
  );

  const leaveFellowship = useCallback(async () => {
    if (!hero?.fellowshipCode || !backendRef.current) return;
    await backendRef.current.removeMember(hero.fellowshipCode, hero.id);
    setFellowship(null);
    await persistHero({ ...hero, fellowshipCode: null }, deeds, quests);
  }, [hero, deeds, quests, persistHero]);

  const refreshFellowship = useCallback(async () => {
    if (!hero?.fellowshipCode || !backendRef.current) return;
    const f = await backendRef.current.getFellowship(hero.fellowshipCode);
    setFellowship(f);
  }, [hero]);

  const updateProfile = useCallback(
    async (patch: {
      name?: string;
      avatar?: string;
      tagline?: string;
    }) => {
      if (!hero) return;
      const next: Hero = {
        ...hero,
        name: patch.name?.trim() || hero.name,
        avatar: patch.avatar || hero.avatar,
        tagline:
          patch.tagline !== undefined
            ? patch.tagline.slice(0, MAX_TAGLINE)
            : hero.tagline,
        // A hero created before profiles existed gets a code on first edit.
        profileCode: hero.profileCode ?? makeCode(),
      };
      await persistHero(next, deeds, quests);
    },
    [hero, deeds, quests, persistHero]
  );

  const usernameStatus = useCallback(
    async (username: string): Promise<"free" | "taken" | "unknown"> => {
      const backend = backendRef.current;
      if (!backend) return "unknown";
      try {
        return (await backend.isUsernameFree(normalizeUsername(username)))
          ? "free"
          : "taken";
      } catch (err) {
        log.error("username lookup failed:", err);
        return "unknown";
      }
    },
    []
  );

  const claimUsername = useCallback(
    async (username: string) => {
      const backend = backendRef.current;
      if (!backend || !hero || !uid) return false;
      const next = normalizeUsername(username);
      const won = await backend.claimUsername(next, uid, hero.username ?? null);
      if (won) await persistHero({ ...hero, username: next }, deeds, quests);
      return won;
    },
    [hero, uid, deeds, quests, persistHero]
  );

  /** Resolves either form of identity: @username or a friend code. */
  const findByHandle = useCallback(async (handle: string) => {
    const backend = backendRef.current;
    if (!backend) return null;
    const kind = classifyHandle(handle);
    if (kind === "username") {
      return backend.getProfileByUsername(normalizeUsername(handle)).catch(() => null);
    }
    if (kind === "code") {
      return backend
        .getProfile(handle.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""))
        .catch(() => null);
    }
    return null;
  }, []);

  const lookupProfile = useCallback(async (code: string) => {
    const backend = backendRef.current;
    if (!backend) return null;
    return backend.getProfile(code.trim().toUpperCase()).catch(() => null);
  }, []);

  const addFriendByCode = useCallback(
    async (code: string): Promise<"ok" | "notfound" | "self" | "already"> => {
      const backend = backendRef.current;
      if (!backend || !hero || !uid) return "notfound";

      const theirs = await findByHandle(code);
      if (!theirs) return "notfound";
      if (theirs.uid === uid) return "self";
      if (friends.some((f) => f.members.includes(theirs.uid))) return "already";

      const mine =
        profile ??
        buildProfileCard(hero, quests, deeds.length, hero.profileCode ?? makeCode(), Date.now());

      await backend.addFriend(mine, theirs);
      await refreshFriends();
      push({
        kind: "badge",
        icon: "🤝",
        title: t("friends.addedTitle", { name: theirs.name }),
        detail: t("friends.addedBody"),
      });
      return "ok";
    },
    [hero, uid, friends, profile, quests, deeds.length, refreshFriends, push, t, findByHandle]
  );

  const removeFriend = useCallback(
    async (id: string) => {
      await backendRef.current?.removeFriend(id).catch(() => {});
      setFriends((prev) => prev.filter((f) => f.id !== id));
    },
    []
  );

  /**
   * Calls one of our own AI routes with proof of who is asking. Resolves null
   * on any failure — every caller must have a path that works without AI.
   */
  const callAi = useCallback(
    async <T,>(path: string, payload: Record<string, unknown>): Promise<T | null> => {
      const backend = backendRef.current;
      if (!backend) return null;
      try {
        const idToken = await backend.idToken();
        if (!idToken) return null;
        const res = await fetch(path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, idToken }),
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
      } catch {
        return null;
      }
    },
    []
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  /** Loads the chronicle a freshly-authenticated uid owns. Linking keeps the
   *  same uid, so an in-memory hero simply stays put. */
  const adoptSession = useCallback(async (id: string) => {
    const backend = backendRef.current;
    if (!backend) return;
    setUid(id);
    const bundle = await backend.load(id);
    if (bundle.hero) {
      setHero(bundle.hero);
      setQuests(bundle.quests);
      setDeeds(bundle.deeds);
    }
  }, []);

  /** Turns any auth failure into one translated, non-leaking message. */
  const handleAuthError = useCallback(
    (err: unknown): boolean => {
      const key = authErrorKey(errorCodeOf(err));
      if (!key) return false; // user dismissed a popup — say nothing
      log.error("auth:", errorCodeOf(err));
      setAuthError(t(key));
      return true;
    },
    [t]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, name: string, username?: string) => {
      const backend = backendRef.current;
      if (!backend?.signUpWithEmail) return false;
      setAuthError(null);
      try {
        const id = await backend.signUpWithEmail(email, password, name);
        // The name can only be claimed now — the rules require an owner, and
        // there was no signed-in user a moment ago.
        let claimed: string | null = null;
        if (username) {
          const wanted = normalizeUsername(username);
          claimed = (await backend.claimUsername(wanted, id, null)) ? wanted : null;
          if (!claimed) setAuthError(t("user.errClaim"));
        }
        setPendingIdentity({ name, username: claimed });
        await adoptSession(id);
        return true;
      } catch (err) {
        handleAuthError(err);
        return false;
      }
    },
    [adoptSession, handleAuthError, t]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const backend = backendRef.current;
      if (!backend?.signInWithEmail) return false;
      setAuthError(null);
      try {
        await adoptSession(await backend.signInWithEmail(email, password));
        return true;
      } catch (err) {
        handleAuthError(err);
        return false;
      }
    },
    [adoptSession, handleAuthError]
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    await backendRef.current?.sendPasswordReset?.(email).catch(() => {});
  }, []);

  const sendVerification = useCallback(async () => {
    await backendRef.current?.sendVerification?.().catch(() => {});
  }, []);

  const deleteAccount = useCallback(async () => {
    const backend = backendRef.current;
    if (!backend?.deleteAccount || !uid) return;
    try {
      await backend.deleteAccount(uid);
      if (typeof window !== "undefined") window.location.href = "/";
    } catch (err) {
      handleAuthError(err);
    }
  }, [uid, handleAuthError]);

  const signOut = useCallback(async () => {
    await backendRef.current?.signOut();
    setHero(null);
    setQuests([]);
    setDeeds([]);
    setFellowship(null);
    setUid(null);
    if (typeof window !== "undefined") window.location.href = "/";
  }, []);

  const resetEverything = useCallback(async () => {
    await backendRef.current?.signOut();
    setHero(null);
    setQuests([]);
    setDeeds([]);
    setFellowship(null);
    setUid(null);
    if (typeof window !== "undefined") window.location.href = "/";
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({
      ready,
      uid,
      account,
      online,
      backendKind: backendRef.current?.kind ?? (isFirebaseEnabled ? "firebase" : "local"),
      hero,
      quests,
      deeds,
      fellowship,
      profile,
      friends,
      events,
      dismissEvent,
      createHero,
      addQuest,
      logTriumph,
      logWisdom,
      archiveQuest,
      foundFellowship,
      joinFellowship,
      leaveFellowship,
      refreshFellowship,
      updateProfile,
      claimUsername,
      usernameStatus,
      findByHandle,
      refreshFriends,
      addFriendByCode,
      removeFriend,
      lookupProfile,
      callAi,
      signUpWithEmail,
      signInWithEmail,
      sendPasswordReset,
      sendVerification,
      deleteAccount,
      authError,
      clearAuthError,
      pendingIdentity,
      signOut,
      resetEverything,
    }),
    [
      ready,
      uid,
      account,
      online,
      hero,
      quests,
      deeds,
      fellowship,
      profile,
      friends,
      events,
      dismissEvent,
      createHero,
      addQuest,
      logTriumph,
      logWisdom,
      archiveQuest,
      foundFellowship,
      joinFellowship,
      leaveFellowship,
      refreshFellowship,
      updateProfile,
      claimUsername,
      usernameStatus,
      findByHandle,
      refreshFriends,
      addFriendByCode,
      removeFriend,
      lookupProfile,
      callAi,
      signUpWithEmail,
      signInWithEmail,
      sendPasswordReset,
      sendVerification,
      deleteAccount,
      authError,
      clearAuthError,
      pendingIdentity,
      signOut,
      resetEverything,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

/** Convenience: the quests still in play, most recent first. */
export function useActiveQuests() {
  const { quests } = useGame();
  return useMemo(
    () =>
      quests
        .filter((q) => !q.archived && !q.completedAt)
        .sort((a, b) => b.createdAt - a.createdAt),
    [quests]
  );
}

export { questProgress };
