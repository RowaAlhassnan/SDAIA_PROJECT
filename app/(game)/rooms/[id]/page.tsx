"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useSocial } from "@/components/social-provider";
import { useLang } from "@/components/language-provider";
import { Button, Empty, Panel, SectionTitle } from "@/components/ui";
import { SparkBurst, haptic } from "@/components/motion";
import { roomMemberList, roomTotalDeeds } from "@/lib/social";

export default function RoomPage() {
  const { id } = useParams<{ id: string }>();
  const { hero, uid } = useGame();
  const { room, roomFeed, enterRoom, leaveRoom, announce } = useSocial();
  const { t } = useLang();
  const router = useRouter();
  const [state, setState] = useState<"loading" | "in" | "gone">("loading");
  const [burst, setBurst] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);
  const announced = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ok = await enterRoom(id);
      if (!cancelled) setState(ok ? "in" : "gone");
    })();
    return () => {
      cancelled = true;
    };
  }, [id, enterRoom]);

  // Announce arrival exactly once, after the room is actually joined.
  useEffect(() => {
    if (state !== "in" || announced.current || !hero) return;
    announced.current = true;
    announce("joined", t("room.joined", { name: hero.name }));
  }, [state, hero, announce, t]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [roomFeed.length]);

  if (state === "loading") {
    return <p className="py-16 text-center text-sm text-muted">{t("app.loading")}</p>;
  }

  if (state === "gone" || !room) {
    return (
      <Empty
        icon="🚪"
        title={t("room.notFound")}
        body={t("friends.emptyBody")}
        action={
          <Button className="mt-2" onClick={() => router.push("/lobby")}>
            {t("nav.lobby")}
          </Button>
        }
      />
    );
  }

  const members = roomMemberList(room);

  return (
    <div className="flex flex-col gap-6">
      <SectionTitle
        eyebrow={t("room.eyebrow")}
        title={room.title}
        action={
          <Button
            tone="ghost"
            className="!px-3 !py-1.5 !text-xs"
            onClick={async () => {
              if (hero) await announce("left", t("room.left", { name: hero.name }));
              await leaveRoom();
              router.push("/lobby");
            }}
          >
            {t("room.leave")}
          </Button>
        }
      />

      <Panel interactive={false} className="!p-4">
        <p className="text-[11px] uppercase tracking-widest text-muted">
          {t("room.members", { n: members.length })} · {roomTotalDeeds(room)} ⚔️
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {members.map((m) => (
            <li
              key={m.uid}
              className="flex items-center gap-2 rounded-xl border border-edge bg-black/25 px-3 py-1.5 text-sm"
            >
              <span aria-hidden>{m.avatar}</span>
              <span className="truncate">{m.name}</span>
              {m.deeds > 0 && <span className="text-xs text-gold">⚔️{m.deeds}</span>}
            </li>
          ))}
        </ul>
      </Panel>

      <section className="relative">
        <SectionTitle eyebrow={t("room.feed")} title={t("room.title")} />
        {burst > 0 && <SparkBurst key={burst} />}
        <Panel interactive={false} className="flex h-[45vh] flex-col !p-0">
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {roomFeed.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">{t("room.feedEmpty")}</p>
            ) : (
              roomFeed.map((e) => (
                <p
                  key={e.id}
                  className="animate-rise flex items-start gap-2 text-sm"
                  style={{
                    color:
                      e.kind === "deed"
                        ? "var(--color-sage)"
                        : e.kind === "wisdom"
                          ? "var(--color-arcane)"
                          : "var(--color-muted)",
                  }}
                >
                  <span aria-hidden>{e.avatar}</span>
                  <span>{e.text}</span>
                </p>
              ))
            )}
            <div ref={endRef} />
          </div>

          <div className="flex flex-wrap gap-2 border-t border-edge/60 p-3">
            <Button
              tone="sage"
              onClick={async () => {
                if (!hero) return;
                setBurst(Date.now());
                haptic([14, 40, 22]);
                await announce("deed", t("room.deed", { name: hero.name }));
                setTimeout(() => setBurst(0), 1400);
              }}
            >
              {t("room.iDidIt")}
            </Button>
            <Button
              tone="ghost"
              onClick={async () => {
                if (!hero) return;
                haptic(18);
                await announce("wisdom", t("room.wisdom", { name: hero.name }));
              }}
            >
              {t("room.iStumbled")}
            </Button>
            <Button
              tone="ghost"
              className="ms-auto !text-xs"
              onClick={async () => {
                const url = `${window.location.origin}/rooms/${room.id}`;
                if (navigator.share) {
                  try {
                    await navigator.share({ title: room.title, url });
                    return;
                  } catch {
                    /* dismissed */
                  }
                }
                await navigator.clipboard?.writeText(url);
              }}
            >
              🔗 {t("room.share")}
            </Button>
          </div>
        </Panel>
      </section>

      <p className="text-xs text-muted/70">
        {uid && room.members[uid] ? "" : t("room.full")}
      </p>
    </div>
  );
}
