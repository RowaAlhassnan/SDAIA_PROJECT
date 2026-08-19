"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DeedCard } from "@/components/deed-card";
import { useActiveQuests, useGame } from "@/components/game-provider";
import { useLang } from "@/components/language-provider";
import { Arrow, Empty, LinkButton, Panel, SectionTitle, Stat } from "@/components/ui";
import { Reveal, Ring } from "@/components/motion";
import { FriendRoads } from "@/components/friend-roads";
import { levelProgress, questProgress, stageDef, today } from "@/lib/journey";
import type { DictKey } from "@/lib/i18n";

const GREETINGS: DictKey[] = [
  "greet.0",
  "greet.1",
  "greet.2",
  "greet.3",
  "greet.4",
];

export default function Dashboard() {
  const { hero, deeds, fellowship } = useGame();
  const { t, tl } = useLang();
  const active = useActiveQuests();
  const day = today();

  const greetingKey = useMemo(
    () => GREETINGS[new Date(day).getDate() % GREETINGS.length],
    [day]
  );

  if (!hero) return null;
  const prog = levelProgress(hero.xp);
  const doneToday = deeds.filter((d) => d.day === day);
  const remaining = active.filter(
    (q) => !deeds.some((d) => d.questId === q.id && d.day === day)
  );

  const standings = fellowship
    ? Object.values(fellowship.members).sort((a, b) => b.xp - a.xp)
    : [];
  const myRank = standings.findIndex((m) => m.id === hero.id) + 1;

  const allDone = remaining.length === 0 && active.length > 0;
  const headline = allDone
    ? t("dash.doneToday", { done: "{done}", name: hero.name })
    : t(active.length === 1 ? "dash.awaitingOne" : "dash.awaiting", {
        n: active.length,
        name: "{name}",
      });
  const [headBefore, headAfter] = headline.split(allDone ? "{done}" : "{name}");

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
            {t(greetingKey)}
          </p>
          <h1 className="display mt-1 text-2xl font-black sm:text-3xl">
            {headBefore}
            <span className="gold-text">
              {allDone ? t("dash.doneWord") : hero.name}
            </span>
            {headAfter}
          </h1>
        </div>
        {active.length > 0 && (
          <Ring
            pct={((active.length - remaining.length) / active.length) * 100}
            size={62}
            color={allDone ? "var(--color-sage)" : "var(--color-gold)"}
          >
            <span className="display text-xs font-bold">
              {active.length - remaining.length}/{active.length}
            </span>
          </Ring>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          icon="🌟"
          value={t("dash.statLevel", { n: prog.level })}
          label={tl(prog.title)}
        />
        <Stat
          icon="🔥"
          value={hero.streak}
          label={t("dash.statStreak")}
          color="var(--color-ember)"
        />
        <Stat
          icon="📖"
          value={hero.wisdom}
          label={t("dash.statWisdom")}
          color="var(--color-sage)"
        />
        <Stat
          icon="⚔️"
          value={deeds.filter((d) => d.outcome === "triumph").length}
          label={t("dash.statDeeds")}
          color="var(--color-arcane)"
        />
      </div>

      <section>
        <SectionTitle
          eyebrow={day}
          title={t("dash.todayTitle")}
          action={
            active.length > 0 ? (
              <LinkButton
                href="/quests?new=1"
                tone="ghost"
                className="!px-3 !py-1.5 !text-xs"
              >
                {t("dash.newQuest")}
              </LinkButton>
            ) : undefined
          }
        />
        {active.length === 0 ? (
          <Empty
            icon="🗺️"
            title={t("dash.emptyTitle")}
            body={t("dash.emptyBody")}
            action={
              <LinkButton href="/quests?new=1" className="mt-2">
                {t("dash.emptyCta")}
              </LinkButton>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            {active.map((q, i) => (
              <Reveal key={q.id} delay={i * 80}>
                <DeedCard quest={q} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <FriendRoads limit={2} showAllLink />

      {fellowship && standings.length > 0 && (
        <section>
          <SectionTitle
            eyebrow={t("nav.fellowship")}
            title={fellowship.name}
            action={
              <Link href="/fellowship" className="text-xs text-muted hover:text-gold">
                {t("dash.fullStandings")} <Arrow />
              </Link>
            }
          />
          <Panel interactive={false} className="!p-0">
            <ul className="divide-y divide-edge/60">
              {standings.slice(0, 4).map((m, i) => (
                <li
                  key={m.id}
                  className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.04] ${
                    m.id === hero.id ? "bg-gold/[0.07]" : ""
                  }`}
                  style={{ animation: `rise 0.45s var(--ease-out-soft) ${i * 70}ms both` }}
                >
                  <span className="display w-5 text-sm text-muted">{i + 1}</span>
                  <span className="text-xl" aria-hidden>
                    {m.avatar}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {m.name}
                    {m.id === hero.id && (
                      <span className="text-gold">{t("dash.you")}</span>
                    )}
                  </span>
                  <span className="text-sm font-semibold text-gold">
                    {t("shell.xpTotal", { n: m.xp })}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
          {myRank > 1 && (
            <p className="mt-2 text-xs text-muted">
              {t("dash.rankHint", {
                rank: myRank,
                n: standings[myRank - 2].xp - hero.xp + 1,
              })}
            </p>
          )}
        </section>
      )}

      {doneToday.length > 0 && (
        <section>
          <SectionTitle eyebrow={t("dash.chronicle")} title={t("dash.writtenToday")} />
          <Panel interactive={false} className="!p-0">
            <ul className="divide-y divide-edge/60">
              {doneToday.map((d, i) => {
                const def = stageDef(d.stage);
                return (
                  <li
                    key={d.id}
                    className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/[0.04]"
                    style={{ animation: `rise 0.45s var(--ease-out-soft) ${i * 70}ms both` }}
                  >
                    <span className="text-lg" aria-hidden>
                      {d.outcome === "triumph" ? "⚔️" : "📖"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-parchment">{d.text}</p>
                      {d.lesson && (
                        <p className="mt-1 text-xs text-sage italic">“{d.lesson}”</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs" style={{ color: def.color }}>
                      +{d.xp}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </section>
      )}

      {active.length > 0 && (
        <section>
          <SectionTitle eyebrow={t("dash.progress")} title={t("dash.whereYouStand")} />
          <div className="grid gap-3 sm:grid-cols-2">
            {active.map((q) => {
              const p = questProgress(q);
              const def = stageDef(p.currentStage.id);
              return (
                <Link key={q.id} href={`/quests/${q.id}`}>
                  <Panel glow={def.color} className="!p-4">
                    <div className="flex items-center gap-3">
                      <Ring pct={p.pct} size={44} stroke={4} color={def.color}>
                        <span className="text-base" aria-hidden>
                          {def.icon}
                        </span>
                      </Ring>
                      <div className="min-w-0 flex-1">
                        <span className="display block truncate text-sm font-bold">
                          {q.title}
                        </span>
                        <span className="block text-xs" style={{ color: def.color }}>
                          {tl(def.name)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-1">
                      {p.stages.map((s) => (
                        <div
                          key={s.stage.id}
                          className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/50"
                          title={`${tl(s.stage.name)}: ${s.done}/${s.target}`}
                        >
                          <div
                            className="h-full rounded-full transition-[width] duration-700"
                            style={{
                              width: `${(s.done / s.target) * 100}%`,
                              background: s.stage.color,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {t("dash.questMeta", {
                        done: q.deedsDone,
                        total: q.durationDays,
                        lessons: q.stumbles,
                      })}
                    </p>
                  </Panel>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
