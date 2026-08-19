import type {
  ChatMessage,
  DirectThread,
  FriendRequest,
  Friendship,
  Presence,
  Room,
} from "./types";

export { pairId } from "./profile";
import { pairId } from "./profile";

/* ------------------------------------------------------------------ */
/*  Presence                                                           */
/* ------------------------------------------------------------------ */

/** Heartbeat interval. */
export const PRESENCE_BEAT_MS = 30_000;
/** A heartbeat older than this counts as offline — covers a closed laptop
 *  that never got to send its goodbye. */
export const PRESENCE_TTL_MS = 75_000;

export function isOnline(p: Presence | null | undefined, now: number): boolean {
  return Boolean(p) && now - p!.lastSeen <= PRESENCE_TTL_MS;
}

/** Online friends first, then by name — a stable, useful lobby order. */
export function sortByPresence<T extends { uid: string; name: string }>(
  people: T[],
  presence: Record<string, Presence>,
  now: number
): T[] {
  return [...people].sort((a, b) => {
    const oa = isOnline(presence[a.uid], now) ? 0 : 1;
    const ob = isOnline(presence[b.uid], now) ? 0 : 1;
    return oa - ob || a.name.localeCompare(b.name);
  });
}

/* ------------------------------------------------------------------ */
/*  Messages                                                           */
/* ------------------------------------------------------------------ */

export const MAX_MESSAGE = 500;

/**
 * Collapses runs of whitespace and caps the length. Nothing here escapes
 * HTML — React does that at render time, and doing it twice mangles text.
 */
export function cleanMessage(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE);
}

export function isSendableMessage(text: string): boolean {
  return cleanMessage(text).length > 0;
}

/** Messages the other side sent since you last looked. */
export function unreadCount(
  messages: ChatMessage[],
  selfUid: string,
  lastReadAt: number
): number {
  return messages.filter((m) => m.from !== selfUid && m.at > lastReadAt).length;
}

export function threadUnread(thread: DirectThread, selfUid: string): number {
  const lastRead = thread.lastRead?.[selfUid] ?? 0;
  return thread.lastFrom !== selfUid && thread.lastMessageAt > lastRead ? 1 : 0;
}

/** Threads with something new first, then most recent. */
export function sortThreads(threads: DirectThread[], selfUid: string): DirectThread[] {
  return [...threads].sort((a, b) => {
    const ua = threadUnread(a, selfUid);
    const ub = threadUnread(b, selfUid);
    return ub - ua || b.lastMessageAt - a.lastMessageAt;
  });
}

/* ------------------------------------------------------------------ */
/*  Friend requests                                                    */
/* ------------------------------------------------------------------ */

/** Directional: A→B and B→A are different requests, so both can be pending. */
export function requestId(from: string, to: string): string {
  return `${from}__${to}`;
}

export type RequestBlock =
  | "ok"
  | "self"
  | "already-friends"
  | "already-sent"
  | "incoming-exists";

/**
 * Decides whether a request may be sent, and why not. `incoming-exists` is
 * not a refusal — it means the other person already asked, so the UI should
 * offer *accept* rather than *send*.
 */
export function canSendRequest(
  selfUid: string,
  targetUid: string,
  friends: Friendship[],
  requests: FriendRequest[]
): RequestBlock {
  if (selfUid === targetUid) return "self";
  if (friends.some((f) => f.members.includes(targetUid))) return "already-friends";
  if (requests.some((r) => r.from === selfUid && r.to === targetUid)) return "already-sent";
  if (requests.some((r) => r.from === targetUid && r.to === selfUid)) return "incoming-exists";
  return "ok";
}

export function incomingRequests(rs: FriendRequest[], selfUid: string): FriendRequest[] {
  return rs.filter((r) => r.to === selfUid).sort((a, b) => b.createdAt - a.createdAt);
}

export function outgoingRequests(rs: FriendRequest[], selfUid: string): FriendRequest[] {
  return rs.filter((r) => r.from === selfUid).sort((a, b) => b.createdAt - a.createdAt);
}

/* ------------------------------------------------------------------ */
/*  Search                                                             */
/* ------------------------------------------------------------------ */

/** Firestore prefix search needs a bounded range;  is the last char. */
export function prefixRange(term: string): { start: string; end: string } | null {
  const start = term.trim().toLowerCase();
  if (start.length < 2) return null;
  return { start, end: start + "\uf8ff" };
}

/* ------------------------------------------------------------------ */
/*  Rooms                                                              */
/* ------------------------------------------------------------------ */

export const MAX_ROOM_MEMBERS = 12;

export function roomMemberList(room: Room) {
  return Object.values(room.members).sort((a, b) => b.deeds - a.deeds || a.joinedAt - b.joinedAt);
}

export function roomTotalDeeds(room: Room): number {
  return Object.values(room.members).reduce((n, m) => n + m.deeds, 0);
}

export function isRoomOpen(room: Room | null | undefined): boolean {
  return Boolean(room) && room!.closedAt === null;
}

export function canJoinRoom(room: Room | null, uid: string): boolean {
  if (!isRoomOpen(room)) return false;
  if (room!.members[uid]) return true;
  return Object.keys(room!.members).length < MAX_ROOM_MEMBERS;
}

/** Thread id for a DM, reusing the friendship pairing so ids stay consistent. */
export function threadId(a: string, b: string): string {
  return pairId(a, b);
}
