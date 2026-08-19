# Security

What this app does, what it deliberately does not do, and what you must switch
on in the Firebase console before real people use it.

---

## Sign-in methods

| Method | Purpose |
| --- | --- |
| **Email + password** | The only way in. Sign up, sign in, reset, verify. |

Google, Phone and Anonymous sign-in are deliberately **not** supported. One
method means one set of failure modes to reason about, and nothing to keep
secure that nobody uses. Leave those providers disabled in the console.

**An account is required to play.** There is no anonymous path. Every route
that touches a chronicle sits behind `<AuthGate>`, and the client never mints a
session of its own — the signed-in account is the only source of a `uid`.
Disable the Anonymous provider in the console.

**Legacy guest sessions still upgrade cleanly.** Anyone holding a guest session
from before this change signs up via `linkWithCredential` rather than creating
a second user, so the `uid` does not change and their chronicle survives.

---

## Password policy

Modelled on **NIST SP 800-63B**, not on the familiar "one capital, one number"
ritual — which measurably pushes people toward `Password1!`.

**Enforced:**

- **Minimum 12 characters.** Length is the only hard requirement.
- **Maximum 128** — long enough for any passphrase, short enough to bound hashing.
- **Blocklist screening**, and not a naive one: the password is reduced several
  ways before checking, so `password1234` and `p4ssw0rd1234` are both rejected.
- **No password containing your own email local part.**
- **No trivial patterns** — one repeated character, a repeated unit
  (`abcabcabcabc`), or a straight run (`abcdefghijklmn`).

**Deliberately NOT enforced:**

- No composition rules. They reduce entropy in practice.
- No forced expiry. Rotation without cause makes passwords worse.
- Paste is never blocked, spaces are allowed, non-Latin is allowed — all three
  are required for password managers and for Arabic speakers.

The strength meter is **advisory only**. It never blocks; length drives it.

---

## Account enumeration

A sign-in form that says "no such user" for one email and "wrong password" for
another is a free list of valid accounts.

- **All sign-in failures collapse to one message**: *"Email or password is
  incorrect."* Verified by a test that asserts `auth/invalid-credential`,
  `auth/wrong-password`, `auth/user-not-found` and
  `auth/invalid-login-credentials` all map to the **same** string.
- **Password reset always reports success**, even for an unknown address:
  *"If that email has an account, a reset link is on its way."*
- Sign-up avoids confirming an address exists: *"That email may already have an
  account. Try signing in, or reset your password."*

⚠️ **Also switch on Firebase's own protection.** Console →
**Authentication → Settings → User actions → Email enumeration protection**.
The client-side wording above is only half the defence; that setting closes the
server-side hole.

---

## Turn these on before launch

| Setting | Where | Why |
| --- | --- | --- |
| **Email enumeration protection** | Authentication → Settings | Closes the server-side leak |
| **Password policy** | Authentication → Settings → Password policy | Enforces minimum length server-side too — the client check is a UX nicety, not a control |
| **Authorized domains** | Authentication → Settings | Sign-in is rejected from anywhere else |
| **App Check (reCAPTCHA Enterprise)** | App Check | Stops scripted abuse of your quota. The single highest-value item here |
| **Multi-factor auth** | Authentication (Identity Platform) | Optional, but available if your users want it |
| **Budget alert** | Google Cloud → Billing | A runaway loop should page you, not bankrupt you |

**Never commit** `.env.local`, a service-account JSON, or anything with
`"private_key"` in it. The `NEXT_PUBLIC_FIREBASE_*` values are *meant* to be
public — they identify the project and grant nothing. Firestore rules are the
control.

---

## Data protection

- **Firestore rules validate shape, not just ownership.** A chronicle is
  readable and writable only by its owner; hero names, quest lengths, deed text
  and XP have enforced bounds; a founder can only place themselves in a company;
  a member can edit **only their own entry**, capped at 50 members.
- **Email verification** is sent on sign-up and can be resent from the Hall. It
  is not required to play — locking someone out of a habit tracker over an
  unread email is a worse outcome than an unverified address.
- **Account deletion** erases the hero, every quest and every lesson *before*
  removing the auth user — that order matters, because deleting the user first
  would leave the rules denying access to the orphaned data. Firestore requires
  a recent sign-in for this, which is why the UI warns about re-authentication.
- **Sensitive text stays yours.** Wisdom lessons are often personal. They live
  only under `heroes/{uid}` and are never copied into the fellowship document —
  companions see your *position* on a road, never what you wrote.

---

## Known limits — read this before launch

**1. Scores are computed on the client.** The rules bound XP per deed to 500
and enforce field shapes, but they cannot prove a score was *earned*. A
determined user could write a high value to their own document. For a
leaderboard with real stakes, move deed writes into a Cloud Function and change
the hero rule to reject direct `xp` writes. The code is shaped for it: every
reward is computed in one place, `applyOutcome` in `components/game-provider.tsx`.

**2. Fellowship codes are capability tokens.** Anyone signed in who knows a
six-letter code can join. That is what makes invites one tap — but it means
codes are not secrets, and a leaked code cannot be rotated. Add a
`joinable: boolean` flag on the fellowship doc if you need to close a company.

**3. The blocklist is local and short.** ~40 entries plus mutations. Before a
real launch, screen against a breached-password corpus (Have I Been Pwned's
k-anonymity range API is the standard choice, and never sends the password).

**4. No rate limiting of your own.** Firebase throttles auth attempts and the
app surfaces `auth/too-many-requests` clearly, but there is no app-level limit
on writes. App Check is the practical answer.

---

## Reporting a vulnerability

Set an address here before you launch, and say how fast you will respond.
