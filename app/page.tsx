"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { useGame } from "@/components/game-provider";
import { LanguageToggle, useLang } from "@/components/language-provider";
import { Arrow, LinkButton, Panel } from "@/components/ui";
import { Reveal, usePrefersReducedMotion } from "@/components/motion";
import { STAGES } from "@/lib/journey";
import type { DictKey } from "@/lib/i18n";

const FEATURES: { icon: string; title: DictKey; body: DictKey; color: string }[] = [
  { icon: "⚡", title: "landing.f1.title", body: "landing.f1.body", color: "#f5c451" },
  { icon: "📖", title: "landing.f2.title", body: "landing.f2.body", color: "#5fd6a5" },
  { icon: "🐉", title: "landing.f3.title", body: "landing.f3.body", color: "#ff7a45" },
  { icon: "🤝", title: "landing.f4.title", body: "landing.f4.body", color: "#a06bff" },
];

/**
 * The five stages as a walkable strip: it advances on its own until you touch
 * it, then follows you. It is the product demo, not a diagram.
 */
function StageWalk() {
  const { tl } = useLang();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || reduced) return;
    const id = setInterval(() => setActive((i) => (i + 1) % STAGES.length), 3600);
    return () => clearInterval(id);
  }, [held, reduced]);

  const stage = STAGES[active];

  return (
    <div onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
      <div className="flex gap-1.5 sm:gap-2">
        {STAGES.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.id}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-pressed={on}
              className="group relative min-w-0 cursor-pointer rounded-xl border px-2 py-3 transition-all duration-500 sm:px-3 sm:py-4"
              style={{
                flex: on ? "3 1 0%" : "1 1 0%",
                borderColor: on ? `${s.color}88` : "var(--color-edge)",
                background: on
                  ? `linear-gradient(160deg, ${s.color}22, transparent)`
                  : "rgba(0,0,0,0.25)",
                boxShadow: on ? `0 18px 44px -28px ${s.color}` : "none",
              }}
            >
              <span
                className="block text-xl transition-transform duration-500 sm:text-2xl"
                style={{ transform: on ? "scale(1.2)" : "scale(1)" }}
                aria-hidden
              >
                {s.icon}
              </span>
              <span
                className="display mt-1.5 block truncate text-[10px] font-bold transition-colors sm:text-xs"
                style={{ color: on ? s.color : "var(--color-muted)" }}
              >
                {tl(s.name)}
              </span>
              {/* progress of the auto-walk */}
              <span
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left rounded-full transition-transform duration-500"
                style={{ background: s.color, transform: `scaleX(${on ? 1 : 0})` }}
              />
            </button>
          );
        })}
      </div>

      <Panel
        interactive={false}
        glow={stage.color}
        className="mt-3 min-h-[9.5rem] sm:min-h-[8rem]"
      >
        <p
          key={stage.id}
          className="animate-rise text-[11px] uppercase tracking-[0.2em]"
          style={{ color: stage.color }}
        >
          {tl(stage.subtitle)}
        </p>
        <p key={stage.id + "n"} className="animate-rise mt-2 text-base leading-relaxed text-parchment sm:text-lg">
          {tl(stage.narration)}
        </p>
      </Panel>
    </div>
  );
}

const FOOTER_LINES: DictKey[] = ["foot.0", "foot.1", "foot.2", "foot.3", "foot.4"];

/**
 * Rotates daily rather than per render — a line that changes while you read it
 * is a bug, and one that never changes stops being funny.
 */
function Footer() {
  const { t } = useLang();
  const [line, setLine] = useState<DictKey | null>(null);

  // Chosen after mount, so the server and the client cannot disagree.
  useEffect(() => {
    setLine(FOOTER_LINES[new Date().getDate() % FOOTER_LINES.length]);
  }, []);

  return (
    <footer className="mt-16 pb-10 text-center">
      <p className="text-sm text-muted">{line ? t(line) : "\u00A0"}</p>
    </footer>
  );
}

export default function Landing() {
  const { hero, ready } = useGame();
  const { t } = useLang();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
      <header className="flex items-center justify-between gap-3">
        <span className="display flex items-center gap-2 text-lg font-bold">
          <Logo size={30} />
          <span className="gold-text">{t("app.name")}</span>
        </span>
        <div className="flex items-center gap-3">
          {ready && !hero && (
            <Link
              href="/auth"
              className="text-sm text-muted transition-colors hover:text-gold"
            >
              {t("auth.tabIn")}
            </Link>
          )}
          {ready && hero && (
            <Link
              href="/dashboard"
              className="group text-sm text-muted transition-colors hover:text-gold"
            >
              {t("landing.continueAs", { name: hero.name })} <Arrow />
            </Link>
          )}
          <LanguageToggle />
        </div>
      </header>

      <section className="animate-rise mt-14 text-center sm:mt-24">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">
          {t("landing.eyebrow")}
        </p>
        <h1 className="display mx-auto mt-4 max-w-3xl text-4xl leading-[1.15] font-black sm:text-6xl">
          {t("landing.h1a")}
          <br />
          <span className="gold-text">{t("landing.h1b")}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base text-muted sm:text-lg">
          {t("landing.sub")}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {hero ? (
            <>
              <LinkButton
                href="/dashboard"
                className="px-6 py-3 text-base hover:scale-[1.03]"
              >
                {t("landing.ctaReturn")} ⚔️
              </LinkButton>
              <LinkButton href="/friends" tone="ghost" className="px-6 py-3 text-base">
                {t("nav.friends")}
              </LinkButton>
            </>
          ) : (
            <LinkButton href="/auth" className="px-6 py-3 text-base hover:scale-[1.03]">
              {t("auth.tabIn")} ⚔️
            </LinkButton>
          )}
        </div>
        <p className="mt-4 text-xs text-muted">{t("landing.note")}</p>
      </section>

      <Reveal className="mt-20 sm:mt-28">
        <h2 className="display text-center text-2xl font-bold sm:text-3xl">
          {t("landing.stagesTitle")}
        </h2>
        <p className="mt-2 text-center text-sm text-muted">{t("landing.stagesSub")}</p>
        <div className="mt-8">
          <StageWalk />
        </div>
      </Reveal>

      <section className="mt-20 grid gap-4 sm:mt-28 sm:grid-cols-2">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 90}>
            <Panel glow={f.color} className="flex h-full gap-4">
              <span
                className="grid size-12 shrink-0 place-items-center rounded-xl text-2xl transition-transform duration-300 hover:scale-110"
                style={{ background: `${f.color}1f`, border: `1px solid ${f.color}44` }}
                aria-hidden
              >
                {f.icon}
              </span>
              <div>
                <h3 className="display text-base font-bold" style={{ color: f.color }}>
                  {t(f.title)}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{t(f.body)}</p>
              </div>
            </Panel>
          </Reveal>
        ))}
      </section>

      <Reveal className="mt-20 text-center sm:mt-28">
        <Panel className="!py-12">
          <span className="animate-float inline-block text-5xl" aria-hidden>
            👑
          </span>
          <h2 className="display mt-4 text-2xl font-bold sm:text-3xl">
            {t("landing.closeTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
            {t("landing.closeBody")}
          </p>
          <LinkButton
            href={hero ? "/dashboard" : "/auth"}
            className="mt-7 px-7 py-3 text-base hover:scale-[1.03]"
          >
            {hero ? t("landing.ctaReturn") : t("auth.tabIn")} ✦
          </LinkButton>
        </Panel>
      </Reveal>

      <Footer />
    </div>
  );
}
