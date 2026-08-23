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
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import type { Backend } from "@/lib/backend";
import { getBackend } from "@/lib/store";
import { makeId } from "@/lib/journey";
import {
  PRESENCE_BEAT_MS,
  cleanMessage,
  isSendableMessage,
  threadUnread,
  threadId as makeThreadId,
} from "@/lib/social";
import type {
  ChatMessage,
  DirectThread,
  FriendRequest,
  Presence,
  ProfileCard,
  Room,
  RoomEvent,
} from "@/lib/types";

interface SocialValue {
  /** Incoming friend requests waiting on you. */
  pendingCount: number;
  /** Conversations with something new in them. */
  unreadCount: number;
  presence: Record<string, Presence>;
  requests: FriendRequest[];
  threads: DirectThread[];
  openThread: string | null;
  threadMessages: ChatMessage[];
  room: Room | null;
  roomFeed: RoomEvent[];

  searchPeople: (term: string) => Promise<ProfileCard[]>;
  sendRequest: (targetUid: string) => Promise<void>;
  acceptRequest: (r: FriendRequest) => Promise<void>;
  declineRequest: (id: string) => Promise<void>;

  openConversation: (otherUid: string | null) => void;
  sendDirect: (otherUid: string, text: string) => Promise<void>;

  createRoom: (title: string) => Promise<string | null>;
  enterRoom: (id: string) => Promise<boolean>;
  leaveRoom: () => Promise<void>;
  announce: (kind: RoomEvent["kind"], text: string) => Promise<void>;
}

const SocialContext = createContext<SocialValue | null>(null);

export function useSocial() {
  const ctx = useContext(SocialContext);
  if (!ctx) throw new Error("useSocial must be used inside <SocialProvider>");
  return ctx;
}

export function SocialProvider({ children }: { children: React.ReactNode }) {
  const { uid, hero, profile, friends, notify } = useGame();
  const { t } = useLang();
  const backendRef = useRef<Backend | null>(null);

  const [presence, setPresence] = useState<Record<string, Presence>>({});
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [threads, setThreads] = useState<DirectThread[]>([]);
  const [openThread, setOpenThread] = useState<string | null>(null);
  const [threadMessages, setThreadMessages] = useState<ChatMessage[]>([]);
  const [room, setRoom] = useState<Room | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomFeed, setRoomFeed] = useState<RoomEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    getBackend().then((b) => {
      if (!cancelled) backendRef.current = b;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------- presence ---------------- */

  // Beat while the tab is alive; stop beating and stand down when it is not.
  useEffect(() => {
    if (!uid || !hero) return;
    let stopped = false;

    const beat = async () => {
      if (stopped || document.visibilityState === "hidden") return;
      await backendRef.current
        ?.heartbeat({
          uid,
          name: hero.name,
          avatar: hero.avatar,
          code: hero.profileCode ?? "",
          lastSeen: Date.now(),
          roomId,
          roomTitle: room?.title ?? null,
        })
        .catch(() => {});
    };

    beat();
    const timer = setInterval(beat, PRESENCE_BEAT_MS);
    const onVisible = () => beat();
    const onLeave = () => backendRef.current?.goOffline(uid).catch(() => {});

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pagehide", onLeave);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pagehide", onLeave);
      onLeave();
    };
  }, [uid, hero, roomId, room?.title]);

  // Watch the people you actually know about: friends, and anyone who asked.
  const watched = useMemo(() => {
    const ids = new Set<string>();
    friends.forEach((f) => f.members.forEach((m) => ids.add(m)));
    requests.forEach((r) => {
      ids.add(r.from);
      ids.add(r.to);
    });
    if (uid) ids.delete(uid);
    return [...ids];
  }, [friends, requests, uid]);

  useEffect(() => {
    if (watched.length === 0) {
      setPresence({});
      return;
    }
    let stop: (() => void) | undefined;
    let cancelled = false;
    // Resolved through getBackend rather than the ref: on the first render the
    // ref is still null, and this effect would otherwise never run again.
    getBackend().then((b) => {
      if (!cancelled) stop = b.subscribePresence(watched, setPresence);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [watched]);

  /* ---------------- streams ---------------- */

  useEffect(() => {
    if (!uid) return;
    let stop: (() => void) | undefined;
    getBackend().then((b) => {
      stop = b.subscribeRequests(uid, setRequests);
    });
    return () => stop?.();
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    let stop: (() => void) | undefined;
    getBackend().then((b) => {
      stop = b.subscribeThreads(uid, setThreads);
    });
    return () => stop?.();
  }, [uid]);

  useEffect(() => {
    if (!openThread) {
      setThreadMessages([]);
      return;
    }
    let stop: (() => void) | undefined;
    getBackend().then((b) => {
      stop = b.subscribeDirect(openThread, setThreadMessages);
    });
    return () => stop?.();
  }, [openThread]);

  useEffect(() => {
    if (!roomId) {
      setRoom(null);
      setRoomFeed([]);
      return;
    }
    let stopRoom: (() => void) | undefined;
    let stopFeed: (() => void) | undefined;
    getBackend().then((b) => {
      stopRoom = b.subscribeRoom(roomId, setRoom);
      stopFeed = b.subscribeRoomFeed(roomId, setRoomFeed);
    });
    return () => {
      stopRoom?.();
      stopFeed?.();
    };
  }, [roomId]);

  // Opening a conversation marks it read.
  useEffect(() => {
    if (!openThread || !uid) return;
    backendRef.current?.markThreadRead(openThread, uid, Date.now()).catch(() => {});
  }, [openThread, uid, threadMessages.length]);

  /* ---------------- notifications ---------------- */

  const pendingCount = useMemo(
    () => (uid ? requests.filter((r) => r.to === uid).length : 0),
    [requests, uid]
  );

  const unreadCount = useMemo(
    () => (uid ? threads.filter((th) => threadUnread(th, uid) > 0).length : 0),
    [threads, uid]
  );

  /**
   * Announces arrivals while the app is open. The first snapshot only seeds
   * the "seen" set — otherwise every sign-in would replay the whole backlog
   * as if it had just happened.
   */
  const seenRequests = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!uid) return;
    const incoming = requests.filter((r) => r.to === uid);
    if (seenRequests.current === null) {
      seenRequests.current = new Set(incoming.map((r) => r.id));
      return;
    }
    for (const r of incoming) {
      if (seenRequests.current.has(r.id)) continue;
      seenRequests.current.add(r.id);
      notify({
        kind: "badge",
        icon: "🤝",
        title: t("notify.requestTitle", { name: r.fromCard?.name ?? "" }),
        detail: t("notify.requestBody"),
      });
    }
  }, [requests, uid, notify, t]);

  const seenThreads = useRef<Map<string, number> | null>(null);
  useEffect(() => {
    if (!uid) return;
    if (seenThreads.current === null) {
      seenThreads.current = new Map(threads.map((th) => [th.id, th.lastMessageAt]));
      return;
    }
    for (const th of threads) {
      const last = seenThreads.current.get(th.id) ?? 0;
      if (th.lastMessageAt <= last) continue;
      seenThreads.current.set(th.id, th.lastMessageAt);
      // Your own message coming back through the stream is not news, and
      // neither is one in the conversation you are already reading.
      if (th.lastFrom === uid || th.id === openThread) continue;
      const other = th.members.find((m) => m !== uid);
      notify({
        kind: "xp",
        icon: "✉️",
        title: t("notify.dmTitle", { name: presence[other ?? ""]?.name ?? "" }),
        detail: th.lastText,
      });
    }
  }, [threads, uid, openThread, presence, notify, t]);

  /* ---------------- actions ---------------- */

  const searchPeople = useCallback(async (term: string) => {
    const b = backendRef.current;
    if (!b) return [];
    return b.searchProfiles(term).catch(() => []);
  }, []);

  const sendRequest = useCallback(
    async (targetUid: string) => {
      if (!profile) return;
      await backendRef.current?.sendFriendRequest(profile, targetUid).catch(() => {});
    },
    [profile]
  );

  const acceptRequest = useCallback(
    async (r: FriendRequest) => {
      if (!profile) return;
      await backendRef.current?.acceptFriendRequest(r, profile).catch(() => {});
    },
    [profile]
  );

  const declineRequest = useCallback(async (id: string) => {
    await backendRef.current?.declineFriendRequest(id).catch(() => {});
  }, []);

  const message = useCallback(
    (text: string): ChatMessage | null => {
      if (!uid || !hero || !isSendableMessage(text)) return null;
      return {
        id: makeId("m"),
        from: uid,
        name: hero.name,
        avatar: hero.avatar,
        text: cleanMessage(text),
        at: Date.now(),
      };
    },
    [uid, hero]
  );

  const openConversation = useCallback(
    (otherUid: string | null) => {
      if (!uid || !otherUid) {
        setOpenThread(null);
        return;
      }
      setOpenThread(makeThreadId(uid, otherUid));
    },
    [uid]
  );

  const sendDirect = useCallback(
    async (otherUid: string, text: string) => {
      const m = message(text);
      if (!m || !uid) return;
      const id = makeThreadId(uid, otherUid);
      await backendRef.current?.sendDirect(id, [uid, otherUid], m).catch(() => {});
    },
    [message, uid]
  );

  const announce = useCallback(
    async (kind: RoomEvent["kind"], text: string) => {
      if (!roomId || !uid || !hero) return;
      await backendRef.current
        ?.postRoomEvent(roomId, {
          id: makeId("e"),
          uid,
          name: hero.name,
          avatar: hero.avatar,
          kind,
          text,
          at: Date.now(),
        })
        .catch(() => {});
    },
    [roomId, uid, hero]
  );

  const createRoom = useCallback(
    async (title: string) => {
      if (!uid || !hero) return null;
      const id = makeId("r");
      const next: Room = {
        id,
        title: title.trim().slice(0, 60) || hero.name,
        hostUid: uid,
        category: "custom",
        createdAt: Date.now(),
        closedAt: null,
        members: {
          [uid]: { uid, name: hero.name, avatar: hero.avatar, joinedAt: Date.now(), deeds: 0 },
        },
      };
      await backendRef.current?.createRoom(next).catch(() => {});
      setRoomId(id);
      return id;
    },
    [uid, hero]
  );

  const enterRoom = useCallback(
    async (id: string) => {
      const b = backendRef.current;
      if (!b || !uid || !hero) return false;
      const existing = await b.getRoom(id).catch(() => null);
      if (!existing || existing.closedAt !== null) return false;
      if (!existing.members[uid]) {
        await b
          .joinRoom(id, {
            uid,
            name: hero.name,
            avatar: hero.avatar,
            joinedAt: Date.now(),
            deeds: 0,
          })
          .catch(() => {});
      }
      setRoomId(id);
      return true;
    },
    [uid, hero]
  );

  const leaveRoom = useCallback(async () => {
    if (!roomId || !uid) return;
    await backendRef.current?.leaveRoom(roomId, uid).catch(() => {});
    setRoomId(null);
  }, [roomId, uid]);

  const value = useMemo<SocialValue>(
    () => ({
      pendingCount,
      unreadCount,
      presence,
      requests,
      threads,
      openThread,
      threadMessages,
      room,
      roomFeed,
      searchPeople,
      sendRequest,
      acceptRequest,
      declineRequest,
      openConversation,
      sendDirect,
      createRoom,
      enterRoom,
      leaveRoom,
      announce,
    }),
    [
      pendingCount, unreadCount,
      presence, requests, threads, openThread, threadMessages,
      room, roomFeed, searchPeople, sendRequest, acceptRequest, declineRequest,
      openConversation, sendDirect, createRoom, enterRoom,
      leaveRoom, announce,
    ]
  );

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}
