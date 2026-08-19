"use client";

import { useEffect, useRef, useState } from "react";
import { useGame, type GameEvent } from "./game-provider";

const LIFETIME = 5200;
/** A failed save stays until it is acknowledged. */
const ERROR_LIFETIME = 14000;

const TONE: Record<GameEvent["kind"], { ring: string; glow: string }> = {
  xp: { ring: "#f5c451", glow: "rgba(245,196,81,0.35)" },
  level: { ring: "#a06bff", glow: "rgba(160,107,255,0.4)" },
  badge: { ring: "#ffd76e", glow: "rgba(255,215,110,0.4)" },
  quest: { ring: "#ff7a45", glow: "rgba(255,122,69,0.35)" },
  wisdom: { ring: "#5fd6a5", glow: "rgba(95,214,165,0.35)" },
  error: { ring: "#ff5c5c", glow: "rgba(255,92,92,0.4)" },
};

function Toast({ event }: { event: GameEvent }) {
  const { dismissEvent } = useGame();
  const tone = TONE[event.kind];
  const [paused, setPaused] = useState(false);
  const lifetime = event.kind === "error" ? ERROR_LIFETIME : LIFETIME;
  const remaining = useRef(lifetime);
  const startedAt = useRef(Date.now());

  // Hovering holds the toast open — you should never lose a badge you were
  // still reading.
  useEffect(() => {
    if (paused) {
      remaining.current -= Date.now() - startedAt.current;
      return;
    }
    startedAt.current = Date.now();
    const timer = setTimeout(
      () => dismissEvent(event.id),
      Math.max(0, remaining.current)
    );
    return () => clearTimeout(timer);
  }, [paused, event.id, dismissEvent]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="animate-slide-in panel relative overflow-hidden p-4 transition-transform duration-200 hover:scale-[1.02]"
      style={{ boxShadow: `0 0 0 1px ${tone.ring}55, 0 20px 45px -22px ${tone.glow}` }}
    >
      <button
        onClick={() => dismissEvent(event.id)}
        className="flex w-full cursor-pointer items-start gap-3 text-start"
      >
        <span className="animate-pop text-2xl" aria-hidden>
          {event.icon}
        </span>
        <span className="min-w-0">
          <span className="display block text-sm font-bold" style={{ color: tone.ring }}>
            {event.title}
          </span>
          <span className="block text-xs leading-snug text-muted">{event.detail}</span>
        </span>
      </button>

      {/* time remaining */}
      <span
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left"
        style={{
          background: tone.ring,
          animation: `toast-countdown ${lifetime}ms linear forwards`,
          animationPlayState: paused ? "paused" : "running",
        }}
        aria-hidden
      />
    </div>
  );
}

export function EventToasts() {
  const { events } = useGame();
  if (!events.length) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-4 sm:inset-x-auto sm:end-5 sm:bottom-5 sm:justify-end sm:px-0 sm:pb-0"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto flex w-full max-w-sm flex-col-reverse gap-2">
        {events.slice(-4).map((e) => (
          <Toast key={e.id} event={e} />
        ))}
      </div>
    </div>
  );
}
