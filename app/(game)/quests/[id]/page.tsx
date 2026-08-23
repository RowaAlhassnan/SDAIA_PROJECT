"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { DeedCard } from "@/components/deed-card";
import { JourneyMap } from "@/components/journey-map";
import { useGame } from "@/components/game-provider";
import { useState } from "react";
import { useLang } from "@/components/language-provider";
import { Arrow, Bar, Button, Empty, Panel, SectionTitle } from "@/components/ui";
import { Reveal, Ring } from "@/components/motion";
import { CATEGORIES, questProgress, stageDef } from "@/lib/journey";

export default function QuestDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { quests, deeds, archiveQuest, hero } = useGame();
  const [invited, setInvited] = useState(false);
  const { t, tl } = useLang();

  const quest = quests.find((q) => q.id === id);
  const log = useMemo(
    () => deeds.filter((d) => d.questId === id).sort((a, b) => b.at - a.at),
    [deeds, id]
  );

  if (!quest) {
    return (
      <Empty
        icon="🧭"
        title={t("quest.notFoundTitle")}
        body={t("quest.notFoundBody")}
        action={
          <Link href="/quests" className="mt-2 text-sm text-gold hover:underline">
            <Arrow dir="back" /> {t("quest.notFoundCta")}
          </Link>
        }
      />
    );
  }

  const p = questProgress(quest);
  const cat = CATEGORIES[quest.category];
  const done = Boolean(quest.completedAt);
  const lessons =
    quest.stumbles === 1
      ? t("quest.lessonsOne")
      : t("quest.lessonsMany", { n: quest.stumbles });

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="flex items-center justify-between gap-3">
          <Link href="/quests" className="text-xs text-muted hover:text-gold">
            <Arrow dir="back" /> {t("quest.back")}
          </Link>
          <Button
            tone="ghost"
            className="!px-3.5 !py-2 !text-sm"
            onClick={async () => {
              // The invitation points at your profile, where the quest is
              // listed with a "walk this too" button.
              const url = `${window.location.origin}/u/${hero?.username ?? hero?.profileCode ?? ""}`;
              const text = t("walk.inviteText", {
                title: quest.title,
                days: quest.durationDays,
                url,
              });
              if (navigator.share) {
                try {
                  await navigator.share({ title: quest.title, text, url });
                  return;
                } catch {
                  /* dismissed */
                }
              }
              await navigator.clipboard?.writeText(text);
              setInvited(true);
              setTimeout(() => setInvited(false), 2000);
            }}
          >
            🔗 {invited ? t("walk.inviteCopied") : t("walk.invite")}
          </Button>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <Ring
            pct={p.pct}
            size={64}
            color={done ? "#f5c451" : p.currentStage.color}
          >
            <span className="text-xl" aria-hidden>
              {done ? "👑" : cat.icon}
            </span>
          </Ring>
          <h1 className="display min-w-0 flex-1 text-2xl font-black sm:text-3xl">
            {quest.title}
          </h1>
        </div>
        {quest.why && (
          <p className="mt-2 max-w-2xl border-s-2 border-gold/40 ps-3 text-sm text-muted italic">
            “{quest.why}”
          </p>
        )}
        <p className="mt-3 text-sm text-muted">
          {t("quest.facing", {
            blocker: tl(cat.blocker),
            done: quest.deedsDone,
            total: quest.durationDays,
            lessons,
          })}
        </p>
        <div className="mt-4 max-w-md">
          <Bar
            pct={p.pct}
            color={done ? "#f5c451" : p.currentStage.color}
            label={
              done
                ? t("quest.completeLabel")
                : t("quest.pctLabel", { pct: Math.round(p.pct) })
            }
          />
        </div>
      </section>

      {!done && !quest.archived && <DeedCard quest={quest} />}

      <Reveal>
        <JourneyMap quest={quest} />
      </Reveal>

      {log.length > 0 && (
        <section>
          <SectionTitle
            eyebrow={t("dash.chronicle")}
            title={t("quest.entries", { n: log.length })}
          />
          <Panel interactive={false} className="!p-0">
            <ul className="divide-y divide-edge/60">
              {log.map((d, i) => {
                const def = stageDef(d.stage);
                return (
                  <li
                    key={d.id}
                    className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/[0.04]"
                    style={{ animation: `rise 0.4s var(--ease-out-soft) ${Math.min(i, 8) * 60}ms both` }}
                  >
                    <span className="mt-0.5 text-lg" aria-hidden>
                      {d.outcome === "triumph" ? "⚔️" : "📖"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-parchment">{d.text}</p>
                      {d.lesson && (
                        <p className="mt-1 text-xs text-sage italic">“{d.lesson}”</p>
                      )}
                      <p className="mt-1 text-[11px] text-muted">
                        {d.day} ·{" "}
                        <span style={{ color: def.color }}>{tl(def.name)}</span>
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-gold">+{d.xp}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </section>
      )}

      {!done && !quest.archived && (
        <section className="pt-2">
          <Button
            tone="ghost"
            className="!px-3.5 !py-2 !text-sm"
            onClick={async () => {
              await archiveQuest(quest.id);
              router.push("/quests");
            }}
          >
            {t("quest.setAside")}
          </Button>
          <p className="mt-2 text-xs text-muted">{t("quest.setAsideNote")}</p>
        </section>
      )}
    </div>
  );
}
