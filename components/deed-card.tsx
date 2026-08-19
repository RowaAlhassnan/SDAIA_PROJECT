"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { Button, Field, inputClass } from "./ui";
import { FloatUp, SparkBurst, haptic } from "./motion";
import {
  CATEGORIES,
  deedForDay,
  deedReward,
  pickEcho,
  questProgress,
  relativeDay,
  stageDef,
  today,
  wisdomReward,
} from "@/lib/journey";
import type { DictKey } from "@/lib/i18n";
import type { Deed, Quest } from "@/lib/types";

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

export function DeedCard({ quest }: { quest: Quest }) {
  const { deeds, quests, hero, logTriumph, logWisdom } = useGame();
  const { t, tl, lang } = useLang();
  const [mode, setMode] = useState<"idle" | "wisdom" | "custom">("idle");
  const [lesson, setLesson] = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  // Bumping the key remounts the burst, which is what re-fires it.
  const [burst, setBurst] = useState<{ key: number; label: string } | null>(null);

  const day = today();
  const logged: Deed | undefined = deeds.find(
    (d) => d.questId === quest.id && d.day === day
  );
  const prog = questProgress(quest);
  const stage = prog.currentStage;
  const def = stageDef(stage.id);
  const cat = CATEGORIES[quest.category];
  const text = deedForDay(quest, stage.id, day, lang);

  // A past lesson of your own, chosen for today's fight.
  const echo = useMemo(
    () =>
      pickEcho(
        deeds,
        quest,
        stage.id,
        day,
        (questId) => quests.find((q) => q.id === questId)?.category
      ),
    [deeds, quests, quest, stage.id, day]
  );
  const echoWhen = echo ? relativeDay(echo.day, day) : null;
  const echoSource =
    echo && echo.questId !== quest.id
      ? quests.find((q) => q.id === echo.questId)?.title
      : null;

  const xp = hero ? deedReward(hero, stage.id, Boolean(hero.fellowshipCode)) : 25;
  const wis = hero ? wisdomReward(hero) : { xp: 10, wisdom: 15 };

  async function triumph(deedText: string) {
    setBusy(true);
    setBurst({ key: Date.now(), label: t("deed.xpBadge", { n: xp }) });
    haptic([14, 40, 22]);
    await logTriumph(quest.id, deedText, stage.id);
    setBusy(false);
    setMode("idle");
    setTimeout(() => setBurst(null), 1400);
  }

  async function stumble() {
    if (lesson.trim().length < 4) return;
    setBusy(true);
    haptic(18);
    await logWisdom(quest.id, text, stage.id, lesson);
    setBusy(false);
    setLesson("");
    setMode("idle");
  }

  return (
    <article
      className="panel relative overflow-hidden p-5"
      style={{ boxShadow: `0 0 0 1px ${def.color}2e, 0 22px 50px -32px ${def.color}` }}
    >
      <div
        className="pointer-events-none absolute -top-16 -end-16 size-40 rounded-full blur-3xl transition-all duration-700"
        style={{ background: `${def.color}22` }}
      />

      {burst && (
        <>
          <SparkBurst key={burst.key} />
          <FloatUp label={burst.label} color={def.color} />
        </>
      )}

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/quests/${quest.id}`}
            className="display truncate text-base font-bold hover:text-gold"
          >
            {cat.icon} {quest.title}
          </Link>
          <p
            className="mt-0.5 text-[11px] uppercase tracking-widest"
            style={{ color: def.color }}
          >
            {def.icon}{" "}
            {t("deed.stageMeta", {
              stage: tl(def.name),
              n: quest.deedsDone + 1,
              total: quest.durationDays,
            })}
          </p>
        </div>
        <span
          className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-bold transition-transform duration-300 hover:scale-110"
          style={{
            background: `${def.color}1f`,
            color: def.color,
            boxShadow: `0 0 18px -6px ${def.color}`,
          }}
        >
          {t("deed.xpBadge", { n: xp })}
        </span>
      </div>

      {logged ? (
        <div
          className="animate-pop relative mt-4 rounded-xl border p-4"
          style={{
            borderColor: logged.outcome === "triumph" ? "#5fd6a555" : "#a06bff55",
            background: logged.outcome === "triumph" ? "#5fd6a512" : "#a06bff12",
          }}
        >
          <p className="display text-sm font-bold text-parchment">
            {logged.outcome === "triumph"
              ? t("deed.loggedTriumph")
              : t("deed.loggedWisdom")}
          </p>
          <p className="mt-1 text-sm text-muted">{logged.text}</p>
          {logged.lesson && (
            <p className="mt-2 border-s-2 border-sage/50 ps-3 text-sm text-sage italic">
              “{logged.lesson}”
            </p>
          )}
          <p className="mt-2 text-xs text-muted">{t("deed.comeBack")}</p>
        </div>
      ) : (
        <>
          {echo && echoWhen && (
            <aside
              className="animate-rise relative mt-4 rounded-xl border border-sage/30 bg-sage/[0.07] p-3.5"
              style={{ boxShadow: "0 0 0 1px #5fd6a51f" }}
            >
              <p className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-semibold tracking-wide text-sage/90">
                <span aria-hidden>📖</span>
                {t("echo.title", { when: t(ECHO_KEY[echoWhen.unit], { n: echoWhen.n }) })}
                {echoSource && (
                  <span className="font-normal text-muted">
                    {t("echo.from", { quest: echoSource })}
                  </span>
                )}
              </p>
              <p className="mt-1.5 border-s-2 border-sage/40 ps-3 text-sm leading-relaxed text-sage italic">
                “{echo.lesson}”
              </p>
            </aside>
          )}

          <p
            key={text}
            className="animate-rise relative mt-4 text-lg leading-snug text-parchment"
          >
            {text}
          </p>

          {mode === "idle" && (
            <div className="relative mt-5 flex flex-wrap gap-2">
              <Button
                tone="sage"
                onClick={() => triumph(text)}
                disabled={busy}
                className="hover:scale-[1.03]"
              >
                {t("deed.didIt")}
              </Button>
              <Button tone="ghost" onClick={() => setMode("custom")} disabled={busy}>
                {t("deed.didOther")}
              </Button>
              <Button tone="ghost" onClick={() => setMode("wisdom")} disabled={busy}>
                {t("deed.stumbled")}
              </Button>
            </div>
          )}

          {mode === "custom" && (
            <div className="animate-rise relative mt-4 flex flex-col gap-3">
              <Field label={t("deed.customLabel")}>
                <input
                  autoFocus
                  className={inputClass}
                  value={custom}
                  maxLength={140}
                  placeholder={t("deed.customPlaceholder")}
                  onChange={(e) => setCustom(e.target.value)}
                />
              </Field>
              <div className="flex gap-2">
                <Button
                  tone="sage"
                  disabled={busy || custom.trim().length < 3}
                  onClick={() => triumph(custom.trim())}
                >
                  {t("deed.claim", { n: xp })}
                </Button>
                <Button tone="ghost" onClick={() => setMode("idle")}>
                  {t("deed.back")}
                </Button>
              </div>
            </div>
          )}

          {mode === "wisdom" && (
            <div className="animate-rise relative mt-4 flex flex-col gap-3 rounded-xl border border-sage/30 bg-sage/[0.06] p-4">
              <p className="text-sm text-sage">{t("deed.noPenalty")}</p>
              <Field
                label={t("deed.lessonLabel")}
                hint={t("deed.lessonHint", { w: wis.wisdom, xp: wis.xp })}
              >
                <textarea
                  autoFocus
                  className={`${inputClass} min-h-24 resize-none`}
                  value={lesson}
                  maxLength={280}
                  placeholder={t("deed.lessonPlaceholder")}
                  onChange={(e) => setLesson(e.target.value)}
                />
              </Field>
              <div className="flex gap-2">
                <Button
                  tone="arcane"
                  disabled={busy || lesson.trim().length < 4}
                  onClick={stumble}
                >
                  {t("deed.recordLesson")}
                </Button>
                <Button tone="ghost" onClick={() => setMode("idle")}>
                  {t("deed.back")}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </article>
  );
}
