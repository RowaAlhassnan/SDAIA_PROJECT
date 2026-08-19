"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useSocial } from "@/components/social-provider";
import { useLang } from "@/components/language-provider";
import { PresenceDot } from "@/components/presence-dot";
import { FriendRoads } from "@/components/friend-roads";
import { Button, Empty, Field, Panel, SectionTitle, inputClass } from "@/components/ui";
import { Reveal, Ring } from "@/components/motion";
import {
  CATEGORIES,
  HERO_ACCENT,
  levelProgress,
  relativeDay,
  stageDef,
  today,
} from "@/lib/journey";
import { sortFriendCards } from "@/lib/profile";
import { canSendRequest, incomingRequests, isOnline } from "@/lib/social";
import { classifyHandle, formatHandle } from "@/lib/username";
import type { DictKey } from "@/lib/i18n";
import type { ProfileCard } from "@/lib/types";

const ECHO_KEY: Record<ReturnType<typeof relativeDay>["unit"], DictKey> = {
  today: "echo.today",
  yesterday: "echo.yesterday",
  days2: "echo.days2",
  daysN: "echo.daysN",
  weeks1: "echo.weeks1",
  weeks2: "echo.weeks2",
  weeksN: "echo.weeksN",
  months1: "echo.months1",
  months2: "echo.months2",
  monthsN: "echo.monthsN",
  monthsMany: "echo.monthsMany",
};

export default function FriendsPage() {
  const { hero, uid, friends, refreshFriends, findByHandle, removeFriend } = useGame();
  const {
    presence, requests, searchPeople, sendRequest, acceptRequest, declineRequest,
  } = useSocial();
  const { t, tl } = useLang();
  const router = useRouter();

  const [term, setTerm] = useState("");
  const [results, setResults] = useState<ProfileCard[]>([]);
  const [sentTo, setSentTo] = useState<string[]>([]);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    refreshFriends();
  }, [refreshFriends]);

  // Presence is time-sensitive; re-evaluate staleness on a slow tick.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  /**
   * One box, three ways in: a name prefix, an @username, or a friend code.
   * An exact handle match is placed first, then name matches fill in behind
   * it. Debounced, so a fast typist does not fire a query per keystroke.
   */
  useEffect(() => {
    if (term.trim().length < 2) {
      setResults([]);
      return;
    }
    const id = setTimeout(async () => {
      const exact = classifyHandle(term) !== "unknown" ? await findByHandle(term) : null;
      const byName = await searchPeople(term);
      const seen = new Set<string>();
      setResults(
        [exact, ...byName]
          .filter((c): c is ProfileCard => Boolean(c))
          .filter((c) => !seen.has(c.uid) && seen.add(c.uid))
      );
    }, 250);
    return () => clearTimeout(id);
  }, [term, searchPeople, findByHandle]);

  const cards = useMemo(
    () => (uid ? sortFriendCards(friends, uid) : []),
    [friends, uid]
  );
  const incoming = useMemo(
    () => (uid ? incomingRequests(requests, uid) : []),
    [requests, uid]
  );

  if (!hero || !uid) return null;

  return (
    <div className="flex flex-col gap-8">
      <SectionTitle
        eyebrow={t("friends.eyebrow")}
        title={
          cards.length === 1
            ? t("friends.countOne")
            : t("friends.count", { n: cards.length })
        }
        action={
          <Link href="/profile" className="text-xs text-muted hover:text-gold">
            {t("profile.title")} →
          </Link>
        }
      />

      {incoming.length > 0 && (
        <section>
          <SectionTitle eyebrow={t("req.incoming")} title={t("nav.friends")} />
          <Panel interactive={false} className="!p-0">
            <ul className="divide-y divide-edge/60">
              {incoming.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="text-2xl" aria-hidden>
                    {r.fromCard.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{r.fromCard.name}</p>
                    {r.fromCard.username && (
                      <p className="latin truncate font-mono text-[11px] text-arcane" dir="ltr">
                        {formatHandle(r.fromCard.username)}
                      </p>
                    )}
                  </div>
                  <Button
                    tone="sage"
                    className="!px-3 !py-1.5 !text-xs"
                    onClick={() => acceptRequest(r)}
                  >
                    {t("req.accept")}
                  </Button>
                  <Button
                    tone="ghost"
                    className="!px-3 !py-1.5 !text-xs"
                    onClick={() => declineRequest(r.id)}
                  >
                    {t("req.decline")}
                  </Button>
                </li>
              ))}
            </ul>
          </Panel>
        </section>
      )}

      <Panel interactive={false} className="flex flex-col gap-3">
        <Field label={t("req.search")} hint={t("req.searchHint")}>
          <input
            className={inputClass}
            value={term}
            maxLength={40}
            placeholder="@rowa_123"
            onChange={(e) => setTerm(e.target.value)}
          />
        </Field>

        {term.trim().length >= 2 && (
          <ul className="flex flex-col gap-1.5">
            {results.filter((r) => r.uid !== uid).length === 0 ? (
              <li className="text-xs text-muted">{t("req.noResults")}</li>
            ) : (
              results
                .filter((r) => r.uid !== uid)
                .map((r) => {
                  const block = canSendRequest(uid, r.uid, friends, requests);
                  const pending = sentTo.includes(r.uid) || block === "already-sent";
                  return (
                    <li
                      key={r.uid}
                      className="flex items-center gap-3 rounded-xl border border-edge bg-black/25 px-3 py-2"
                    >
                      <span className="text-xl" aria-hidden>
                        {r.avatar}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {r.name}
                        {r.username && (
                          <span
                            className="latin ms-1.5 font-mono text-[11px] text-arcane"
                            dir="ltr"
                          >
                            {formatHandle(r.username)}
                          </span>
                        )}
                      </span>
                      {block === "already-friends" ? (
                        <span className="text-[11px] text-sage">✓</span>
                      ) : pending ? (
                        <span className="text-[11px] text-muted">{t("req.pending")}</span>
                      ) : (
                        <Button
                          tone="ghost"
                          className="!px-2.5 !py-1 !text-[11px]"
                          onClick={async () => {
                            await sendRequest(r.uid);
                            setSentTo((p) => [...p, r.uid]);
                          }}
                        >
                          {t("req.send")}
                        </Button>
                      )}
                    </li>
                  );
                })
            )}
          </ul>
        )}
      </Panel>

      <FriendRoads />

      {cards.length === 0 ? (
        <Empty icon="🤝" title={t("friends.emptyTitle")} body={t("friends.emptyBody")} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map(({ friendship, card }, i) => {
            const prog = levelProgress(card.xp);
            const when = relativeDay(
              new Date(card.updatedAt).toISOString().slice(0, 10),
              today()
            );
            const lead = card.quests[0];
            const pres = presence[card.uid];
            return (
              <Reveal key={friendship.id} delay={i * 70}>
                <Panel glow={HERO_ACCENT} className="h-full !p-4">
                  <div className="flex items-start gap-3">
                    <Ring pct={prog.pct} size={46} stroke={4} color={HERO_ACCENT}>
                      <span className="text-xl" aria-hidden>
                        {card.avatar}
                      </span>
                    </Ring>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/u/${card.username ?? card.code}`}
                        className="display block truncate text-sm font-bold hover:text-gold"
                      >
                        {card.name}
                      </Link>
                      {card.username && (
                        <p className="latin truncate font-mono text-[11px] text-arcane" dir="ltr">
                          {formatHandle(card.username)}
                        </p>
                      )}
                      <p className="truncate text-[11px] text-muted">
                        {t("shell.level", { n: prog.level, title: tl(prog.title) })}
                      </p>
                      <PresenceDot
                        presence={pres}
                        now={now}
                        label={
                          isOnline(pres, now)
                            ? pres?.roomTitle
                              ? t("presence.inRoom", { room: pres.roomTitle })
                              : t("presence.online")
                            : t("presence.offline")
                        }
                      />
                    </div>
                    <span className="shrink-0 text-xs text-ember">🔥 {card.streak}</span>
                  </div>

                  {lead && (
                    <div className="mt-3 rounded-lg border border-edge bg-black/25 p-2.5">
                      <p className="truncate text-xs text-parchment">
                        {CATEGORIES[lead.category].icon} {lead.title}
                      </p>
                      <p
                        className="mt-0.5 text-[11px]"
                        style={{ color: stageDef(lead.stage).color }}
                      >
                        {tl(stageDef(lead.stage).name)} · {lead.deedsDone}/{lead.durationDays}
                      </p>
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted">
                      {t("friends.lastSeen", {
                        when: t(ECHO_KEY[when.unit], { n: when.n }),
                      })}
                    </span>
                    <span className="flex items-center gap-2">
                      <button
                        onClick={() => router.push(`/messages?to=${card.uid}`)}
                        className="cursor-pointer text-[11px] text-muted hover:text-gold"
                      >
                        ✉️ {t("dm.open")}
                      </button>
                      {confirming === friendship.id ? (
                        <>
                          <Button
                            tone="ember"
                            className="!px-2 !py-1 !text-[11px]"
                            onClick={() => {
                              removeFriend(friendship.id);
                              setConfirming(null);
                            }}
                          >
                            {t("friends.remove")}
                          </Button>
                          <Button
                            tone="ghost"
                            className="!px-2 !py-1 !text-[11px]"
                            onClick={() => setConfirming(null)}
                          >
                            {t("profile.cancel")}
                          </Button>
                        </>
                      ) : (
                        <button
                          onClick={() => setConfirming(friendship.id)}
                          className="cursor-pointer text-[11px] text-muted hover:text-ember"
                        >
                          {t("friends.remove")}
                        </button>
                      )}
                    </span>
                  </div>
                </Panel>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
