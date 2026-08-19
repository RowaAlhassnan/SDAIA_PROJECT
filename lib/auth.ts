import type { DictKey } from "./i18n";

/**
 * Password policy following NIST SP 800-63B rather than the familiar
 * "one capital, one number" ritual:
 *
 *  - length is the only hard requirement, and it is generous (12)
 *  - no composition rules — they push people toward `Password1!`
 *  - screen against common and breached-style passwords
 *  - screen against the user's own email and the product name
 *  - never expire passwords, never block paste
 */
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;

/** A short local screen. A production launch should add a breach-list API. */
const COMMON = [
  "password", "passw0rd", "123456", "12345678", "123456789", "1234567890",
  "qwerty", "qwertyuiop", "abc123", "letmein", "welcome", "monkey", "dragon",
  "iloveyou", "admin", "administrator", "sunshine", "princess", "football",
  "baseball", "trustno1", "changeme", "starwars", "whatever", "superman",
  "master", "hello", "freedom", "shadow", "michael", "jennifer", "jordan",
  "asdfghjkl", "zxcvbnm", "1q2w3e4r", "qazwsx", "legendary", "asdfasdf",
];

export type PasswordProblem =
  | "tooShort"
  | "tooLong"
  | "common"
  | "containsEmail"
  | "repeated";

export interface PasswordVerdict {
  ok: boolean;
  problems: PasswordProblem[];
  /** 0–4, for the meter only. Never used to block. */
  score: number;
}

/** Undoes the usual character substitutions: p4ssw0rd → password. */
function deleet(input: string): string {
  return input
    .replace(/[04@]/g, (c) => (c === "0" ? "o" : "a"))
    .replace(/[13!|]/g, (c) => (c === "3" ? "e" : "i"))
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t")
    .replace(/8/g, "b")
    .replace(/[^a-z]/g, "");
}

/**
 * A blocklist that only matches exact strings is barely a blocklist: the first
 * thing anyone does is append digits or swap an o for a zero. Reduce the
 * password several ways and check every reduction.
 */
function looksCommon(lower: string): boolean {
  const noTail = lower.replace(/[^a-z]*$/, "");
  const candidates = [
    lower,
    lower.replace(/[^a-z0-9]/g, ""),
    lower.replace(/[^a-z]/g, ""),
    deleet(lower),
    noTail,
    deleet(noTail),
  ];
  return candidates.some((c) => c.length > 0 && COMMON.includes(c));
}

function isRepetitive(pw: string): boolean {
  if (/^(.)\1+$/.test(pw)) return true; // aaaaaaaaaaaa
  // A short unit repeated to fill the length: abcabcabcabc
  for (let unit = 1; unit <= 4; unit++) {
    if (pw.length % unit === 0 && pw.length / unit >= 4) {
      const head = pw.slice(0, unit);
      if (head.repeat(pw.length / unit) === pw) return true;
    }
  }
  // Straight runs: 123456789012 / abcdefghijkl
  let ascending = 0;
  for (let i = 1; i < pw.length; i++) {
    ascending = pw.charCodeAt(i) === pw.charCodeAt(i - 1) + 1 ? ascending + 1 : 0;
    if (ascending >= 7) return true;
  }
  return false;
}

export function checkPassword(password: string, email = ""): PasswordVerdict {
  const problems: PasswordProblem[] = [];
  const pw = password;
  const lower = pw.toLowerCase();

  if (pw.length < MIN_PASSWORD_LENGTH) problems.push("tooShort");
  if (pw.length > MAX_PASSWORD_LENGTH) problems.push("tooLong");

  if (looksCommon(lower)) problems.push("common");

  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 3 && lower.includes(local)) problems.push("containsEmail");

  if (pw.length >= MIN_PASSWORD_LENGTH && isRepetitive(pw)) problems.push("repeated");

  // Informational strength: length carries most of the weight, as it should.
  let score = 0;
  if (pw.length >= 12) score++;
  if (pw.length >= 16) score++;
  if (pw.length >= 20) score++;
  if (new Set(pw).size >= 10) score++;
  if (problems.length) score = Math.min(score, 1);

  return { ok: problems.length === 0, problems, score: Math.min(4, score) };
}

/** Deliberately permissive: the only real proof an address works is an email. */
export function isPlausibleEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(trimmed) && trimmed.length <= 254;
}

/**
 * Maps a Firebase auth error onto a message.
 *
 * Sign-in failures collapse to ONE generic message on purpose: telling an
 * attacker "no such user" versus "wrong password" hands them a list of valid
 * accounts. Firebase's Email Enumeration Protection does the same server-side
 * and should be left on.
 */
export function authErrorKey(code: string | undefined): DictKey | null {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "auth.errInvalid";

    case "auth/email-already-in-use":
      return "auth.errInUse";
    case "auth/invalid-email":
      return "auth.errEmail";
    case "auth/weak-password":
      return "auth.errWeak";
    case "auth/too-many-requests":
      return "auth.errThrottled";
    case "auth/network-request-failed":
      return "auth.errNetwork";
    case "auth/requires-recent-login":
      return "auth.errReauth";
    case "auth/user-disabled":
      return "auth.errDisabled";
    case "auth/operation-not-allowed":
      return "auth.errNotEnabled";
    default:
      return "auth.errGeneric";
  }
}

export function errorCodeOf(err: unknown): string | undefined {
  return (err as { code?: string } | null)?.code;
}

