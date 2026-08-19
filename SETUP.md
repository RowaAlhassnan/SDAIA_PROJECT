# Going live

Everything in the app is production-ready. What is left is creating **your**
Firebase project — that needs your Google account, so it is the one part you
have to do yourself. It takes about ten minutes.

---

## 1. Create the project

1. Go to <https://console.firebase.google.com> → **Add project**.
2. Name it (e.g. `legendary-app`). Google Analytics is optional.

## 2. Turn on sign-in

**Build → Authentication → Get started**, then enable **one**:

| Provider | Why |
| --- | --- |
| **Email/Password** | The only way in |

**Leave every other provider OFF** — Google, Phone and Anonymous are all
deliberately unsupported, so enabling them would only widen the attack surface
for no benefit. An account is required to play — there is no guest
path. (If you already enabled it, anyone still holding an old guest session
upgrades in place on sign-up and keeps their chronicle; new visitors cannot
create one.)

Then, still under **Authentication → Settings**:

- **Authorized domains** → add your production domain (`localhost` is already there)
- **User actions → Email enumeration protection** → **enable it**
- **Password policy** → require a minimum length of **12**

Those last two are not optional for a real launch — see [SECURITY.md](./SECURITY.md).

## 3. Create the database

**Build → Firestore Database → Create database** → **Production mode** →
pick a region close to your users (`europe-west1`, `me-central1`, …).

Region cannot be changed later. Choose once, carefully.

## 4. Register the web app

**Project settings (⚙️) → General → Your apps → Web (`</>`)**. Copy the config
values it shows you.

## 5. Put the keys in the app

```bash
cp .env.local.example .env.local
```

Fill in the six values, then restart:

```bash
npm run dev
```

The header badge flips from `💾 local save` to `☁️ firebase`. That is your
confirmation it is talking to the real database.

> These `NEXT_PUBLIC_*` keys are **meant** to be public — they identify the
> project, they do not grant access. Firestore rules are what protect the data.
> Never put a service-account key in this file.

## 6. Deploy the security rules

The rules in `firestore.rules` are what actually protect your users.

```bash
npm install -g firebase-tools
firebase login
cp .firebaserc.example .firebaserc     # then put your project id in it
firebase deploy --only firestore:rules
```

**Do not skip this.** A database left in test mode is world-writable.

## 7. Deploy the app

```bash
npm run build
```

Then on Vercel: import the repo, and add the same six `NEXT_PUBLIC_FIREBASE_*`
variables under **Settings → Environment Variables**. Any Node host works —
this is a standard Next.js app.

Finally, add the deployed domain to **Authentication → Settings → Authorized
domains**. Email and password sign-in works without it, but password-reset
links are refused from an unlisted domain.

## 8. Check it end to end

- [ ] Create a hero — a document appears under `heroes/` in the console
- [ ] Log a deed — a document appears under `heroes/{uid}/deeds/`
- [ ] Log the same day twice — still **one** document (the id is `{questId}__{day}`)
- [ ] Open `/dashboard` while signed out — you land on `/auth`, not the game
- [ ] Sign in with a wrong password, then with an email that does not exist —
      **both must say exactly the same thing**
- [ ] Request a password reset for an address with no account — it must still
      say "if that email has an account…"
- [ ] Try to sign up with `password1234` — it must be refused
- [ ] Found a fellowship, open the invite link in another browser, join
- [ ] Both heroes appear on each other's journey map for a shared goal
- [ ] Turn off Wi-Fi, log a deed, turn it back on — the write lands

---

## What "real people" changes

With Firebase configured, the four practice rivals (Lyra, Kade, Nour, Teo) are
**gone**. They are seeded only by the local backend, so a real fellowship shows
only real members. Nothing needs switching off.

---

## Honest limits

**Scores are client-computed.** The rules enforce ownership, shape and sane
limits (XP per deed ≤ 500, quests ≤ 365 days, ≤ 50 members per fellowship), but
a determined user could still write a high XP value to their own document. For
a leaderboard that carries real stakes, move deed writes into a Cloud Function
and change the hero rule to reject direct `xp` writes. The code is already
shaped for it: every reward is computed in one place, `applyOutcome`.

**Fellowship codes are the only access control.** Anyone signed in who knows a
six-letter code can join that company. That is deliberate — it is what makes
invites one tap — but it means codes are not secrets.

**Free tier limits.** Spark gives 50k document reads/day and 20k writes/day.
The journey map and leaderboard are each a **single document read**, so a
typical active hero costs a handful of reads per session. You will be fine for
early users; set a budget alert before any launch push.
