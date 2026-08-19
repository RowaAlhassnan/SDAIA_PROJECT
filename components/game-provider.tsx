"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Backend } from "@/lib/backend";
import { useLang } from "./language-provider";
import {
  BADGES,
  dayBefore,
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
import { getBackend, isFirebaseEnabled } from "@/lib/store";
import type {
  ArchetypeId,
  Deed,
  Fellowship,
  FellowshipMember,
  Hero,
  MemberQuest,
  Quest,
  QuestCategory,
  StageId,
} from "@/lib/types";

/** How many of a hero's quests travel with them into the fellowship doc. */
const SHARED_QUEST_LIMIT = 6;

export const QUEST_COMPLETE_BONUS = 250;

export interface GameEvent {
  id: string;
  kind: "xp" | "level" | "badge" | "quest" | "wisdom";
  title: string;
  detail: string;
  icon: string;
  /** Promotes the event from a corner toast to a full-screen moment. */
  celebrate?: boolean;
}

interface GameContextValue {
  ready: boolean;
  uid: string | null;
  backendKind: Backend["kind"] | null;
  hero: Hero | null;
  quests: Quest[];
  deeds: Deed[];
  fellowship: Fellowship | null;
  events: GameEvent[];
  dismissEvent: (id: string) => void;
  createHero: (name: string, avatar: string, archetype: ArchetypeId) => Promise<void>;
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
  signInWithGoogle: () => Promise<void>;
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

  const push = useCallback((e: Omit<GameEvent, "id">) => {
    setEvents((prev) => [...prev, { ...e, id: makeId("e") }]);
  }, []);

  const dismissEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Boot                                                            */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const backend = await getBackend();
      backendRef.current = backend;
      try {
        const id = await backend.signIn();
        const bundle = await backend.load(id);
        if (cancelled) return;
        setUid(id);
        setHero(bundle.hero);
        setQuests(bundle.quests);
        setDeeds(bundle.deeds);
        if (bundle.hero?.fellowshipCode) {
          const f = await backend.getFellowship(bundle.hero.fellowshipCode);
          if (!cancelled) setFellowship(f);
        }
      } catch (err) {
        console.error("Failed to open the chronicle:", err);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Helpers                                                         */
  /* ---------------------------------------------------------------- */

  const memberSnapshot = useCallback(
    (h: Hero, allDeeds: Deed[], allQuests: Quest[]): FellowshipMember => ({
      id: h.id,
      name: h.name,
      avatar: h.avatar,
      archetype: h.archetype,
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
      await backend.putHero(uid, next);
      if (next.fellowshipCode) {
        await backend
          .upsertMember(next.fellowshipCode, memberSnapshot(next, allDeeds, allQuests))
          .catch(() => {});
      }
    },
    [uid, memberSnapshot]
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
        await backend.putDeed(uid, deed);
        await backend.putQuest(uid, nextQuest);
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
    [hero, deeds, quests, persistHero, push, uid, t, tl]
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

  /* ---------------------------------------------------------------- */
  /*  Actions                                                         */
  /* ---------------------------------------------------------------- */

  const createHero = useCallback(
    async (name: string, avatar: string, archetype: ArchetypeId) => {
      const backend = backendRef.current;
      const id = uid ?? (await backend!.signIn());
      const newHero: Hero = {
        id,
        name: name.trim() || "Nameless One",
        avatar,
        archetype,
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
      };
      setUid(id);
      setHero(newHero);
      await backend?.putHero(id, newHero);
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
    [uid, push, t, tl]
  );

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
      const xp = deedReward(hero, stage, Boolean(hero.fellowshipCode));
      const deed: Deed = {
        id: makeId("d"),
        questId,
        day: today(),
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
      const gain = wisdomReward(hero);
      const deed: Deed = {
        id: makeId("d"),
        questId,
        day: today(),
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

  const signInWithGoogle = useCallback(async () => {
    const backend = backendRef.current;
    if (!backend?.signInWithGoogle) return;
    const id = await backend.signInWithGoogle();
    const bundle = await backend.load(id);
    setUid(id);
    setHero(bundle.hero);
    setQuests(bundle.quests);
    setDeeds(bundle.deeds);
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
      backendKind: backendRef.current?.kind ?? (isFirebaseEnabled ? "firebase" : "local"),
      hero,
      quests,
      deeds,
      fellowship,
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
      signInWithGoogle,
      resetEverything,
    }),
    [
      ready,
      uid,
      hero,
      quests,
      deeds,
      fellowship,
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
      signInWithGoogle,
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
