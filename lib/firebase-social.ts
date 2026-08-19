import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  deleteField,
} from "firebase/firestore";
import { firebaseDb } from "./firebase";
import { pairId } from "./profile";
import { prefixRange, requestId } from "./social";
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

/** Newest N kept on screen; history stays in the collection. */
const CHAT_WINDOW = 80;
const FEED_WINDOW = 60;

/**
 * The social half of the Firestore backend, kept in its own file so the
 * chronicle storage stays readable.
 */
export const social = {
  /* ---------------- profiles ---------------- */

  async searchProfiles(term: string): Promise<ProfileCard[]> {
    const range = prefixRange(term);
    if (!range) return [];
    const snap = await getDocs(
      query(
        collection(firebaseDb(), "profiles"),
        orderBy("nameLower"),
        where("nameLower", ">=", range.start),
        where("nameLower", "<=", range.end),
        limit(10)
      )
    );
    return snap.docs.map((d) => d.data() as ProfileCard);
  },

  /**
   * The lobby board. Profiles are already readable by any signed-in hero —
   * that is what makes a friend code work — so this exposes nothing new.
   */
  async listRecentProfiles(max: number): Promise<ProfileCard[]> {
    const snap = await getDocs(
      query(
        collection(firebaseDb(), "profiles"),
        orderBy("updatedAt", "desc"),
        limit(Math.min(max, 50))
      )
    );
    return snap.docs.map((d) => d.data() as ProfileCard);
  },

  subscribeFriends(uid: string, cb: (f: Friendship[]) => void) {
    return onSnapshot(
      query(collection(firebaseDb(), "friendships"), where("members", "array-contains", uid)),
      (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Friendship), id: d.id }))),
      (e) => console.error("friends stream:", e)
    );
  },

  /* ---------------- friend requests ---------------- */

  async sendFriendRequest(mine: ProfileCard, targetUid: string) {
    const id = requestId(mine.uid, targetUid);
    await setDoc(doc(firebaseDb(), "friend_requests", id), {
      id,
      from: mine.uid,
      to: targetUid,
      fromCard: mine,
      createdAt: Date.now(),
    });
  },

  subscribeRequests(uid: string, cb: (r: FriendRequest[]) => void) {
    const db = firebaseDb();
    // Two streams, because Firestore cannot OR across fields.
    const seen = new Map<string, FriendRequest[]>();
    const emit = () => cb([...(seen.get("in") ?? []), ...(seen.get("out") ?? [])]);
    const mk = (key: string, field: "to" | "from") =>
      onSnapshot(
        query(collection(db, "friend_requests"), where(field, "==", uid)),
        (snap) => {
          seen.set(key, snap.docs.map((d) => ({ ...(d.data() as FriendRequest), id: d.id })));
          emit();
        },
        (e) => console.error("requests stream:", e)
      );
    const a = mk("in", "to");
    const b = mk("out", "from");
    return () => {
      a();
      b();
    };
  },

  /** Accepting writes the friendship and clears the request in one batch. */
  async acceptFriendRequest(request: FriendRequest, mine: ProfileCard) {
    const db = firebaseDb();
    const id = pairId(request.from, request.to);
    const batch = writeBatch(db);
    batch.set(doc(db, "friendships", id), {
      id,
      members: [request.from, request.to].sort(),
      createdAt: Date.now(),
      cards: { [request.fromCard.uid]: request.fromCard, [mine.uid]: mine },
    });
    batch.delete(doc(db, "friend_requests", request.id));
    await batch.commit();
  },

  async declineFriendRequest(id: string) {
    await deleteDoc(doc(firebaseDb(), "friend_requests", id));
  },

  /* ---------------- presence ---------------- */

  async heartbeat(p: Presence) {
    await setDoc(doc(firebaseDb(), "presence", p.uid), p);
  },

  async goOffline(uid: string) {
    // Rewinding lastSeen past the TTL reads as offline everywhere at once.
    await updateDoc(doc(firebaseDb(), "presence", uid), {
      lastSeen: 0,
      roomId: null,
      roomTitle: null,
    }).catch(() => {});
  },

  subscribePresence(uids: string[], cb: (p: Record<string, Presence>) => void) {
    if (uids.length === 0) {
      cb({});
      return () => {};
    }
    const db = firebaseDb();
    // `in` takes at most 30 values, so watch in chunks and merge.
    const chunks: string[][] = [];
    for (let i = 0; i < uids.length; i += 30) chunks.push(uids.slice(i, i + 30));
    const parts = new Map<number, Record<string, Presence>>();
    const emit = () => cb(Object.assign({}, ...parts.values()));
    const stops = chunks.map((chunk, i) =>
      onSnapshot(
        query(collection(db, "presence"), where("uid", "in", chunk)),
        (snap) => {
          const part: Record<string, Presence> = {};
          snap.docs.forEach((d) => {
            const v = d.data() as Presence;
            part[v.uid] = v;
          });
          parts.set(i, part);
          emit();
        },
        (e) => console.error("presence stream:", e)
      )
    );
    return () => stops.forEach((s) => s());
  },

  /* ---------------- lobby ---------------- */

  async sendLobbyMessage(m: ChatMessage) {
    await setDoc(doc(firebaseDb(), "lobby", m.id), m);
  },

  subscribeLobby(cb: (m: ChatMessage[]) => void) {
    return onSnapshot(
      query(collection(firebaseDb(), "lobby"), orderBy("at", "desc"), limit(CHAT_WINDOW)),
      (snap) => cb(snap.docs.map((d) => d.data() as ChatMessage).reverse()),
      (e) => console.error("lobby stream:", e)
    );
  },

  async setTyping(uid: string, name: string, typing: boolean) {
    const ref = doc(firebaseDb(), "typing", uid);
    if (typing) await setDoc(ref, { uid, name, at: Date.now(), _s: serverTimestamp() });
    else await deleteDoc(ref).catch(() => {});
  },

  subscribeTyping(cb: (who: { uid: string; name: string; at: number }[]) => void) {
    return onSnapshot(
      collection(firebaseDb(), "typing"),
      (snap) => cb(snap.docs.map((d) => d.data() as { uid: string; name: string; at: number })),
      (e) => console.error("typing stream:", e)
    );
  },

  /* ---------------- direct messages ---------------- */

  async sendDirect(threadId: string, members: string[], m: ChatMessage) {
    const db = firebaseDb();
    const batch = writeBatch(db);
    batch.set(doc(db, "threads", threadId, "messages", m.id), m);
    // The thread doc is the index: it drives the list and the unread banner.
    batch.set(
      doc(db, "threads", threadId),
      {
        id: threadId,
        members: [...members].sort(),
        lastMessageAt: m.at,
        lastText: m.text.slice(0, 120),
        lastFrom: m.from,
        [`lastRead.${m.from}`]: m.at,
      },
      { merge: true }
    );
    await batch.commit();
  },

  subscribeThreads(uid: string, cb: (t: DirectThread[]) => void) {
    return onSnapshot(
      query(collection(firebaseDb(), "threads"), where("members", "array-contains", uid)),
      (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as DirectThread), id: d.id }))),
      (e) => console.error("threads stream:", e)
    );
  },

  subscribeDirect(threadId: string, cb: (m: ChatMessage[]) => void) {
    return onSnapshot(
      query(
        collection(firebaseDb(), "threads", threadId, "messages"),
        orderBy("at", "desc"),
        limit(CHAT_WINDOW)
      ),
      (snap) => cb(snap.docs.map((d) => d.data() as ChatMessage).reverse()),
      (e) => console.error("dm stream:", e)
    );
  },

  async markThreadRead(threadId: string, uid: string, at: number) {
    await setDoc(
      doc(firebaseDb(), "threads", threadId),
      { [`lastRead.${uid}`]: at },
      { merge: true }
    ).catch(() => {});
  },

  /* ---------------- shared quest sessions ---------------- */

  async createRoom(room: Room) {
    await setDoc(doc(firebaseDb(), "rooms", room.id), room);
  },

  async getRoom(id: string) {
    const snap = await getDoc(doc(firebaseDb(), "rooms", id));
    return snap.exists() ? (snap.data() as Room) : null;
  },

  async joinRoom(id: string, member: Room["members"][string]) {
    await updateDoc(doc(firebaseDb(), "rooms", id), { [`members.${member.uid}`]: member });
  },

  async leaveRoom(id: string, uid: string) {
    await updateDoc(doc(firebaseDb(), "rooms", id), {
      [`members.${uid}`]: deleteField(),
    }).catch(() => {});
  },

  subscribeRoom(id: string, cb: (r: Room | null) => void) {
    return onSnapshot(
      doc(firebaseDb(), "rooms", id),
      (snap) => cb(snap.exists() ? (snap.data() as Room) : null),
      (e) => console.error("room stream:", e)
    );
  },

  async postRoomEvent(id: string, e: RoomEvent) {
    await setDoc(doc(firebaseDb(), "rooms", id, "feed", e.id), e);
  },

  subscribeRoomFeed(id: string, cb: (e: RoomEvent[]) => void) {
    return onSnapshot(
      query(collection(firebaseDb(), "rooms", id, "feed"), orderBy("at", "desc"), limit(FEED_WINDOW)),
      (snap) => cb(snap.docs.map((d) => d.data() as RoomEvent).reverse()),
      (e) => console.error("feed stream:", e)
    );
  },
};
