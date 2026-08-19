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
import type { Backend } from "@/lib/backend";
import { getBackend } from "@/lib/store";
import { makeId } from "@/lib/journey";
import {
  PRESENCE_BEAT_MS,
  cleanMessage,
  isSendableMessage,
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

/** Typing flags older than this are ignored — a closed tab never clears its own. */
const TYPING_TTL_MS = 6000;

interface SocialValue {
  presence: Record<string, Presence>;
  requests: FriendRequest[];
  lobby: ChatMessage[];
  typing: { uid: string; name: string; at: number }[];
  threads: DirectThread[];
  openThread: string | null;
  threadMessages: ChatMessage[];
  room: Room | null;
  roomFeed: RoomEvent[];

  searchPeople: (term: string) => Promise<ProfileCard[]>;
  sendRequest: (targetUid: string) => Promise<void>;
  acceptRequest: (r: FriendRequest) => Promise<void>;
  declineRequest: (id: string) => Promise<void>;

  sendLobby: (text: string) => Promise<void>;
  setTyping: (typing: boolean) => void;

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
  const { uid, hero, profile, friends } = useGame();
  const backendRef = useRef<Backend | null>(null);

  const [presence, setPresence] = useState<Record<string, Presence>>({});
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [lobby, setLobby] = useState<ChatMessage[]>([]);
  const [typing, setTypingList] = useState<{ uid: string; name: string; at: number }[]>([]);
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
      stop = b.subscribeLobby(setLobby);
    });
    return () => stop?.();
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    let stop: (() => void) | undefined;
    getBackend().then((b) => {
      stop = b.subscribeTyping(setTypingList);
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

  const sendLobby = useCallback(
    async (text: string) => {
      const m = message(text);
      if (!m) return;
      await backendRef.current?.sendLobbyMessage(m).catch(() => {});
      if (uid) await backendRef.current?.setTyping(uid, "", false).catch(() => {});
    },
    [message, uid]
  );

  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const typingSent = useRef(false);

  /**
   * Called on every keystroke, but only *writes* when the flag actually
   * changes. Writing per character meant a network round-trip per letter,
   * which made the chat box feel frozen while you typed.
   */
  const setTyping = useCallback(
    (isTyping: boolean) => {
      if (!uid || !hero) return;

      if (isTyping !== typingSent.current) {
        typingSent.current = isTyping;
        backendRef.current?.setTyping(uid, hero.name, isTyping).catch(() => {});
      }

      // The auto-clear timer is refreshed on every keystroke — that costs
      // nothing — so a flag can never get stuck on after someone walks away.
      clearTimeout(typingTimer.current);
      if (isTyping) {
        typingTimer.current = setTimeout(() => {
          typingSent.current = false;
          backendRef.current?.setTyping(uid, hero.name, false).catch(() => {});
        }, TYPING_TTL_MS - 1000);
      }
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

  const liveTyping = useMemo(
    () => typing.filter((x) => x.uid !== uid && Date.now() - x.at < TYPING_TTL_MS),
    [typing, uid]
  );

  const value = useMemo<SocialValue>(
    () => ({
      presence,
      requests,
      lobby,
      typing: liveTyping,
      threads,
      openThread,
      threadMessages,
      room,
      roomFeed,
      searchPeople,
      sendRequest,
      acceptRequest,
      declineRequest,
      sendLobby,
      setTyping,
      openConversation,
      sendDirect,
      createRoom,
      enterRoom,
      leaveRoom,
      announce,
    }),
    [
      presence, requests, lobby, liveTyping, threads, openThread, threadMessages,
      room, roomFeed, searchPeople, sendRequest, acceptRequest, declineRequest,
      sendLobby, setTyping, openConversation, sendDirect, createRoom, enterRoom,
      leaveRoom, announce,
    ]
  );

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}
