import type { Backend } from "./backend";
import { isFirebaseEnabled } from "./firebase";
import { LocalBackend } from "./local-backend";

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
