import type { Deed, Fellowship, FellowshipMember, Hero, Quest } from "./types";

export interface HeroBundle {
  hero: Hero | null;
  quests: Quest[];
  deeds: Deed[];
}

/**
 * Storage contract shared by the Firestore backend and the local (no-config)
 * backend, so the whole UI is written against one interface.
 */
export interface Backend {
  readonly kind: "firebase" | "local";
  /** Resolves a user id, creating an anonymous session if needed. */
  signIn(): Promise<string>;
  signInWithGoogle?(): Promise<string>;
  signOut(): Promise<void>;
  load(uid: string): Promise<HeroBundle>;
  putHero(uid: string, hero: Hero): Promise<void>;
  putQuest(uid: string, quest: Quest): Promise<void>;
  putDeed(uid: string, deed: Deed): Promise<void>;
  getFellowship(code: string): Promise<Fellowship | null>;
  createFellowship(f: Fellowship): Promise<void>;
  upsertMember(code: string, member: FellowshipMember): Promise<void>;
  removeMember(code: string, memberId: string): Promise<void>;
}
