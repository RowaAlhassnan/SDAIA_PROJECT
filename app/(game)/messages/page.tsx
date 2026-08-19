"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useSocial } from "@/components/social-provider";
import { useLang } from "@/components/language-provider";
import { PresenceDot } from "@/components/presence-dot";
import { Arrow, Button, Empty, Panel, SectionTitle, inputClass } from "@/components/ui";
import { isSendableMessage, threadUnread } from "@/lib/social";
import { friendCard } from "@/lib/profile";
import { formatHandle } from "@/lib/username";
import type { DirectThread, ProfileCard } from "@/lib/types";

function MessagesInner() {
  const { uid, friends } = useGame();
  const { presence, threads, threadMessages, openConversation, sendDirect } = useSocial();
  const { t } = useLang();
  const params = useSearchParams();
  const router = useRouter();

  // The conversation to open arrives in the URL, so a "Message" button on the
  // Friends page can deep-link straight into a thread that does not exist yet.
  const target = params.get("to");
  const [active, setActive] = useState<string | null>(target);
  const [text, setText] = useState("");
  const [now] = useState(() => Date.now());
  const endRef = useRef<HTMLDivElement>(null);
  const unreadOnOpen = useRef(0);

  useEffect(() => {
    if (target) setActive(target);
  }, [target]);

  useEffect(() => {
    openConversation(active);
  }, [active, openConversation]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [threadMessages.length]);

  /** Every friend, whether or not a conversation has started. */
  const rows = useMemo(() => {
    if (!uid) return [];
    const byId = new Map<string, DirectThread>();
    threads.forEach((th) => {
      const other = th.members.find((m) => m !== uid);
      if (other) byId.set(other, th);
    });
    return friends
      .map((f) => friendCard(f, uid))
      .filter((c): c is ProfileCard => c !== null)
      .map((card) => ({ card, thread: byId.get(card.uid) ?? null }))
      .sort((a, b) => {
        const ua = a.thread ? threadUnread(a.thread, uid) : 0;
        const ub = b.thread ? threadUnread(b.thread, uid) : 0;
        if (ua !== ub) return ub - ua;
        return (b.thread?.lastMessageAt ?? 0) - (a.thread?.lastMessageAt ?? 0);
      });
  }, [friends, threads, uid]);

  if (!uid) return null;

  const activeRow = rows.find((r) => r.card.uid === active) ?? null;

  async function send() {
    if (!active || !isSendableMessage(text)) return;
    await sendDirect(active, text);
    setText("");
  }

  if (active && activeRow) {
    return (
      <div className="flex flex-col gap-4">
        <button
          onClick={() => {
            setActive(null);
            router.replace("/messages");
          }}
          className="group flex w-fit cursor-pointer items-center gap-1.5 text-xs text-muted hover:text-gold"
        >
          <Arrow dir="back" /> {t("dm.back")}
        </button>

        <div className="flex items-center gap-3">
          <span className="text-2xl" aria-hidden>
            {activeRow.card.avatar}
          </span>
          <div className="min-w-0">
            <p className="display truncate text-base font-bold">{activeRow.card.name}</p>
            <PresenceDot presence={presence[activeRow.card.uid]} now={now} />
          </div>
        </div>

        {unreadOnOpen.current > 0 && (
          <p className="rounded-lg border border-gold/30 bg-gold/[0.07] px-3 py-2 text-xs text-gold/90">
            {t("dm.unreadBanner", { n: unreadOnOpen.current })}
          </p>
        )}

        <Panel interactive={false} className="flex h-[58vh] flex-col !p-0">
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {threadMessages.length === 0 && (
              <p className="py-10 text-center text-sm text-muted">{t("dm.emptyBody")}</p>
            )}
            {threadMessages.map((m) => {
              const mine = m.from === uid;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <p
                    className="max-w-[78%] rounded-2xl px-3 py-2 text-sm break-words"
                    style={{
                      background: mine ? "rgba(245,196,81,0.14)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${mine ? "rgba(245,196,81,0.3)" : "var(--color-edge)"}`,
                    }}
                  >
                    {m.text}
                  </p>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
          <div className="flex gap-2 border-t border-edge/60 p-3">
            <input
              autoFocus
              className={inputClass}
              value={text}
              maxLength={500}
              placeholder={t("dm.placeholder")}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <Button disabled={!isSendableMessage(text)} onClick={send}>
              {t("lobby.send")}
            </Button>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionTitle eyebrow={t("dm.eyebrow")} title={t("dm.title")} />

      {rows.length === 0 ? (
        <Empty icon="✉️" title={t("dm.empty")} body={t("dm.emptyBody")} />
      ) : (
        <Panel interactive={false} className="!p-0">
          <ul className="divide-y divide-edge/60">
            {rows.map(({ card, thread }) => {
              const unread = thread ? threadUnread(thread, uid) : 0;
              return (
                <li key={card.uid}>
                  <button
                    onClick={() => {
                      unreadOnOpen.current = unread;
                      setActive(card.uid);
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition hover:bg-white/[0.04]"
                  >
                    <span className="text-2xl" aria-hidden>
                      {card.avatar}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">{card.name}</span>
                        <PresenceDot presence={presence[card.uid]} now={now} />
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {thread ? (
                          <>
                            {thread.lastFrom === uid ? "↩ " : ""}
                            {thread.lastText}
                          </>
                        ) : card.username ? (
                          <span className="latin font-mono" dir="ltr">
                            {formatHandle(card.username)}
                          </span>
                        ) : (
                          t("dm.placeholder")
                        )}
                      </span>
                    </span>
                    {unread > 0 && (
                      <span className="shrink-0 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-[#2b1c02]">
                        {t("dm.unread")}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={null}>
      <MessagesInner />
    </Suspense>
  );
}
