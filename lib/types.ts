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
  /** Doc id of this hero's public profile card, once published. */
  profileCode: string | null;
  /** Canonical, unique, lower-case. Null until claimed. */
  username: string | null;
  tagline: string;
}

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
  xp: number;
  wisdom: number;
  streak: number;
  deeds: number;
  quests?: MemberQuest[];
  npc?: boolean;
}

/**
 * The public face of a hero. Lives in its own collection so other people can
 * read it — a chronicle (quests, deeds, wisdom lessons) never leaves
 * `heroes/{uid}`, which only its owner can read.
 */
export interface ProfileCard {
  /** Six characters, and the document id: this is the friend code. */
  code: string;
  uid: string;
  name: string;
  username: string | null;
  /** Lower-cased name, so search can match by prefix. */
  nameLower: string;
  avatar: string;
  tagline: string;
  xp: number;
  wisdom: number;
  streak: number;
  bestStreak: number;
  deeds: number;
  badges: number;
  questsDone: number;
  joinedAt: number;
  updatedAt: number;
  quests: MemberQuest[];
}

/** Lower-cased name, so the friend search can do prefix matching. */
export interface Presence {
  uid: string;
  name: string;
  avatar: string;
  code: string;
  /** Beat forward while the tab is alive; staleness decides "offline". */
  lastSeen: number;
  roomId: string | null;
  roomTitle: string | null;
}

export interface FriendRequest {
  id: string;
  from: string;
  to: string;
  fromCard: ProfileCard;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  from: string;
  name: string;
  avatar: string;
  text: string;
  at: number;
}

/** A DM thread. `lastRead` drives the unread banner. */
export interface DirectThread {
  id: string;
  members: string[];
  lastMessageAt: number;
  lastText: string;
  lastFrom: string;
  lastRead: Record<string, number>;
}

export interface RoomMember {
  uid: string;
  name: string;
  avatar: string;
  joinedAt: number;
  deeds: number;
}

/** A shared quest session: one goal, several people, walked together. */
export interface Room {
  id: string;
  title: string;
  hostUid: string;
  category: QuestCategory;
  createdAt: number;
  closedAt: number | null;
  members: Record<string, RoomMember>;
}

export interface RoomEvent {
  id: string;
  uid: string;
  name: string;
  avatar: string;
  kind: "joined" | "deed" | "wisdom" | "left";
  text: string;
  at: number;
}

export interface Friendship {
  /** Both uids, sorted and joined — so a pair can only ever have one doc. */
  id: string;
  members: string[];
  createdAt: number;
  /** Each side keeps its own card current; neither may touch the other's. */
  cards: Record<string, ProfileCard>;
}

/** A generated map background: a painted image, or a palette to re-colour it. */
export interface Backdrop {
  dataUri?: string;
  theme?: {
    skyTop: string;
    skyBottom: string;
    hillFar: string;
    hillNear: string;
    accent: string;
  };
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
