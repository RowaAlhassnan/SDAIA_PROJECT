import type {
  ChatMessage,
  Deed,
  DirectThread,
  Fellowship,
  FellowshipMember,
  FriendRequest,
  Friendship,
  Hero,
  Backdrop,
  Presence,
  ProfileCard,
  Quest,
  Room,
  RoomEvent,
} from "./types";

export interface HeroBundle {
  hero: Hero | null;
  quests: Quest[];
  deeds: Deed[];
}

/** Who is signed in, and whether they can still lose their chronicle. */
export interface Account {
  uid: string;
  isAnonymous: boolean;
  displayName: string | null;
  email: string | null;
  emailVerified: boolean;
}

/**
 * Storage contract shared by the Firestore backend and the local (no-config)
 * backend, so the whole UI is written against one interface.
 */
export interface Backend {
  readonly kind: "firebase" | "local";
  /**
   * The signed-in user id, or null. This never creates a session: an account
   * is required to play, so there is no anonymous path to fall into.
   */
  currentUid(): Promise<string | null>;
  /** Creates an account. An anonymous session is upgraded, never discarded. */
  signUpWithEmail?(email: string, password: string, name: string): Promise<string>;
  signInWithEmail?(email: string, password: string): Promise<string>;
  /** Always resolves — never reveals whether the address has an account. */
  sendPasswordReset?(email: string): Promise<void>;
  sendVerification?(): Promise<void>;
  /** Removes the auth user and their chronicle. Requires a recent sign-in. */
  deleteAccount?(uid: string): Promise<void>;
  signOut(): Promise<void>;
  /** A short-lived token proving who the caller is, for our own API routes. */
  idToken(): Promise<string | null>;
  /** Fires immediately with the current account, then on every change. */
  onAccountChange(cb: (account: Account | null) => void): () => void;

  load(uid: string): Promise<HeroBundle>;
  putHero(uid: string, hero: Hero): Promise<void>;
  putQuest(uid: string, quest: Quest): Promise<void>;
  putDeed(uid: string, deed: Deed): Promise<void>;
  /** Generated map backdrops, kept apart so quest reads stay small. */
  getBackdrop(uid: string, questId: string): Promise<Backdrop | null>;
  putBackdrop(uid: string, questId: string, backdrop: Backdrop): Promise<void>;
  /**
   * Backdrops shared by goal. Generated once for a road and reused by everyone
   * walking it, so a picture is paid for once rather than per hero.
   */
  getSharedBackdrop(goalKey: string): Promise<Backdrop | null>;
  putSharedBackdrop(goalKey: string, backdrop: Backdrop): Promise<void>;

  /* --- public profiles & friends --- */
  /** Looks a hero up by their friend code. */
  getProfile(code: string): Promise<ProfileCard | null>;
  getProfileByUid(uid: string): Promise<ProfileCard | null>;
  getProfileByUsername(username: string): Promise<ProfileCard | null>;
  /** True only if nobody holds it. Advisory — the claim is what decides. */
  isUsernameFree(username: string): Promise<boolean>;
  /**
   * Claims a username, releasing the previous one. Resolves false when
   * somebody else got there first — the write itself is the race winner.
   */
  claimUsername(username: string, uid: string, previous: string | null): Promise<boolean>;
  /** Publishes or refreshes this hero's own public card. */
  putProfile(card: ProfileCard): Promise<void>;
  searchProfiles(term: string): Promise<ProfileCard[]>;
  /** Recently-active heroes, for the lobby's open-roads board. */
  listRecentProfiles(max: number): Promise<ProfileCard[]>;
  listFriends(uid: string): Promise<Friendship[]>;
  subscribeFriends(uid: string, cb: (f: Friendship[]) => void): () => void;

  /* --- friend requests --- */
  sendFriendRequest(mine: ProfileCard, targetUid: string): Promise<void>;
  subscribeRequests(uid: string, cb: (r: FriendRequest[]) => void): () => void;
  acceptFriendRequest(request: FriendRequest, mine: ProfileCard): Promise<void>;
  declineFriendRequest(requestId: string): Promise<void>;

  /* --- presence --- */
  heartbeat(p: Presence): Promise<void>;
  goOffline(uid: string): Promise<void>;
  subscribePresence(uids: string[], cb: (p: Record<string, Presence>) => void): () => void;

  /* --- lobby chat --- */
  sendLobbyMessage(m: ChatMessage): Promise<void>;
  subscribeLobby(cb: (m: ChatMessage[]) => void): () => void;
  setTyping(uid: string, name: string, typing: boolean): Promise<void>;
  subscribeTyping(cb: (who: { uid: string; name: string; at: number }[]) => void): () => void;

  /* --- direct messages --- */
  sendDirect(threadId: string, members: string[], m: ChatMessage): Promise<void>;
  subscribeThreads(uid: string, cb: (t: DirectThread[]) => void): () => void;
  subscribeDirect(threadId: string, cb: (m: ChatMessage[]) => void): () => void;
  markThreadRead(threadId: string, uid: string, at: number): Promise<void>;

  /* --- shared quest sessions --- */
  createRoom(room: Room): Promise<void>;
  getRoom(id: string): Promise<Room | null>;
  joinRoom(id: string, member: Room["members"][string]): Promise<void>;
  leaveRoom(id: string, uid: string): Promise<void>;
  subscribeRoom(id: string, cb: (r: Room | null) => void): () => void;
  postRoomEvent(id: string, e: RoomEvent): Promise<void>;
  subscribeRoomFeed(id: string, cb: (e: RoomEvent[]) => void): () => void;
  addFriend(mine: ProfileCard, theirs: ProfileCard): Promise<void>;
  removeFriend(pairId: string): Promise<void>;
  /** Refreshes your own card inside one friendship, so friends see you move. */
  updateFriendCard(pairId: string, card: ProfileCard): Promise<void>;

  getFellowship(code: string): Promise<Fellowship | null>;
  createFellowship(f: Fellowship): Promise<void>;
  upsertMember(code: string, member: FellowshipMember): Promise<void>;
  removeMember(code: string, memberId: string): Promise<void>;
  /** Live fellowship updates, so companions move on the map as they walk. */
  subscribeFellowship(
    code: string,
    cb: (f: Fellowship | null) => void
  ): () => void;
}
