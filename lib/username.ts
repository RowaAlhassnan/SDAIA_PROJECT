/**
 * Usernames are the human-readable half of a hero's identity: a friend code is
 * for pasting, a username is for saying out loud.
 *
 * Uniqueness is enforced by Firestore itself — each name is a document id in
 * `usernames/`, and the rules allow `create` but never `update`. Creating a
 * document that already exists fails, so two people racing for the same name
 * cannot both win. No lock, no transaction, no check-then-write gap.
 */

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;

const SHAPE = /^[a-z0-9_]+$/;

/** Names that would be confusing, impersonating, or collide with a route. */
const RESERVED = new Set([
  "admin", "administrator", "root", "system", "support", "help", "staff",
  "moderator", "mod", "official", "legendary", "team", "api", "auth", "login",
  "logout", "signup", "signin", "register", "settings", "profile", "profiles",
  "friends", "friend", "lobby", "messages", "message", "rooms", "room", "hall",
  "quests", "quest", "dashboard", "fellowship", "user", "users", "me", "you",
  "null", "undefined", "anonymous", "guest", "deleted", "everyone", "here",
]);

export type UsernameProblem =
  | "tooShort"
  | "tooLong"
  | "shape"
  | "reserved"
  | "leadingUnderscore";

export interface UsernameVerdict {
  ok: boolean;
  problem: UsernameProblem | null;
}

/**
 * Accepts what a person might type — "@Layla", "Layla Ahmed", "  LAYLA  " —
 * and returns the canonical form. Never throws; an empty result simply fails
 * validation afterwards.
 */
export function normalizeUsername(input: string): string {
  return input
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[\s.-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_{2,}/g, "_")
    .slice(0, USERNAME_MAX);
}

export function checkUsername(input: string): UsernameVerdict {
  const name = normalizeUsername(input);
  if (name.length < USERNAME_MIN) return { ok: false, problem: "tooShort" };
  if (name.length > USERNAME_MAX) return { ok: false, problem: "tooLong" };
  if (!SHAPE.test(name)) return { ok: false, problem: "shape" };
  // A leading underscore reads as a system name and sorts oddly.
  if (name.startsWith("_")) return { ok: false, problem: "leadingUnderscore" };
  if (RESERVED.has(name)) return { ok: false, problem: "reserved" };
  return { ok: true, problem: null };
}

export function isValidUsername(input: string): boolean {
  return checkUsername(input).ok;
}

/** How a username is shown. */
export function formatHandle(name: string): string {
  return "@" + name;
}

/**
 * Works out what someone pasted into a single "find a friend" box: a friend
 * code (six characters from a fixed alphabet) or a username.
 */
export function classifyHandle(input: string): "code" | "username" | "unknown" {
  const raw = input.trim();
  if (raw.startsWith("@")) return isValidUsername(raw) ? "username" : "unknown";
  const asCode = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(asCode)) return "code";
  return isValidUsername(raw) ? "username" : "unknown";
}
