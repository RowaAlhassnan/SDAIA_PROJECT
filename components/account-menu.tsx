"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { Button } from "./ui";
import { haptic } from "./motion";
import { HERO_ACCENT, levelProgress } from "@/lib/journey";

/**
 * The header's account control: who you are, a way into account settings, and
 * the way out. Signing out asks once, because on a local development session
 * this device holds the only copy of the chronicle.
 */
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { account, hero, signOut, backendKind } = useGame();
  const { t, tl } = useLang();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Closing the menu should not leave a primed confirmation behind it.
  useEffect(() => {
    if (!open) setConfirming(false);
  }, [open]);

  if (!account) return null;

  const label = account.displayName || account.email || hero?.name || "—";
  const isLocal = backendKind === "local";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          setOpen((o) => !o);
          haptic(8);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("acct.openMenu")}
        className="group flex cursor-pointer items-center gap-3 text-start"
      >
        <span
          className="grid shrink-0 place-items-center rounded-xl border transition-all duration-300 group-hover:scale-105"
          style={{
            borderColor: `${HERO_ACCENT}66`,
            background: `${HERO_ACCENT}18`,
            width: compact ? 34 : 44,
            height: compact ? 34 : 44,
            fontSize: compact ? 18 : 24,
            boxShadow: `0 0 22px -10px ${HERO_ACCENT}`,
          }}
        >
          {hero?.avatar ?? "🦊"}
        </span>
        <span className="min-w-0">
          <span className="display block truncate text-sm font-bold text-parchment transition-colors group-hover:text-gold">
            {hero?.name ?? label}
          </span>
          {hero && (
            <span
              className={`block truncate text-[11px] text-muted transition-all duration-300 ${
                compact ? "h-0 opacity-0" : "h-4 opacity-100"
              }`}
            >
              {t("shell.level", {
                n: levelProgress(hero.xp).level,
                title: tl(levelProgress(hero.xp).title),
              })}
            </span>
          )}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="panel animate-rise absolute start-0 z-40 mt-2 w-64 !p-3"
          style={{ boxShadow: "0 0 0 1px #2c2150, 0 24px 50px -24px #000" }}
        >
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
            {t("acct.menu")}
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-parchment" dir="ltr">
            {label}
          </p>
          {account.email && account.email !== label && (
            <p className="truncate text-[11px] text-muted" dir="ltr">
              {account.email}
            </p>
          )}

          <div className="rune-divider my-3" />

          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-2 py-1.5 text-xs text-muted transition hover:bg-white/5 hover:text-parchment"
          >
            👤 {t("profile.title")}
          </Link>
          <Link
            href="/hall"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-2 py-1.5 text-xs text-muted transition hover:bg-white/5 hover:text-parchment"
          >
            🏆 {t("acct.settings")}
          </Link>

          {!confirming ? (
            <button
              onClick={() => setConfirming(true)}
              className="mt-1 block w-full cursor-pointer rounded-lg px-2 py-1.5 text-start text-xs text-muted transition hover:bg-ember/10 hover:text-ember"
            >
              🚪 {t("acct.signOut")}
            </button>
          ) : (
            <div className="mt-2 rounded-lg border border-ember/40 bg-ember/[0.07] p-2.5">
              <p className="text-xs font-semibold text-ember">
                {t("acct.signOutConfirm")}
              </p>
              {isLocal && (
                <p className="mt-1 text-[11px] text-muted">
                  {t("acct.signOutLocalWarn")}
                </p>
              )}
              <div className="mt-2 flex gap-2">
                <Button tone="ember" className="!px-2.5 !py-1 !text-xs" onClick={() => signOut()}>
                  {t("acct.signOut")}
                </Button>
                <Button
                  tone="ghost"
                  className="!px-2.5 !py-1 !text-xs"
                  onClick={() => setConfirming(false)}
                >
                  {t("acct.signOutCancel")}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
