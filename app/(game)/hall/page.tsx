"use client";

import { useMemo, useState } from "react";
import { useGame } from "@/components/game-provider";
import { useLang } from "@/components/language-provider";
import { Button, Empty, LinkButton, Panel, SectionTitle, Stat } from "@/components/ui";
import { Reveal, Ring, haptic } from "@/components/motion";
import {
  BADGES,
  HERO_ACCENT,
  TIER_COLORS,
  TITLES,
  levelProgress,
  stageDef,
  xpForLevel,
} from "@/lib/journey";
import type { DictKey } from "@/lib/i18n";

const TIER_KEY: Record<string, DictKey> = {
  bronze: "tier.bronze",
  silver: "tier.silver",
  gold: "tier.gold",
  mythic: "tier.mythic",
};

export default function HallPage() {
  const {
    hero, deeds, quests, resetEverything, backendKind, account, online,
    signOut, sendVerification, deleteAccount,
  } = useGame();
  const { t, tl } = useLang();
  const [confirming, setConfirming] = useState(false);
  const [tier, setTier] = useState<"all" | "earned" | keyof typeof TIER_KEY>("all");
  const [nudged, setNudged] = useState<string | null>(null);
  const [verifySent, setVerifySent] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const lessons = useMemo(
    () => deeds.filter((d) => d.outcome === "wisdom").sort((a, b) => b.at - a.at),
    [deeds]
  );

  if (!hero) return null;
  const prog = levelProgress(hero.xp);
  const earned = new Set(hero.badges);

  return (
    <div className="flex flex-col gap-8">
      <section className="panel flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:text-start">
        <Ring pct={prog.pct} size={90} stroke={5} color={HERO_ACCENT}>
          <span
            className="grid size-[68px] place-items-center rounded-2xl border text-4xl"
            style={{ borderColor: `${HERO_ACCENT}66`, background: `${HERO_ACCENT}18` }}
          >
            {hero.avatar}
          </span>
        </Ring>
        <div className="min-w-0 flex-1">
          <h1 className="display text-2xl font-black">{hero.name}</h1>
          <p className="gold-text display text-sm font-bold">{tl(prog.title)}</p>
          <p className="mt-2 text-xs text-muted">
            {t("hall.xpTotal", { n: hero.xp })}{" "}
            {!prog.isMax &&
              t("hall.xpToNext", { n: prog.needed, lvl: prog.level + 1 })}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          icon="🏆"
          value={`${earned.size}/${BADGES.length}`}
          label={t("hall.statBadges")}
        />
        <Stat
          icon="🔥"
          value={hero.bestStreak}
          label={t("hall.statBest")}
          color="var(--color-ember)"
        />
        <Stat
          icon="🛡️"
          value={hero.resilience}
          label={t("hall.statComebacks")}
          color="var(--color-arcane)"
        />
        <Stat
          icon="👑"
          value={quests.filter((q) => q.completedAt).length}
          label={t("hall.statLegends")}
        />
      </div>

      <section>
        <SectionTitle eyebrow={t("hall.badgesEyebrow")} title={t("hall.badges")} />

        <div className="mb-4 flex flex-wrap gap-2">
          {(["all", "earned", "bronze", "silver", "gold", "mythic"] as const).map((f) => {
            const on = tier === f;
            const color =
              f === "all" || f === "earned"
                ? "var(--color-gold)"
                : TIER_COLORS[f as keyof typeof TIER_COLORS];
            return (
              <button
                key={f}
                onClick={() => {
                  setTier(f);
                  haptic(8);
                }}
                aria-pressed={on}
                className="press cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-200"
                style={{
                  borderColor: on ? color : "var(--color-edge)",
                  background: on ? `${color}22` : "rgba(0,0,0,0.25)",
                  color: on ? color : "var(--color-muted)",
                }}
              >
                {f === "all"
                  ? t("hall.filterAll")
                  : f === "earned"
                    ? t("hall.filterEarned")
                    : t(TIER_KEY[f])}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {BADGES.filter((b) =>
            tier === "all"
              ? true
              : tier === "earned"
                ? earned.has(b.id)
                : b.tier === tier
          ).map((b, i) => {
            const has = earned.has(b.id);
            const color = TIER_COLORS[b.tier];
            return (
              <Reveal key={b.id} delay={i * 55}>
                <button
                  onClick={() => {
                    if (has) return;
                    setNudged(b.id);
                    haptic(20);
                    setTimeout(() => setNudged(null), 500);
                  }}
                  className="block w-full cursor-pointer text-start"
                  style={
                    nudged === b.id ? { animation: "wiggle 0.45s ease-in-out" } : undefined
                  }
                >
                  <Panel
                    className={`h-full !p-4 text-center transition-all duration-300 ${
                      has ? "" : "opacity-45 grayscale hover:opacity-70 hover:grayscale-0"
                    }`}
                    glow={has ? color : undefined}
                  >
                    <span
                      className="block text-3xl transition-transform duration-300 hover:scale-125"
                      aria-hidden
                    >
                      {has ? b.icon : "🔒"}
                    </span>
                    <p className="display mt-2 text-xs font-bold" style={{ color }}>
                      {tl(b.name)}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-muted">{tl(b.desc)}</p>
                    <p
                      className="mt-2 text-[9px] uppercase tracking-[0.2em]"
                      style={{ color }}
                    >
                      {has ? t(TIER_KEY[b.tier]) : t("hall.locked")}
                    </p>
                  </Panel>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle
          eyebrow={t("hall.scrollsEyebrow")}
          title={t("hall.scrolls", { n: hero.wisdom })}
        />
        {lessons.length === 0 ? (
          <Empty
            icon="📖"
            title={t("hall.scrollsEmptyTitle")}
            body={t("hall.scrollsEmptyBody")}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {lessons.map((l, i) => {
              const def = stageDef(l.stage);
              const quest = quests.find((q) => q.id === l.questId);
              return (
                <Reveal key={l.id} delay={Math.min(i, 8) * 60}>
                  <Panel className="!p-4">
                  <p className="text-sm leading-relaxed text-parchment italic">
                    “{l.lesson}”
                  </p>
                  <p className="mt-2 text-[11px] text-muted">
                    {l.day} · {quest?.title ?? t("hall.forgottenRoad")} ·{" "}
                    <span style={{ color: def.color }}>{tl(def.name)}</span>
                    </p>
                  </Panel>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <SectionTitle eyebrow={t("hall.ladder")} title={t("hall.titles")} />
        <Panel interactive={false} className="!p-0">
          <ul className="divide-y divide-edge/60">
            {TITLES.map((title, i) => {
              const lvl = i + 1;
              const reached = prog.level >= lvl;
              return (
                <li
                  key={title.en}
                  className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-white/[0.04] ${
                    reached ? "" : "opacity-45"
                  } ${prog.level === lvl ? "bg-gold/[0.07] ring-1 ring-inset ring-gold/25" : ""}`}
                >
                  <span className="display w-10 text-xs text-muted">
                    {t("hall.levelShort", { n: lvl })}
                  </span>
                  <span
                    className={`flex-1 truncate ${reached ? "text-parchment" : "text-muted"}`}
                  >
                    {reached ? "✦" : "·"} {tl(title)}
                  </span>
                  <span className="text-[11px] text-muted">
                    {t("hall.xpShort", { n: xpForLevel(lvl) })}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </section>

      <section>
        <SectionTitle eyebrow={t("acct.title")} title={
          account && !account.isAnonymous
            ? t("acct.signedInAs", { who: account.displayName ?? account.email ?? "—" })
            : t("acct.anonymous")
        } />
        <Panel interactive={false} className="!p-4">
          <p className="flex items-center gap-2 text-xs text-muted">
            <span
              className="inline-block size-2 rounded-full"
              style={{
                background: !online
                  ? "var(--color-ember)"
                  : backendKind === "firebase"
                    ? "var(--color-sage)"
                    : "var(--color-muted)",
              }}
              aria-hidden
            />
            {!online
              ? t("acct.offline")
              : backendKind === "firebase"
                ? t("acct.syncing")
                : t("hall.saveLocal")}
          </p>

          {backendKind === "firebase" && account?.isAnonymous && (
            <>
              <p className="mt-3 text-sm text-muted">{t("acct.anonymousBody")}</p>
              <LinkButton href="/auth?mode=up" className="mt-3">
                {t("auth.tabUp")}
              </LinkButton>
            </>
          )}

          {backendKind === "firebase" && account && !account.isAnonymous && (
            <>
              {account.email && !account.emailVerified && (
                <div className="mt-3 rounded-lg border border-gold/30 bg-gold/[0.07] p-3">
                  <p className="display text-xs font-bold text-gold">
                    {t("auth.verifyTitle")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t("auth.verifyBody", { email: account.email })}
                  </p>
                  <Button
                    tone="ghost"
                    className="mt-2 !py-1.5 !text-xs"
                    disabled={verifySent}
                    onClick={async () => {
                      await sendVerification();
                      setVerifySent(true);
                    }}
                  >
                    {verifySent ? t("auth.verifySent") : t("auth.verifyResend")}
                  </Button>
                </div>
              )}
              {account.emailVerified && (
                <p className="mt-2 text-xs text-sage">✓ {t("auth.verified")}</p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <Button tone="ghost" className="!text-xs" onClick={() => signOut()}>
                  {t("acct.signOut")}
                </Button>
                {!deleting ? (
                  <Button
                    tone="ghost"
                    className="!text-xs !text-ember"
                    onClick={() => setDeleting(true)}
                  >
                    {t("auth.deleteTitle")}
                  </Button>
                ) : null}
              </div>

              {deleting && (
                <div className="mt-3 rounded-lg border border-ember/40 bg-ember/[0.07] p-3">
                  <p className="text-xs text-ember">{t("auth.deleteBody")}</p>
                  <p className="mt-1 text-[11px] text-muted">{t("auth.errReauth")}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      tone="ember"
                      className="!text-xs"
                      onClick={() => deleteAccount()}
                    >
                      {t("auth.deleteConfirm")}
                    </Button>
                    <Button
                      tone="ghost"
                      className="!text-xs"
                      onClick={() => setDeleting(false)}
                    >
                      {t("auth.deleteCancel")}
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Panel>
      </section>

      <section className="pt-2">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          {t("hall.saveData", {
            where:
              backendKind === "firebase"
                ? t("hall.saveFirebase")
                : t("hall.saveLocal"),
          })}
        </p>
        {confirming ? (
          <div className="mt-2 flex flex-wrap gap-2">
            <Button tone="ember" className="!text-xs" onClick={() => resetEverything()}>
              {t("hall.resetYes")}
            </Button>
            <Button tone="ghost" className="!text-xs" onClick={() => setConfirming(false)}>
              {t("hall.resetNo")}
            </Button>
          </div>
        ) : (
          <Button tone="ghost" className="mt-2 !text-xs" onClick={() => setConfirming(true)}>
            {t("hall.reset")}
          </Button>
        )}
      </section>
    </div>
  );
}
