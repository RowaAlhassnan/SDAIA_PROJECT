"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/*  Preferences                                                        */
/* ------------------------------------------------------------------ */

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** A short buzz on supported devices. Silently does nothing elsewhere. */
export function haptic(pattern: number | number[] = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* blocked by the browser — not worth surfacing */
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Scroll reveal                                                      */
/* ------------------------------------------------------------------ */

/**
 * Fades a block up the first time it scrolls into view. `delay` staggers
 * siblings so a grid arrives as a wave rather than a slab.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Without IntersectionObserver the content must not stay hidden.
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    // Anything already on screen at mount should not wait for a scroll.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) io.unobserve(el);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Animated number                                                    */
/* ------------------------------------------------------------------ */

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Counts from the previous value to the new one whenever `value` changes. */
export function CountUp({
  value,
  duration = 700,
  className = "",
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  const frameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (reduced || fromRef.current === value) {
      fromRef.current = value;
      setShown(value);
      return;
    }
    const from = fromRef.current;
    const delta = value - from;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setShown(Math.round(from + delta * easeOut(p)));
      if (p < 1) frameRef.current = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      fromRef.current = value;
    };
  }, [value, duration, reduced]);

  return (
    <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {shown.toLocaleString()}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Progress ring                                                      */
/* ------------------------------------------------------------------ */

export function Ring({
  pct,
  size = 56,
  stroke = 5,
  color = "var(--color-gold)",
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const id = useId();
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth={stroke}
        />
        <circle
          id={id}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (clamped / 100) * circumference}
          style={{
            transition: "stroke-dashoffset 1s cubic-bezier(0.2,0.9,0.3,1)",
            filter: `drop-shadow(0 0 5px ${color}88)`,
          }}
        />
      </svg>
      {children && (
        <span className="absolute inset-0 grid place-items-center">{children}</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Spark burst                                                        */
/* ------------------------------------------------------------------ */

const SPARK_COLORS = ["#f5c451", "#ffd76e", "#5fd6a5", "#a06bff", "#ff7a45"];

/**
 * A one-shot ring of particles. Remount it with a changing `key` to fire it
 * again — there is no imperative handle to keep in sync.
 */
export function SparkBurst({
  count = 14,
  radius = 62,
  colors = SPARK_COLORS,
}: {
  count?: number;
  radius?: number;
  colors?: string[];
}) {
  const reduced = usePrefersReducedMotion();
  const sparks = useRef(
    Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = radius * (0.55 + Math.random() * 0.75);
      return {
        sx: Math.cos(angle) * dist,
        sy: Math.sin(angle) * dist,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        delay: Math.random() * 90,
        duration: 620 + Math.random() * 380,
      };
    })
  ).current;

  if (reduced) return null;

  return (
    <span className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
      {sparks.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            width: s.size,
            height: s.size,
            background: s.color,
            boxShadow: `0 0 8px ${s.color}`,
            animation: `spark ${s.duration}ms cubic-bezier(0.2,0.9,0.3,1) ${s.delay}ms forwards`,
            ["--sx" as string]: `${s.sx}px`,
            ["--sy" as string]: `${s.sy}px`,
          }}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating value                                                     */
/* ------------------------------------------------------------------ */

/** The "+25 XP" that lifts off a card when a deed lands. */
export function FloatUp({
  label,
  color = "var(--color-gold)",
}: {
  label: string;
  color?: string;
}) {
  return (
    <span
      className="display pointer-events-none absolute inset-x-0 top-1/2 z-20 text-center text-2xl font-black"
      style={{
        color,
        textShadow: `0 0 18px ${color}`,
        animation: "float-away 1.25s cubic-bezier(0.2,0.9,0.3,1) forwards",
      }}
      aria-hidden
    >
      {label}
    </span>
  );
}
