"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useLang } from "@/components/language-provider";
import { Button, Field, Panel, SectionTitle, inputClass, inputErrorClass } from "@/components/ui";
import { HERO_ACCENT, isValidCode, levelProgress, normalizeCode } from "@/lib/journey";
import type { DictKey } from "@/lib/i18n";

const CROWNS: {
  key: "xp" | "streak" | "wisdom";
  icon: string;
  label: DictKey;
  note: DictKey;
}[] = [
  { key: "xp", icon: "👑", label: "fel.crownXp", note: "fel.crownXpNote" },
  { key: "streak", icon: "🔥", label: "fel.crownStreak", note: "fel.crownStreakNote" },
  { key: "wisdom", icon: "📖", label: "fel.crownWisdom", note: "fel.crownWisdomNote" },
];

function FellowshipInner() {
  const {
    hero,
    fellowship,
    foundFellowship,
    joinFellowship,
    leaveFellowship,
    refreshFellowship,
    backendKind,
  } = useGame();
  const { t, tl } = useLang();

  const params = useSearchParams();
  const invited = normalizeCode(params.get("join") ?? "");
  const [tab, setTab] = useState<"join" | "found">("join");
  const [code, setCode] = useState(invited);
  const [name, setName] = useState("");
  const [motto, setMotto] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    refreshFellowship();
  }, [refreshFellowship]);

  if (!hero) return null;

  async function handleJoin() {
    if (!isValidCode(code)) {
      setError(t("fel.codeInvalid"));
      return;
    }
    setBusy(true);
    setError("");
    const ok = await joinFellowship(code);
    if (!ok) setError(t("fel.codeError"));
    setBusy(false);
  }

  async function handleFound() {
    setBusy(true);
    await foundFellowship(name, motto);
    setBusy(false);
  }

  if (!fellowship) {
    return (
      <div className="flex flex-col gap-6">
        <SectionTitle eyebrow={t("fel.eyebrow")} title={t("fel.title")} />
        <Panel interactive={false}>
          <p className="text-sm leading-relaxed text-muted">{t("fel.body")}</p>
          {backendKind === "local" && (
            <p className="mt-3 rounded-lg border border-gold/30 bg-gold/[0.07] px-3 py-2 text-xs text-gold/90">
              {t("fel.localNote")}
            </p>
          )}
        </Panel>

        <div className="flex gap-2">
          {(["join", "found"] as const).map((tb) => (
            <button
              key={tb}
              onClick={() => setTab(tb)}
              className={`cursor-pointer rounded-xl border px-4 py-2 text-sm transition ${
                tab === tb
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-edge bg-black/25 text-muted hover:border-gold/40"
              }`}
            >
              {tb === "join" ? t("fel.tabJoin") : t("fel.tabFound")}
            </button>
          ))}
        </div>

        {tab === "join" ? (
          <Panel interactive={false} className="flex flex-col gap-4">
            {invited && (
              <p className="rounded-lg border border-gold/30 bg-gold/[0.07] px-3 py-2 text-xs text-gold/90">
                {t("fel.joinPrefilled")}
              </p>
            )}
            <Field
              label={t("fel.codeLabel")}
              hint={t("fel.codeHint")}
              error={error || null}
              ok={isValidCode(code)}
            >
              <input
                className={`${error ? inputErrorClass : inputClass} latin font-mono text-lg tracking-[0.3em] uppercase`}
                dir="ltr"
                value={code}
                maxLength={6}
                aria-invalid={Boolean(error)}
                placeholder="XXXXXX"
                onChange={(e) => {
                  setCode(normalizeCode(e.target.value));
                  if (error) setError("");
                }}
              />
            </Field>
            <Button disabled={busy} onClick={handleJoin}>
              {t("fel.join")}
            </Button>
          </Panel>
        ) : (
          <Panel interactive={false} className="flex flex-col gap-4">
            <Field label={t("fel.nameLabel")}>
              <input
                className={inputClass}
                value={name}
                maxLength={32}
                placeholder={t("fel.namePlaceholder")}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label={t("fel.mottoLabel")} hint={t("fel.mottoHint")}>
              <input
                className={inputClass}
                value={motto}
                maxLength={60}
                placeholder={t("fel.mottoPlaceholder")}
                onChange={(e) => setMotto(e.target.value)}
              />
            </Field>
            <Button disabled={busy || name.trim().length < 3} onClick={handleFound}>
              {t("fel.found")}
            </Button>
          </Panel>
        )}
      </div>
    );
  }

  const members = Object.values(fellowship.members).sort((a, b) => b.xp - a.xp);
  const crownHolders = {
    xp: members[0]?.id,
    streak: [...members].sort((a, b) => b.streak - a.streak)[0]?.id,
    wisdom: [...members].sort((a, b) => b.wisdom - a.wisdom)[0]?.id,
  };
  const totalXp = members.reduce((n, m) => n + m.xp, 0);
  const totalDeeds = members.reduce((n, m) => n + m.deeds, 0);

  return (
    <div className="flex flex-col gap-8">
      <section>
        <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
          {t("nav.fellowship")}
        </p>
        <h1 className="display mt-1 text-2xl font-black sm:text-3xl">
          {fellowship.name}
        </h1>
        {fellowship.motto && (
          <p className="mt-1.5 text-sm text-muted italic">“{fellowship.motto}”</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(fellowship.code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            dir="ltr"
            className="latin press sweep cursor-pointer rounded-xl border border-gold/50 bg-gold/10 px-4 py-2 font-mono text-lg tracking-[0.3em] text-gold transition-all duration-200 hover:scale-105 hover:bg-gold/20 hover:shadow-[0_0_26px_-8px_var(--color-gold)]"
          >
            {fellowship.code}
          </button>
          <Button
            tone="ghost"
            className="!py-2 !text-xs"
            onClick={async () => {
              const url = `${window.location.origin}/fellowship?join=${fellowship.code}`;
              const text = t("fel.inviteText", { code: fellowship.code });
              if (navigator.share) {
                try {
                  await navigator.share({ title: t("app.name"), text, url });
                  return;
                } catch {
                  // dismissed — fall through to copying
                }
              }
              await navigator.clipboard?.writeText(`${text}\n${url}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            🔗 {t("fel.invite")}
          </Button>
          <span className="text-xs text-muted">
            {copied ? t("fel.copied") : t("fel.copyHint")}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        {CROWNS.map((c) => {
          const holder = members.find((m) => m.id === crownHolders[c.key]);
          return (
            <Panel key={c.key} className="!p-4 text-center">
              <span
                className="inline-block text-2xl transition-transform duration-300 hover:scale-125"
                style={{ animation: "float 6s ease-in-out infinite" }}
                aria-hidden
              >
                {c.icon}
              </span>
              <p className="display mt-1 text-xs font-bold text-gold">{t(c.label)}</p>
              <p className="mt-1 truncate text-sm text-parchment">
                {holder ? `${holder.avatar} ${holder.name}` : "—"}
              </p>
              <p className="mt-0.5 text-[10px] text-muted">{t(c.note)}</p>
            </Panel>
          );
        })}
      </div>

      <section>
        <SectionTitle
          eyebrow={t("fel.summary", {
            n: members.length,
            xp: totalXp,
            deeds: totalDeeds,
          })}
          title={t("fel.standings")}
        />
        <Panel interactive={false} className="!p-0">
          <ul className="divide-y divide-edge/60">
            {members.map((m, i) => {
              const prog = levelProgress(m.xp);
              const you = m.id === hero.id;
              return (
                <li
                  key={m.id}
                  className={`flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.04] ${
                    you ? "bg-gold/[0.07]" : ""
                  }`}
                  style={{ animation: `rise 0.45s var(--ease-out-soft) ${Math.min(i, 10) * 70}ms both` }}
                >
                  <span
                    className="display w-6 text-center text-sm font-bold"
                    style={{ color: i === 0 ? "var(--color-gold)" : "var(--color-muted)" }}
                  >
                    {i === 0 ? "👑" : i + 1}
                  </span>
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-xl border text-xl"
                    style={{
                      borderColor: `${HERO_ACCENT}55`,
                      background: `${HERO_ACCENT}15`,
                    }}
                    aria-hidden
                  >
                    {m.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {m.name}
                      {you && <span className="text-gold">{t("dash.you")}</span>}
                      {m.npc && (
                        <span className="ms-1 text-[10px] text-muted">
                          {t("fel.rival")}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      {t("shell.level", { n: prog.level, title: tl(prog.title) })}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="text-sm font-bold text-gold">
                      {t("shell.xpTotal", { n: m.xp })}
                    </p>
                    <p className="text-[11px] text-muted">
                      🔥{m.streak} · 📖{m.wisdom} · ⚔️{m.deeds}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </section>

      <section>
        <Button tone="ghost" className="!text-xs" onClick={() => leaveFellowship()}>
          {t("fel.leave")}
        </Button>
      </section>
    </div>
  );
}

export default function FellowshipPage() {
  return (
    <Suspense fallback={null}>
      <FellowshipInner />
    </Suspense>
  );
}
