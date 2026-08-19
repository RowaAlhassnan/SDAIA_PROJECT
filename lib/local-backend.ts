import type { Account, Backend, HeroBundle } from "./backend";
import type {
  Backdrop,
  Deed,
  Fellowship,
  FellowshipMember,
  Friendship,
  Hero,
  ProfileCard,
  Quest,
} from "./types";
import { pairId } from "./profile";
import { localSocial } from "./local-social";

/**
 * Zero-config backend. Everything lives in localStorage so the app is fully
 * playable before Firebase credentials exist. Same interface as the Firestore
 * backend, so switching is a one-line change (add .env.local and reload).
 */

const K = {
  uid: "lq:uid",
  hero: (uid: string) => `lq:${uid}:hero`,
  quests: (uid: string) => `lq:${uid}:quests`,
  deeds: (uid: string) => `lq:${uid}:deeds`,
  fellowship: (code: string) => `lq:fellowship:${code.toUpperCase()}`,
  profile: (code: string) => `lq:profile:${code.toUpperCase()}`,
  profileIndex: "lq:profiles",
  friends: (uid: string) => `lq:${uid}:friends`,
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota — ignore */
  }
}

/** Rival heroes so a solo player still has a leaderboard to fight for. */
export const COMPANIONS: FellowshipMember[] = [
  {
    id: "npc-lyra",
    name: "Lyra",
    avatar: "🦊",
    xp: 640,
    wisdom: 45,
    streak: 9,
    deeds: 26,
    quests: [
      {
        id: "npc-lyra-q1",
        title: "Run 5k without stopping",
        category: "fitness",
        deedsDone: 19,
        durationDays: 30,
        stage: "ordeal",
      },
      {
        id: "npc-lyra-q2",
        title: "10 minutes of stillness",
        category: "mind",
        deedsDone: 12,
        durationDays: 21,
        stage: "mentor",
      },
    ],
    npc: true,
  },
  {
    id: "npc-kade",
    name: "Kade",
    avatar: "🐺",
    xp: 880,
    wisdom: 15,
    streak: 4,
    deeds: 33,
    quests: [
      {
        id: "npc-kade-q1",
        title: "Gym 4 times a week",
        category: "fitness",
        deedsDone: 26,
        durationDays: 30,
        stage: "return",
      },
    ],
    npc: true,
  },
  {
    id: "npc-nour",
    name: "Nour",
    avatar: "🦉",
    xp: 410,
    wisdom: 120,
    streak: 12,
    deeds: 18,
    quests: [
      {
        id: "npc-nour-q1",
        title: "Read 20 books",
        category: "reading",
        deedsDone: 9,
        durationDays: 60,
        stage: "trials",
      },
      {
        id: "npc-nour-q2",
        title: "Learn Spanish",
        category: "learning",
        deedsDone: 14,
        durationDays: 30,
        stage: "mentor",
      },
    ],
    npc: true,
  },
  {
    id: "npc-teo",
    name: "Teo",
    avatar: "🐢",
    xp: 265,
    wisdom: 30,
    streak: 3,
    deeds: 11,
    quests: [
      {
        id: "npc-teo-q1",
        title: "Ship a side project",
        category: "craft",
        deedsDone: 5,
        durationDays: 21,
        stage: "trials",
      },
      {
        id: "npc-teo-q2",
        title: "Walk 10k steps",
        category: "fitness",
        deedsDone: 4,
        durationDays: 14,
        stage: "call",
      },
    ],
    npc: true,
  },
];

export class LocalBackend implements Backend {
  readonly kind = "local" as const;

  // Development stand-ins; see ./local-social.
  searchProfiles = localSocial.searchProfiles;
  listRecentProfiles = localSocial.listRecentProfiles;
  subscribeFriends = localSocial.subscribeFriends;
  sendFriendRequest = localSocial.sendFriendRequest;
  subscribeRequests = localSocial.subscribeRequests;
  acceptFriendRequest = localSocial.acceptFriendRequest;
  declineFriendRequest = localSocial.declineFriendRequest;
  heartbeat = localSocial.heartbeat;
  goOffline = localSocial.goOffline;
  subscribePresence = localSocial.subscribePresence;
  sendLobbyMessage = localSocial.sendLobbyMessage;
  subscribeLobby = localSocial.subscribeLobby;
  setTyping = localSocial.setTyping;
  subscribeTyping = localSocial.subscribeTyping;
  sendDirect = localSocial.sendDirect;
  subscribeThreads = localSocial.subscribeThreads;
  subscribeDirect = localSocial.subscribeDirect;
  markThreadRead = localSocial.markThreadRead;
  createRoom = localSocial.createRoom;
  getRoom = localSocial.getRoom;
  joinRoom = localSocial.joinRoom;
  leaveRoom = localSocial.leaveRoom;
  subscribeRoom = localSocial.subscribeRoom;
  postRoomEvent = localSocial.postRoomEvent;
  subscribeRoomFeed = localSocial.subscribeRoomFeed;

  /**
   * Development only. There is no identity provider offline, so this stands in
   * for one — it is reachable solely when NEXT_PUBLIC_ALLOW_LOCAL_DEV is set.
   */
  async currentUid(): Promise<string | null> {
    let uid = read<string>(K.uid, "");
    if (!uid) {
      uid = "local-" + Math.random().toString(36).slice(2, 10);
      write(K.uid, uid);
    }
    return uid;
  }

  /** No identity provider offline, so the AI routes stay closed in dev. */
  async idToken(): Promise<string | null> {
    return null;
  }

  onAccountChange(cb: (account: Account | null) => void): () => void {
    // No identity provider offline — stand in for one so development still
    // works. Reachable only via NEXT_PUBLIC_ALLOW_LOCAL_DEV.
    let uid = read<string>(K.uid, "");
    if (!uid) {
      uid = "local-" + Math.random().toString(36).slice(2, 10);
      write(K.uid, uid);
    }
    // Reported as a real account so the gate behaves exactly as it will in
    // production; the label makes clear this is a developer session.
    cb({
      uid,
      isAnonymous: false,
      displayName: "Local development",
      email: null,
      emailVerified: false,
    });
    return () => {};
  }

  /** Other tabs write to the same localStorage, so mirror their changes. */
  subscribeFellowship(code: string, cb: (f: Fellowship | null) => void) {
    if (typeof window === "undefined") return () => {};
    const key = K.fellowship(code);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) cb(read<Fellowship | null>(key, null));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }

  async signOut(): Promise<void> {
    const uid = read<string>(K.uid, "");
    if (!uid || typeof window === "undefined") return;
    [K.hero(uid), K.quests(uid), K.deeds(uid), K.uid].forEach((k) =>
      window.localStorage.removeItem(k)
    );
  }

  async load(uid: string): Promise<HeroBundle> {
    return {
      hero: read<Hero | null>(K.hero(uid), null),
      quests: read<Quest[]>(K.quests(uid), []),
      deeds: read<Deed[]>(K.deeds(uid), []),
    };
  }

  async putHero(uid: string, hero: Hero) {
    write(K.hero(uid), hero);
  }

  async putQuest(uid: string, quest: Quest) {
    const quests = read<Quest[]>(K.quests(uid), []);
    const i = quests.findIndex((q) => q.id === quest.id);
    if (i >= 0) quests[i] = quest;
    else quests.push(quest);
    write(K.quests(uid), quests);
  }

  async putDeed(uid: string, deed: Deed) {
    const deeds = read<Deed[]>(K.deeds(uid), []);
    deeds.push(deed);
    write(K.deeds(uid), deeds);
  }

  /* ---------------- public profiles ---------------- */

  async getProfile(code: string): Promise<ProfileCard | null> {
    return read<ProfileCard | null>(K.profile(code), null);
  }

  async getProfileByUid(uid: string): Promise<ProfileCard | null> {
    const index = read<Record<string, string>>(K.profileIndex, {});
    const code = index[uid];
    return code ? this.getProfile(code) : null;
  }

  async getProfileByUsername(username: string): Promise<ProfileCard | null> {
    const owners = read<Record<string, string>>("lq:usernames", {});
    const uid = owners[username];
    return uid ? this.getProfileByUid(uid) : null;
  }

  async isUsernameFree(username: string): Promise<boolean> {
    return !(username in read<Record<string, string>>("lq:usernames", {}));
  }

  async claimUsername(username: string, uid: string, previous: string | null) {
    const owners = read<Record<string, string>>("lq:usernames", {});
    if (owners[username]) return false;
    owners[username] = uid;
    if (previous && previous !== username) delete owners[previous];
    write("lq:usernames", owners);
    return true;
  }

  async putProfile(card: ProfileCard): Promise<void> {
    write(K.profile(card.code), card);
    const index = read<Record<string, string>>(K.profileIndex, {});
    index[card.uid] = card.code;
    write(K.profileIndex, index);
    // Mirrored into one bag so the local search has something to scan.
    const all = read<Record<string, ProfileCard>>("lq:profiles:all", {});
    all[card.uid] = card;
    write("lq:profiles:all", all);
  }

  /* ---------------- friends ---------------- */

  async listFriends(uid: string): Promise<Friendship[]> {
    return read<Friendship[]>(K.friends(uid), []);
  }

  async addFriend(mine: ProfileCard, theirs: ProfileCard): Promise<void> {
    const id = pairId(mine.uid, theirs.uid);
    const list = read<Friendship[]>(K.friends(mine.uid), []).filter((f) => f.id !== id);
    list.push({
      id,
      members: [mine.uid, theirs.uid].sort(),
      createdAt: Date.now(),
      cards: { [mine.uid]: mine, [theirs.uid]: theirs },
    });
    write(K.friends(mine.uid), list);
  }

  async updateFriendCard(pairId: string, card: ProfileCard): Promise<void> {
    for (const uid of pairId.split("__")) {
      const list = read<Friendship[]>(K.friends(uid), []);
      const f = list.find((x) => x.id === pairId);
      if (!f) continue;
      f.cards = { ...f.cards, [card.uid]: card };
      write(K.friends(uid), list);
    }
  }

  async removeFriend(id: string): Promise<void> {
    const uid = read<string>(K.uid, "");
    if (!uid) return;
    write(
      K.friends(uid),
      read<Friendship[]>(K.friends(uid), []).filter((f) => f.id !== id)
    );
  }

  async getBackdrop(uid: string, questId: string): Promise<Backdrop | null> {
    return read<Backdrop | null>(`lq:${uid}:backdrop:${questId}`, null);
  }

  async putBackdrop(uid: string, questId: string, backdrop: Backdrop): Promise<void> {
    write(`lq:${uid}:backdrop:${questId}`, backdrop);
  }

  async getSharedBackdrop(goalKey: string): Promise<Backdrop | null> {
    return read<Backdrop | null>(`lq:roadart:${goalKey}`, null);
  }

  async putSharedBackdrop(goalKey: string, backdrop: Backdrop): Promise<void> {
    write(`lq:roadart:${goalKey}`, backdrop);
  }

  async getFellowship(code: string) {
    return read<Fellowship | null>(K.fellowship(code), null);
  }

  async createFellowship(f: Fellowship) {
    const seeded: Fellowship = {
      ...f,
      members: {
        ...Object.fromEntries(COMPANIONS.map((c) => [c.id, c])),
        ...f.members,
      },
    };
    write(K.fellowship(f.code), seeded);
  }

  async upsertMember(code: string, member: FellowshipMember) {
    const f = await this.getFellowship(code);
    if (!f) return;
    f.members[member.id] = member;
    write(K.fellowship(code), f);
  }

  async removeMember(code: string, memberId: string) {
    const f = await this.getFellowship(code);
    if (!f) return;
    delete f.members[memberId];
    write(K.fellowship(code), f);
  }
}
