/**
 * Diagnostics, off by default.
 *
 * A dropped Firestore stream or a refused lookup is worth seeing while
 * building, and noise in front of anyone else. Set NEXT_PUBLIC_DEBUG=true to
 * turn it all back on.
 *
 * Note what this does NOT do: it never swallows a failure the person needs to
 * know about. Those surface in the interface — a red toast for a failed save,
 * an inline message on a form. This only controls the developer's console.
 */
export const debugEnabled = process.env.NEXT_PUBLIC_DEBUG === "true";

export const log = {
  info: (...args: unknown[]) => {
    if (debugEnabled) console.info(...args);
  },
  warn: (...args: unknown[]) => {
    if (debugEnabled) console.warn(...args);
  },
  error: (...args: unknown[]) => {
    if (debugEnabled) console.error(...args);
  },
};
