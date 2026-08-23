"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useSocial } from "@/components/social-provider";
import { useLang } from "@/components/language-provider";
import { PresenceDot } from "@/components/presence-dot";
import { OpenRoads } from "@/components/open-roads";
import { Button, Empty, Panel, SectionTitle } from "@/components/ui";
import { isOnline, sortByPresence } from "@/lib/social";
import { friendCard } from "@/lib/profile";

export default function LobbyPage() {
  const { uid, friends } = useGame();
  const { presence, enterRoom } = useSocial();
  const { t } = useLang();
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());

  // Presence is time-sensitive; re-evaluate staleness on a slow tick.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const people = useMemo(() => {
    if (!uid) return [];
    return sortByPresence(
      friends
        .map((f) => friendCard(f, uid))
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .map((c) => ({ uid: c.uid, name: c.name, avatar: c.avatar, code: c.code })),
      presence,
      now
    );
  }, [friends, presence, uid, now]);

  const onlineCount = people.filter((p) => isOnline(presence[p.uid], now)).length;

  return (
    <div className="flex flex-col gap-8">
      <OpenRoads />

      <section>
        <SectionTitle
          eyebrow={t("presence.countOnline", { n: onlineCount })}
          title={t("nav.friends")}
        />
        {people.length === 0 ? (
          <Empty icon="🌙" title={t("presence.nobody")} body={t("friends.emptyBody")} />
        ) : (
          <Panel interactive={false} className="!p-0">
            <ul className="divide-y divide-edge/60">
              {people.map((p) => {
                const pres = presence[p.uid];
                const on = isOnline(pres, now);
                return (
                  <li key={p.uid} className="flex items-center gap-3 px-3 py-2.5">
                    <span className="text-xl" aria-hidden>
                      {p.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{p.name}</p>
                      <PresenceDot
                        presence={pres}
                        now={now}
                        label={
                          on && pres?.roomTitle
                            ? t("presence.inRoom", { room: pres.roomTitle })
                            : on
                              ? t("presence.online")
                              : t("presence.offline")
                        }
                      />
                    </div>
                    {on && pres?.roomId && (
                      <Button
                        tone="sage"
                        className="!px-2 !py-1 !text-[11px]"
                        onClick={async () => {
                          const ok = await enterRoom(pres.roomId!);
                          if (ok) router.push(`/rooms/${pres.roomId}`);
                        }}
                      >
                        {t("presence.join")}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}
      </section>
    </div>
  );
}
