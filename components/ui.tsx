"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { CountUp, haptic } from "./motion";

type ButtonTone = "gold" | "ghost" | "sage" | "ember" | "arcane";

const TONE: Record<ButtonTone, string> = {
  gold: "bg-gradient-to-b from-[#ffe1a0] to-[#e0a833] text-black border-[#f0c25e] hover:from-[#fff0c8] hover:to-[#efc357] shadow-[0_10px_28px_-14px_rgba(245,196,81,0.9)] hover:shadow-[0_16px_34px_-14px_rgba(245,196,81,1)]",
  sage: "bg-gradient-to-b from-[#7bf0c1] to-[#3fae82] text-[#04241a] border-[#78e6b9] hover:from-[#9bf7d3] hover:to-[#4dc494] hover:shadow-[0_16px_34px_-16px_rgba(95,214,165,1)]",
  ember:
    "bg-gradient-to-b from-[#ffa27a] to-[#e05a24] text-[#2c0d02] border-[#ff9a6c] hover:from-[#ffb894] hover:to-[#f16a30]",
  arcane:
    "bg-gradient-to-b from-[#c6a2ff] to-[#7a45d8] text-[#150430] border-[#bb96ff] hover:from-[#d6bcff] hover:to-[#8b56e8]",
  ghost:
    "bg-white/[0.09] text-parchment border-white/25 hover:bg-white/[0.16] hover:border-gold/70 hover:text-gold",
};

const BASE =
  "sweep press relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer ";

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

/** Adds a click ripple + a short haptic tap to any pressable surface. */
function useRipples() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);

  const spawn = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const id = nextId.current++;
    setRipples((r) => [
      ...r,
      { id, x: e.clientX - rect.left - size / 2, y: e.clientY - rect.top - size / 2, size },
    ]);
    haptic(10);
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 620);
  }, []);

  const nodes = ripples.map((r) => (
    <span
      key={r.id}
      className="ripple"
      style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
    />
  ));

  return { spawn, nodes };
}

export function Button({
  tone = "gold",
  className = "",
  onClick,
  children,
  ...props
}: ComponentProps<"button"> & { tone?: ButtonTone }) {
  const { spawn, nodes } = useRipples();
  return (
    <button
      className={`${BASE} ${TONE[tone]} ${className}`}
      onClick={(e) => {
        spawn(e);
        onClick?.(e);
      }}
      {...props}
    >
      {nodes}
      {children}
    </button>
  );
}

export function LinkButton({
  tone = "gold",
  className = "",
  onClick,
  children,
  ...props
}: ComponentProps<typeof Link> & { tone?: ButtonTone }) {
  const { spawn, nodes } = useRipples();
  return (
    <Link
      className={`${BASE} ${TONE[tone]} ${className}`}
      onClick={(e) => {
        spawn(e);
        onClick?.(e);
      }}
      {...props}
    >
      {nodes}
      {children}
    </Link>
  );
}

/**
 * A surface. `glow` tints both the resting shadow and the light that tracks
 * the cursor across it; `interactive` adds the hover lift.
 */
export function Panel({
  children,
  className = "",
  glow,
  interactive = true,
}: {
  children: ReactNode;
  className?: string;
  glow?: string;
  interactive?: boolean;
}) {
  const onMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <section
      onMouseMove={interactive ? onMove : undefined}
      className={`panel relative overflow-hidden p-5 sm:p-6 ${
        interactive ? "glow-follow lift" : ""
      } ${className}`}
      style={{
        ...(glow
          ? { boxShadow: `0 0 0 1px ${glow}33, 0 22px 50px -30px ${glow}` }
          : {}),
        ["--glow" as string]: glow ?? "#f5c451",
      }}
    >
      {children}
    </section>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">{eyebrow}</p>
        )}
        <h2 className="display text-xl font-bold text-parchment sm:text-2xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Bar({
  pct,
  color = "var(--color-gold)",
  height = 10,
  label,
}: {
  pct: number;
  color?: string;
  height?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="w-full">
      <div
        className="relative w-full overflow-hidden rounded-full bg-black/50 ring-1 ring-inset ring-white/10"
        style={{ height }}
      >
        <div
          className={`relative h-full overflow-hidden rounded-full ${
            clamped > 2 && clamped < 100 ? "bar-shimmer" : ""
          }`}
          style={{
            width: `${clamped}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            boxShadow: `0 0 14px ${color}88`,
            transition: "width 1s cubic-bezier(0.2,0.9,0.3,1)",
          }}
        />
      </div>
      {label && <p className="mt-1.5 text-xs text-muted">{label}</p>}
    </div>
  );
}

export function Stat({
  icon,
  value,
  label,
  color = "var(--color-gold)",
}: {
  icon: string;
  value: ReactNode;
  label: string;
  color?: string;
}) {
  return (
    <div className="panel lift group flex items-center gap-3 px-4 py-3">
      <span
        className="text-2xl transition-transform duration-300 group-hover:scale-125"
        aria-hidden
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="display text-lg leading-tight font-bold" style={{ color }}>
          {typeof value === "number" ? <CountUp value={value} /> : value}
        </p>
        <p className="truncate text-[11px] uppercase tracking-widest text-muted">{label}</p>
      </div>
    </div>
  );
}

/**
 * A labelled control. When `error` is present the label turns, the message
 * replaces the hint, and it is announced — so the alert reaches a screen
 * reader, not only the eye.
 */
export function Field({
  label,
  hint,
  error,
  ok,
  children,
}: {
  label: string;
  hint?: string;
  error?: ReactNode;
  /** Shows a quiet confirmation tick once the field is valid. */
  ok?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="group block">
      <span
        className={`mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] transition-colors ${
          error ? "text-ember" : "text-muted group-focus-within:text-gold"
        }`}
      >
        {label}
        {ok && !error && (
          <span className="animate-pop text-sage normal-case" aria-hidden>
            ✓
          </span>
        )}
      </span>
      {children}
      {error ? (
        <span
          role="alert"
          className="animate-rise mt-1.5 flex items-start gap-1.5 text-xs text-ember"
        >
          <span aria-hidden>⚠</span>
          <span>{error}</span>
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-edge bg-black/40 px-4 py-2.5 text-parchment outline-none transition-all duration-200 focus:border-gold/70 focus:bg-black/60 focus:ring-2 focus:ring-gold/20";

/** Swap in place of `inputClass` when the field has an alert on it. */
export const inputErrorClass =
  "w-full rounded-xl border border-ember bg-ember/[0.06] px-4 py-2.5 text-parchment outline-none transition-all duration-200 focus:border-ember focus:ring-2 focus:ring-ember/25";

/**
 * A directional arrow that flips with the writing direction, so "back" points
 * back in Arabic too. Baking the glyph into a translated string does not work:
 * bidi reordering puts it on the correct side but pointing the wrong way.
 */
export function Arrow({ dir = "forward" }: { dir?: "forward" | "back" }) {
  return (
    <span
      className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100"
      aria-hidden
    >
      {dir === "forward" ? "→" : "←"}
    </span>
  );
}

export function Empty({
  icon,
  title,
  body,
  action,
}: {
  icon: string;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="animate-float text-5xl" aria-hidden>
        {icon}
      </span>
      <h3 className="display text-lg font-bold">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{body}</p>
      {action}
    </div>
  );
}
