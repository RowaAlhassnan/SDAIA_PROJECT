export type StageId = "call" | "trials" | "mentor" | "ordeal" | "return";

export type QuestCategory =
  | "fitness"
  | "learning"
  | "reading"
  | "mind"
  | "craft"
  | "custom";

export interface Hero {
  id: string;
  name: string;
  avatar: string;
  archetype: ArchetypeId;
  xp: number;
  wisdom: number;
  createdAt: number;
  streak: number;
  bestStreak: number;
  resilience: number;
  lastActiveDay: string | null;
  lastTriumphDay: string | null;
  badges: string[];
  fellowshipCode: string | null;
}

export type ArchetypeId = "warrior" | "sage" | "ranger" | "artificer" | "bard";

export interface Quest {
  id: string;
  title: string;
  why: string;
  category: QuestCategory;
  durationDays: number;
  createdAt: number;
  completedAt: number | null;
  deedsDone: number;
  stumbles: number;
  archived: boolean;
}

export interface Deed {
  id: string;
  questId: string;
  day: string;
  text: string;
  stage: StageId;
  outcome: "triumph" | "wisdom";
  xp: number;
  lesson?: string;
  at: number;
}

/** A companion's quest, denormalised into the fellowship doc so the map can
 *  place everyone in a single read. */
export interface MemberQuest {
  id: string;
  title: string;
  category: QuestCategory;
  deedsDone: number;
  durationDays: number;
  stage: StageId;
}

export interface FellowshipMember {
  id: string;
  name: string;
  avatar: string;
  archetype: ArchetypeId;
  xp: number;
  wisdom: number;
  streak: number;
  deeds: number;
  quests?: MemberQuest[];
  npc?: boolean;
}

export interface Fellowship {
  code: string;
  name: string;
  motto: string;
  createdAt: number;
  members: Record<string, FellowshipMember>;
}

export interface GameState {
  hero: Hero | null;
  quests: Quest[];
  deeds: Deed[];
  fellowship: Fellowship | null;
}
