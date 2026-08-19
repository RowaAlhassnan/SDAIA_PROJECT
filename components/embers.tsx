"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./motion";

interface Ember {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  peak: number;
  color: string;
}

const COLORS = ["#f5c451", "#ff7a45", "#a06bff", "#5fd6a5"];

/**
 * Ambient drifting embers behind the app, plus a slow parallax shift of the
 * background gradients under the pointer. Generated after mount so the server
 * and the client agree on markup.
 */
export function Embers({ count = 18 }: { count?: number }) {
  const reduced = usePrefersReducedMotion();
  const [embers, setEmbers] = useState<Ember[]>([]);

  useEffect(() => {
    if (reduced) return;
    setEmbers(
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: 2 + Math.random() * 3.5,
        duration: 16 + Math.random() * 20,
        delay: -Math.random() * 30,
        drift: (Math.random() - 0.5) * 140,
        peak: 0.25 + Math.random() * 0.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }))
    );
  }, [count, reduced]);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        document.body.style.setProperty("--px", `${(-x * 14).toFixed(1)}px`);
        document.body.style.setProperty("--py", `${(-y * 14).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  if (reduced || embers.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {embers.map((e, i) => (
        <span
          key={i}
          className="absolute bottom-[-10vh] rounded-full"
          style={{
            left: `${e.left}%`,
            width: e.size,
            height: e.size,
            background: e.color,
            boxShadow: `0 0 ${e.size * 3}px ${e.color}`,
            animation: `ember-rise ${e.duration}s linear ${e.delay}s infinite`,
            ["--ember-drift" as string]: `${e.drift}px`,
            ["--ember-peak" as string]: e.peak,
          }}
        />
      ))}
    </div>
  );
}
