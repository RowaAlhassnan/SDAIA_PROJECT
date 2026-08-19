"use client";

import { isOnline } from "@/lib/social";
import type { Presence } from "@/lib/types";

export function PresenceDot({
  presence,
  now,
  label,
}: {
  presence?: Presence;
  now: number;
  label?: string;
}) {
  const on = isOnline(presence, now);
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span
        className="inline-block size-2 shrink-0 rounded-full transition-colors"
        style={{
          background: on ? "var(--color-sage)" : "var(--color-edge)",
          boxShadow: on ? "0 0 8px var(--color-sage)" : "none",
        }}
        aria-hidden
      />
      {label && (
        <span className={`text-[11px] ${on ? "text-sage" : "text-muted"}`}>{label}</span>
      )}
    </span>
  );
}
