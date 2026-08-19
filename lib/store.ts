import type { Backend } from "./backend";
import { isFirebaseEnabled } from "./firebase";
import { LocalBackend } from "./local-backend";

/**
 * An account is required to play. The local backend is a development
 * convenience only, and must be asked for explicitly — otherwise a missing
 * .env.local would silently downgrade production into an unauthenticated app.
 */
export const allowLocalDev =
  process.env.NEXT_PUBLIC_ALLOW_LOCAL_DEV === "true" && !isFirebaseEnabled;

/** True when the app can actually sign somebody in. */
export const authAvailable = isFirebaseEnabled || allowLocalDev;

let cached: Backend | null = null;

/**
 * One switch for the whole app: if Firebase env vars exist we talk to
 * Firestore, otherwise we fall back to localStorage so the game still runs.
 */
export async function getBackend(): Promise<Backend> {
  if (cached) return cached;
  if (isFirebaseEnabled) {
    const { FirebaseBackend } = await import("./firebase-backend");
    cached = new FirebaseBackend();
  } else {
    cached = new LocalBackend();
  }
  return cached;
}

export { isFirebaseEnabled };
