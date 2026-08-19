"use client";

import { useEffect, useRef, useState } from "react";
import { useGame, type GameEvent } from "./game-provider";
import { useLang } from "./language-provider";
import { haptic, usePrefersReducedMotion } from "./motion";

const CONFETTI_COLORS = [
  "#f5c451",
  "#ffd76e",
  "#a06bff",
  "#5fd6a5",
  "#ff7a45",
  "#ff6f9c",
];

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  color: string;
}

/** Canvas confetti — one burst per mount, then it stops drawing. */
function Confetti({ pieces = 140 }: { pieces?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = (canvas.width = window.innerWidth * dpr);
    const h = (canvas.height = window.innerHeight * dpr);
    ctx.scale(dpr, dpr);

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.42;

    const bits: Piece[] = Array.from({ length: pieces }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 11;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 4 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.32,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      };
    });

    let raf = 0;
    let life = 0;
    const draw = () => {
      life++;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const b of bits) {
        b.vy += 0.28; // gravity
        b.vx *= 0.99;
        b.vy *= 0.99;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vr;
        if (b.y < window.innerHeight + 40) alive = true;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.max(0, 1 - life / 190);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.62);
        ctx.restore();
      }
      if (alive && life < 200) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [pieces]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
      aria-hidden
    />
  );
}

/**
 * Full-screen moment for the two events worth stopping the room for:
 * a level-up and a completed journey.
 */
export function Celebration() {
  const { events, dismissEvent } = useGame();
  const { lang } = useLang();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<GameEvent | null>(null);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    const next = events.find((e) => e.celebrate && !seen.current.has(e.id));
    if (!next) return;
    seen.current.add(next.id);
    setActive(next);
    haptic([18, 60, 30]);
    // The overlay says it better than the toast would.
    dismissEvent(next.id);
  }, [events, dismissEvent]);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setActive(null), 3400);
    return () => clearTimeout(t);
  }, [active]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[55] grid cursor-pointer place-items-center bg-ink/72 px-6"
      style={{ animation: "veil-in 0.35s ease both", backdropFilter: "blur(6px)" }}
      onClick={() => setActive(null)}
      role="status"
      aria-live="assertive"
      lang={lang}
    >
      {!reduced && <Confetti />}

      <div className="relative z-[61] text-center">
        <span
          className="block text-7xl sm:text-8xl"
          style={{ animation: "crest 0.75s var(--ease-spring) both" }}
          aria-hidden
        >
          {active.icon}
        </span>

        {/* expanding halo */}
        {!reduced && (
          <span
            className="pointer-events-none absolute inset-x-0 top-10 mx-auto size-32 rounded-full border-2 border-gold/70"
            style={{ animation: "ring-pulse 1.2s ease-out 0.15s both" }}
            aria-hidden
          />
        )}

        <h2
          className="display gold-text mt-4 text-3xl font-black sm:text-5xl"
          style={{ animation: "rise 0.5s var(--ease-out-soft) 0.2s both" }}
        >
          {active.title}
        </h2>
        <p
          className="mx-auto mt-3 max-w-md text-sm text-parchment/80 sm:text-base"
          style={{ animation: "rise 0.5s var(--ease-out-soft) 0.32s both" }}
        >
          {active.detail}
        </p>
      </div>
    </div>
  );
}
