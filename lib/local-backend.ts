import type { Backend, HeroBundle } from "./backend";
import type { Deed, Fellowship, FellowshipMember, Hero, Quest } from "./types";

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
    archetype: "ranger",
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
    archetype: "warrior",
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
    archetype: "sage",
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
    archetype: "artificer",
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

  async signIn(): Promise<string> {
    let uid = read<string>(K.uid, "");
    if (!uid) {
      uid = "local-" + Math.random().toString(36).slice(2, 10);
      write(K.uid, uid);
    }
    return uid;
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
