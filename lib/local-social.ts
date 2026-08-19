import { pairId } from "./profile";
import { requestId } from "./social";
import type {
  ChatMessage,
  DirectThread,
  FriendRequest,
  Friendship,
  Presence,
  ProfileCard,
  Room,
  RoomEvent,
} from "./types";

/**
 * Development stand-in for the social layer. Everything is per-browser, and
 * other tabs are notified through the `storage` event — so two tabs on one
 * machine behave roughly like two people, which is enough to build against.
 */

const read = <T,>(k: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (k: string, v: unknown) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(k, JSON.stringify(v));
    // Same-tab listeners do not get `storage`, so fire our own.
    window.dispatchEvent(new CustomEvent("lq:local-change", { detail: k }));
  } catch {
    /* quota */
  }
};

/** Watches one key across tabs and within this one. */
function watch(key: string, run: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => e.key === key && run();
  const onLocal = (e: Event) => {
    if ((e as CustomEvent<string>).detail === key) run();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("lq:local-change", onLocal as EventListener);
  run();
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("lq:local-change", onLocal as EventListener);
  };
}

const K = {
  profiles: "lq:profiles:all",
  friends: (uid: string) => `lq:${uid}:friends`,
  requests: "lq:requests",
  presence: "lq:presence",
  lobby: "lq:lobby",
  typing: "lq:typing",
  threads: "lq:threads",
  messages: (id: string) => `lq:thread:${id}`,
  room: (id: string) => `lq:room:${id}`,
  feed: (id: string) => `lq:room:${id}:feed`,
};

export const localSocial = {
  async searchProfiles(term: string): Promise<ProfileCard[]> {
    const q = term.trim().toLowerCase();
    if (q.length < 2) return [];
    return Object.values(read<Record<string, ProfileCard>>(K.profiles, {}))
      .filter((p) => p.nameLower?.startsWith(q))
      .slice(0, 10);
  },

  async listRecentProfiles(max: number): Promise<ProfileCard[]> {
    return Object.values(read<Record<string, ProfileCard>>(K.profiles, {}))
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      .slice(0, max);
  },

  subscribeFriends(uid: string, cb: (f: Friendship[]) => void) {
    return watch(K.friends(uid), () => cb(read<Friendship[]>(K.friends(uid), [])));
  },

  async sendFriendRequest(mine: ProfileCard, targetUid: string) {
    const all = read<FriendRequest[]>(K.requests, []);
    const id = requestId(mine.uid, targetUid);
    write(K.requests, [
      ...all.filter((r) => r.id !== id),
      { id, from: mine.uid, to: targetUid, fromCard: mine, createdAt: Date.now() },
    ]);
  },

  subscribeRequests(uid: string, cb: (r: FriendRequest[]) => void) {
    return watch(K.requests, () =>
      cb(read<FriendRequest[]>(K.requests, []).filter((r) => r.from === uid || r.to === uid))
    );
  },

  async acceptFriendRequest(request: FriendRequest, mine: ProfileCard) {
    const id = pairId(request.from, request.to);
    const friendship: Friendship = {
      id,
      members: [request.from, request.to].sort(),
      createdAt: Date.now(),
      cards: { [request.fromCard.uid]: request.fromCard, [mine.uid]: mine },
    };
    for (const uid of friendship.members) {
      const list = read<Friendship[]>(K.friends(uid), []).filter((f) => f.id !== id);
      write(K.friends(uid), [...list, friendship]);
    }
    write(
      K.requests,
      read<FriendRequest[]>(K.requests, []).filter((r) => r.id !== request.id)
    );
  },

  async declineFriendRequest(id: string) {
    write(K.requests, read<FriendRequest[]>(K.requests, []).filter((r) => r.id !== id));
  },

  async heartbeat(p: Presence) {
    write(K.presence, { ...read<Record<string, Presence>>(K.presence, {}), [p.uid]: p });
  },

  async goOffline(uid: string) {
    const all = read<Record<string, Presence>>(K.presence, {});
    if (all[uid]) {
      all[uid] = { ...all[uid], lastSeen: 0, roomId: null, roomTitle: null };
      write(K.presence, all);
    }
  },

  subscribePresence(uids: string[], cb: (p: Record<string, Presence>) => void) {
    return watch(K.presence, () => {
      const all = read<Record<string, Presence>>(K.presence, {});
      cb(Object.fromEntries(uids.filter((u) => all[u]).map((u) => [u, all[u]])));
    });
  },

  async sendLobbyMessage(m: ChatMessage) {
    write(K.lobby, [...read<ChatMessage[]>(K.lobby, []), m].slice(-80));
  },

  subscribeLobby(cb: (m: ChatMessage[]) => void) {
    return watch(K.lobby, () => cb(read<ChatMessage[]>(K.lobby, [])));
  },

  async setTyping(uid: string, name: string, typing: boolean) {
    const all = read<Record<string, { uid: string; name: string; at: number }>>(K.typing, {});
    if (typing) all[uid] = { uid, name, at: Date.now() };
    else delete all[uid];
    write(K.typing, all);
  },

  subscribeTyping(cb: (w: { uid: string; name: string; at: number }[]) => void) {
    return watch(K.typing, () =>
      cb(Object.values(read<Record<string, { uid: string; name: string; at: number }>>(K.typing, {})))
    );
  },

  async sendDirect(threadId: string, members: string[], m: ChatMessage) {
    write(K.messages(threadId), [...read<ChatMessage[]>(K.messages(threadId), []), m].slice(-80));
    const threads = read<DirectThread[]>(K.threads, []);
    const existing = threads.find((t) => t.id === threadId);
    const next: DirectThread = {
      id: threadId,
      members: [...members].sort(),
      lastMessageAt: m.at,
      lastText: m.text.slice(0, 120),
      lastFrom: m.from,
      lastRead: { ...(existing?.lastRead ?? {}), [m.from]: m.at },
    };
    write(K.threads, [...threads.filter((t) => t.id !== threadId), next]);
  },

  subscribeThreads(uid: string, cb: (t: DirectThread[]) => void) {
    return watch(K.threads, () =>
      cb(read<DirectThread[]>(K.threads, []).filter((t) => t.members.includes(uid)))
    );
  },

  subscribeDirect(threadId: string, cb: (m: ChatMessage[]) => void) {
    return watch(K.messages(threadId), () => cb(read<ChatMessage[]>(K.messages(threadId), [])));
  },

  async markThreadRead(threadId: string, uid: string, at: number) {
    const threads = read<DirectThread[]>(K.threads, []);
    const t = threads.find((x) => x.id === threadId);
    if (!t) return;
    t.lastRead = { ...t.lastRead, [uid]: at };
    write(K.threads, threads);
  },

  async createRoom(room: Room) {
    write(K.room(room.id), room);
  },

  async getRoom(id: string) {
    return read<Room | null>(K.room(id), null);
  },

  async joinRoom(id: string, member: Room["members"][string]) {
    const room = read<Room | null>(K.room(id), null);
    if (!room) return;
    room.members[member.uid] = member;
    write(K.room(id), room);
  },

  async leaveRoom(id: string, uid: string) {
    const room = read<Room | null>(K.room(id), null);
    if (!room) return;
    delete room.members[uid];
    write(K.room(id), room);
  },

  subscribeRoom(id: string, cb: (r: Room | null) => void) {
    return watch(K.room(id), () => cb(read<Room | null>(K.room(id), null)));
  },

  async postRoomEvent(id: string, e: RoomEvent) {
    write(K.feed(id), [...read<RoomEvent[]>(K.feed(id), []), e].slice(-60));
  },

  subscribeRoomFeed(id: string, cb: (e: RoomEvent[]) => void) {
    return watch(K.feed(id), () => cb(read<RoomEvent[]>(K.feed(id), [])));
  },
};
