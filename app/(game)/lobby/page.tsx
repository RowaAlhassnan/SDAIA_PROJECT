"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useSocial } from "@/components/social-provider";
import { useLang } from "@/components/language-provider";
import { PresenceDot } from "@/components/presence-dot";
import { OpenRoads } from "@/components/open-roads";
import { Button, Empty, Panel, SectionTitle, inputClass } from "@/components/ui";
import { isOnline, isSendableMessage, sortByPresence } from "@/lib/social";
import { friendCard } from "@/lib/profile";

export default function LobbyPage() {
  const { uid, friends } = useGame();
  const { presence, lobby, typing, sendLobby, setTyping, enterRoom } = useSocial();
  const { t } = useLang();
  const router = useRouter();
  const [text, setText] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const endRef = useRef<HTMLDivElement>(null);

  // Presence is time-sensitive; re-evaluate staleness on a slow tick.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lobby.length]);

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

  async function send() {
    if (!isSendableMessage(text)) return;
    await sendLobby(text);
    setText("");
    setTyping(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <OpenRoads />

      <div className="flex flex-col gap-6 lg:flex-row">
      <section className="min-w-0 flex-1">
        <SectionTitle eyebrow={t("lobby.eyebrow")} title={t("lobby.title")} />

        <Panel interactive={false} className="flex h-[60vh] flex-col !p-0">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {lobby.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">{t("lobby.empty")}</p>
            ) : (
              lobby.map((m) => {
                const mine = m.from === uid;
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2.5 ${mine ? "flex-row-reverse text-end" : ""}`}
                  >
                    <span className="mt-0.5 text-xl" aria-hidden>
                      {m.avatar}
                    </span>
                    <div className={`min-w-0 max-w-[75%] ${mine ? "items-end" : ""}`}>
                      <p className="text-[11px] text-muted">{m.name}</p>
                      <p
                        className="mt-0.5 inline-block rounded-2xl px-3 py-2 text-sm break-words"
                        style={{
                          background: mine ? "rgba(245,196,81,0.14)" : "rgba(255,255,255,0.05)",
                          border: `1px solid ${mine ? "rgba(245,196,81,0.3)" : "var(--color-edge)"}`,
                        }}
                      >
                        {m.text}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-edge/60 px-4 py-2 text-[11px] text-sage">
            {typing.length === 1
              ? t("lobby.typingOne", { name: typing[0].name })
              : typing.length > 1
                ? t("lobby.typingMany", { n: typing.length })
                : " "}
          </div>

          <div className="flex gap-2 border-t border-edge/60 p-3">
            <input
              className={inputClass}
              value={text}
              maxLength={500}
              placeholder={t("lobby.placeholder")}
              onChange={(e) => {
                setText(e.target.value);
                setTyping(e.target.value.length > 0);
              }}
              onBlur={() => setTyping(false)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <Button disabled={!isSendableMessage(text)} onClick={send}>
              {t("lobby.send")}
            </Button>
          </div>
        </Panel>
      </section>

      <aside className="lg:w-72">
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
      </aside>
      </div>
    </div>
  );
}
