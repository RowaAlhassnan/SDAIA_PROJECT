"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useLang } from "@/components/language-provider";
import { Button, Empty, Field, Panel, SectionTitle, inputClass } from "@/components/ui";
import { Reveal, Ring } from "@/components/motion";
import { CATEGORIES, STAGES, questProgress, stagePlan } from "@/lib/journey";
import type { QuestCategory } from "@/lib/types";

const DURATIONS = [14, 21, 30, 60, 90];

function NewQuestForm({ onDone }: { onDone: () => void }) {
  const { addQuest, callAi } = useGame();
  const { t, tl, lang } = useLang();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [why, setWhy] = useState("");
  const [category, setCategory] = useState<QuestCategory>("fitness");
  const [durationDays, setDurationDays] = useState(30);
  const [busy, setBusy] = useState(false);
  const [rough, setRough] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [draftNote, setDraftNote] = useState<string | null>(null);

  const plan = stagePlan(durationDays);

  /**
   * Turns a vague sentence into a filled-in form. Everything it writes stays
   * editable — this is a first draft, not a decision made for you.
   */
  async function draft() {
    if (rough.trim().length < 3) return;
    setDrafting(true);
    setDraftNote(null);
    const result = await callAi<{
      title: string;
      category: QuestCategory;
      durationDays: number;
      why: string;
    }>("/api/quest-plan", { goal: rough, lang });
    setDrafting(false);

    if (!result?.title) {
      setDraftNote(t("ai.failed"));
      return;
    }
    setTitle(result.title);
    setWhy(result.why ?? "");
    if (result.category in CATEGORIES) setCategory(result.category);
    if (result.durationDays >= 5) setDurationDays(result.durationDays);
    setDraftNote(t("ai.drafted"));
  }

  async function submit() {
    setBusy(true);
    const q = await addQuest({ title, why, category, durationDays });
    onDone();
    router.push(`/quests/${q.id}`);
  }

  return (
    <Panel interactive={false} className="animate-rise flex flex-col gap-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
          {t("quests.formEyebrow")}
        </p>
        <h2 className="display mt-1 text-xl font-bold">{t("quests.formTitle")}</h2>
      </div>

      <div className="rounded-xl border border-arcane/30 bg-arcane/[0.06] p-4">
        <Field label={t("ai.describeLabel")} hint={t("ai.describeHint")}>
          <input
            className={inputClass}
            value={rough}
            maxLength={300}
            placeholder={t("ai.describePlaceholder")}
            onChange={(e) => setRough(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && draft()}
          />
        </Field>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button
            tone="arcane"
            className="!px-4 !py-2 !text-sm"
            disabled={drafting || rough.trim().length < 3}
            onClick={draft}
          >
            {drafting ? t("ai.drafting") : t("ai.draft")}
          </Button>
          {draftNote && <span className="text-xs text-muted">{draftNote}</span>}
        </div>
      </div>

      <Field label={t("quests.goal")} hint={t("quests.goalHint")}>
        <input
          autoFocus
          className={inputClass}
          value={title}
          maxLength={60}
          placeholder={t("quests.goalPlaceholder")}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>

      <Field label={t("quests.why")} hint={t("quests.whyHint")}>
        <textarea
          className={`${inputClass} min-h-20 resize-none`}
          value={why}
          maxLength={240}
          placeholder={t("quests.whyPlaceholder")}
          onChange={(e) => setWhy(e.target.value)}
        />
      </Field>

      <Field label={t("quests.kind")}>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORIES) as QuestCategory[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`cursor-pointer rounded-xl border px-3 py-2 text-sm transition ${
                category === c
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-edge bg-black/25 text-muted hover:border-gold/40"
              }`}
            >
              {CATEGORIES[c].icon} {tl(CATEGORIES[c].name)}
            </button>
          ))}
        </div>
      </Field>

      <Field label={t("quests.length")}>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDurationDays(d)}
              aria-pressed={durationDays === d}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-sm transition ${
                durationDays === d
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-edge bg-black/25 text-muted hover:border-gold/40"
              }`}
            >
              {t("quests.days", { n: d })}
            </button>
          ))}
        </div>
      </Field>

      <div className="rounded-xl border border-edge bg-black/25 p-4">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          {t("quests.planTitle")}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {plan.map((p) => (
            <div key={p.stage.id} className="flex items-center gap-3">
              <span className="w-5 text-center" aria-hidden>
                {p.stage.icon}
              </span>
              <span
                className="display w-24 shrink-0 text-xs font-bold"
                style={{ color: p.stage.color }}
              >
                {tl(p.stage.name)}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/60">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(p.target / durationDays) * 100}%`,
                    background: p.stage.color,
                    boxShadow: `0 0 10px -2px ${p.stage.color}`,
                    transition: "width 0.6s cubic-bezier(0.2,0.9,0.3,1)",
                  }}
                />
              </div>
              <span className="w-16 shrink-0 text-end text-xs text-muted">
                {t("quests.days", { n: p.target })}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          disabled={busy || title.trim().length < 3}
          onClick={submit}
          className="flex-1 py-3"
        >
          {busy ? t("quests.accepting") : `${t("quests.accept")} 🕯️`}
        </Button>
        <Button tone="ghost" onClick={onDone}>
          {t("quests.cancel")}
        </Button>
      </div>
    </Panel>
  );
}

function QuestsInner() {
  const params = useSearchParams();
  const { quests } = useGame();
  const { t, tl } = useLang();
  const [creating, setCreating] = useState(params.get("new") === "1");

  const active = quests.filter((q) => !q.completedAt && !q.archived);
  const finished = quests.filter((q) => q.completedAt);
  const abandoned = quests.filter((q) => q.archived && !q.completedAt);

  return (
    <div className="flex flex-col gap-8">
      <SectionTitle
        eyebrow={t("quests.eyebrow")}
        title={t("quests.title")}
        action={
          !creating && (
            <Button
              tone="gold"
              className="!px-4 !py-2 !text-sm"
              onClick={() => setCreating(true)}
            >
              {t("quests.new")}
            </Button>
          )
        }
      />

      {creating && <NewQuestForm onDone={() => setCreating(false)} />}

      {!creating && active.length === 0 && finished.length === 0 && (
        <Empty
          icon="🕯️"
          title={t("quests.emptyTitle")}
          body={t("quests.emptyBody")}
          action={
            <Button className="mt-2" onClick={() => setCreating(true)}>
              {t("quests.emptyCta")}
            </Button>
          }
        />
      )}

      {active.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2">
          {active.map((q, idx) => {
            const p = questProgress(q);
            const cur = p.currentStage;
            return (
              <Reveal key={q.id} delay={idx * 80}>
                <Link href={`/quests/${q.id}`}>
                <Panel className="h-full" glow={cur.color}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="display flex min-w-0 items-center gap-2 text-base font-bold">
                      <Ring pct={p.pct} size={34} stroke={3} color={cur.color}>
                        <span className="text-xs" aria-hidden>
                          {CATEGORIES[q.category].icon}
                        </span>
                      </Ring>
                      <span className="truncate">{q.title}</span>
                    </h3>
                    <span
                      className="shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ background: `${cur.color}1f`, color: cur.color }}
                    >
                      {tl(cur.name)}
                    </span>
                  </div>
                  {q.why && <p className="mt-1.5 text-sm text-muted italic">“{q.why}”</p>}
                  <div className="mt-4 flex gap-1">
                    {p.stages.map((s) => (
                      <div
                        key={s.stage.id}
                        className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/50"
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(s.done / s.target) * 100}%`,
                            background: s.stage.color,
                            transition: "width 0.9s cubic-bezier(0.2,0.9,0.3,1)",
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    {t("quests.cardMeta", {
                      pct: Math.round(p.pct),
                      done: q.deedsDone,
                      total: q.durationDays,
                      lessons: q.stumbles,
                    })}
                  </p>
                </Panel>
                </Link>
              </Reveal>
            );
          })}
        </section>
      )}

      {finished.length > 0 && (
        <section>
          <SectionTitle
            eyebrow={t("quests.completed")}
            title={t("quests.legendsWritten")}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {finished.map((q) => (
              <Link key={q.id} href={`/quests/${q.id}`}>
                <Panel glow="#f5c451" className="!p-4">
                  <p className="display text-sm font-bold">👑 {q.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {t("quests.doneMeta", {
                      days: q.durationDays,
                      lessons: q.stumbles,
                    })}
                  </p>
                </Panel>
              </Link>
            ))}
          </div>
        </section>
      )}

      {abandoned.length > 0 && (
        <section>
          <SectionTitle
            eyebrow={t("quests.setAside")}
            title={t("quests.roadsNotTaken")}
          />
          <div className="flex flex-wrap gap-2">
            {abandoned.map((q) => (
              <span
                key={q.id}
                className="rounded-lg border border-edge bg-black/25 px-3 py-1.5 text-xs text-muted"
              >
                {q.title}
              </span>
            ))}
          </div>
        </section>
      )}

      <Panel interactive={false} className="!p-4">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          {t("quests.shapeOf")}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-5">
          {STAGES.map((s) => (
            <div key={s.id}>
              <p className="display text-xs font-bold" style={{ color: s.color }}>
                {s.icon} {tl(s.name)}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                {tl(s.subtitle)}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function QuestsFallback() {
  const { t } = useLang();
  return <p className="text-sm text-muted">{t("quests.loading")}</p>;
}

export default function QuestsPage() {
  return (
    <Suspense fallback={<QuestsFallback />}>
      <QuestsInner />
    </Suspense>
  );
}
