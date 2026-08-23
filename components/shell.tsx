"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useGame } from "./game-provider";
import { LanguageToggle, useLang } from "./language-provider";
import { AccountMenu } from "./account-menu";
import { useSocial } from "./social-provider";
import { levelProgress } from "@/lib/journey";
import { Bar } from "./ui";
import { CountUp } from "./motion";
import type { DictKey } from "@/lib/i18n";

const NAV: { href: string; key: DictKey; icon: string; badge?: "requests" | "unread" }[] = [
  { href: "/dashboard", key: "nav.today", icon: "🕯️" },
  { href: "/quests", key: "nav.quests", icon: "🗺️" },
  { href: "/friends", key: "nav.friends", icon: "🤝", badge: "requests" },
  { href: "/lobby", key: "nav.lobby", icon: "💬" },
  { href: "/messages", key: "nav.messages", icon: "✉️", badge: "unread" },
  { href: "/hall", key: "nav.hall", icon: "🏆" },
];

/** The flame grows and burns hotter the longer the streak runs. */
function StreakFlame({ streak }: { streak: number }) {
  const heat = Math.min(1, streak / 21);
  return (
    <span
      className="inline-block transition-transform duration-500"
      style={{
        transform: `scale(${1 + heat * 0.35})`,
        filter: `drop-shadow(0 0 ${2 + heat * 9}px rgba(255,122,69,${0.35 + heat * 0.6}))`,
        animation: streak >= 3 ? "glow 2.4s ease-in-out infinite" : undefined,
      }}
      aria-hidden
    >
      🔥
    </span>
  );
}

/** A count that only exists when there is something to count. */
function Badge({ n, floating = false }: { n: number; floating?: boolean }) {
  if (n <= 0) return null;
  return (
    <span
      className={`grid min-w-[17px] place-items-center rounded-full bg-ember px-1 text-[10px] font-bold text-[#2c0d02] ${
        floating ? "absolute -top-0.5 end-1/4 h-[17px]" : "ms-1.5 inline-grid h-[17px]"
      }`}
      aria-label={String(n)}
    >
      {n > 9 ? "9+" : n}
    </span>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { ready, hero, online } = useGame();
  const { pendingCount, unreadCount } = useSocial();
  const { t } = useLang();
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);

  // The tab title is the one signal that reaches someone working in another
  // window, so it carries the same count as the badges.
  useEffect(() => {
    const total = pendingCount + unreadCount;
    const base = document.title.replace(/^\(\d+\+?\)\s*/, "");
    document.title = total > 0 ? `(${total > 9 ? "9+" : total}) ${base}` : base;
  }, [pendingCount, unreadCount]);

  // The header condenses once you start scrolling, giving the content room.
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auth is handled by <AuthGate>. A signed-in account without a hero is
  // mid-forge — the provider is creating one, so wait rather than redirect.
  if (!ready || !hero) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="animate-float text-5xl">🕯️</span>
          <p className="display animate-glow text-sm tracking-widest text-muted">
            {t("app.loading")}
          </p>
          <span className="h-0.5 w-32 overflow-hidden rounded-full bg-edge">
            <span className="bar-shimmer relative block h-full w-full bg-gold/40" />
          </span>
        </div>
      </div>
    );
  }

  const prog = levelProgress(hero.xp);

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-28 sm:pb-10">
      <header
        className={`sticky top-0 z-30 -mx-4 mb-6 border-b border-edge/60 bg-ink/85 px-4 backdrop-blur-xl transition-all duration-300 ${
          compact ? "py-1.5 shadow-[0_10px_30px_-20px_#000]" : "py-3"
        }`}
      >
        <div className="flex items-center gap-3">
          <AccountMenu compact={compact} />

          <div className="ms-auto hidden min-w-[190px] flex-col gap-1 sm:flex">
            <div className="flex justify-between text-[10px] uppercase tracking-widest text-muted">
              <span>
                <CountUp value={hero.xp} /> {t("shell.xpUnit")}
              </span>
              <span>
                {prog.isMax
                  ? t("shell.max")
                  : t("shell.toNext", { n: prog.needed, lvl: prog.level + 1 })}
              </span>
            </div>
            <Bar pct={prog.pct} height={7} />
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span
              className="flex items-center gap-1 rounded-lg border border-edge bg-black/30 px-2.5 py-1.5 transition-colors hover:border-ember/50"
              title={t("shell.streakTip")}
            >
              <StreakFlame streak={hero.streak} />
              <span className="font-semibold text-ember">
                <CountUp value={hero.streak} />
              </span>
            </span>
            <span
              className="rounded-lg border border-edge bg-black/30 px-2.5 py-1.5 transition-colors hover:border-sage/50 max-[400px]:hidden"
              title={t("shell.wisdomTip")}
            >
              📖{" "}
              <span className="font-semibold text-sage">
                <CountUp value={hero.wisdom} />
              </span>
            </span>
            <LanguageToggle />
          </div>
        </div>

        <div className="mt-2.5 sm:hidden">
          <Bar pct={prog.pct} height={6} />
          {!online && (
            <p className="mt-1.5 text-[10px] text-ember">{t("acct.offline")}</p>
          )}
        </div>

        <nav className="mt-3 hidden gap-1 sm:flex">
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`group relative rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-gold/15 text-gold ring-1 ring-gold/40"
                    : "text-muted hover:-translate-y-0.5 hover:bg-white/5 hover:text-parchment"
                }`}
              >
                <span
                  className="me-1.5 inline-block transition-transform duration-300 group-hover:scale-125"
                  aria-hidden
                >
                  {n.icon}
                </span>
                {t(n.key)}
                <Badge
                  n={n.badge === "requests" ? pendingCount : n.badge === "unread" ? unreadCount : 0}
                />
                <span
                  className="absolute inset-x-3 -bottom-px h-px origin-center bg-gold transition-transform duration-300"
                  style={{ transform: `scaleX(${active ? 1 : 0})` }}
                />
              </Link>
            );
          })}
          {!online && (
            <span className="ms-auto self-center text-[10px] uppercase tracking-widest text-ember/80">
              {t("acct.offline")}
            </span>
          )}
        </nav>
      </header>

      <main>{children}</main>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-edge/60 bg-ink/95 backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex max-w-md">
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors duration-200 ${
                  active ? "text-gold" : "text-muted"
                }`}
              >
                <span
                  className="text-lg transition-transform duration-300"
                  style={{ transform: active ? "scale(1.25) translateY(-1px)" : "none" }}
                  aria-hidden
                >
                  {n.icon}
                </span>
                <Badge
                  floating
                  n={n.badge === "requests" ? pendingCount : n.badge === "unread" ? unreadCount : 0}
                />
                {t(n.key)}
                <span
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-gold transition-all duration-300"
                  style={{ opacity: active ? 1 : 0, transform: active ? "none" : "scaleX(0.2)" }}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
