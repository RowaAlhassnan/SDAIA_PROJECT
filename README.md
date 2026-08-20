<div align="center">

# ✦ You Can · تقدر

### For the goal you keep starting over — with someone beside you.

Name it once — *run 5k, learn to sew, finish the book* — and it becomes a journey
with five stages and **an actual finish line**. Show up and earn XP. Stumble and
write one honest line about why: your streak survives, and your excuse becomes
**wisdom** instead of guilt.

**And you do not walk it alone.** Add a friend by `@username` and they appear on
your map, moving along the same road at their own pace. Adopt each other's goals,
message them, race them, and see at a glance who is ahead.

لأهدافك التي تبدأها من جديد كل مرة... ومع من يسير بجانبك:

سمِّ هدفك مرة واحدة: ليتحول من مجرد فكرة إلى رحلة واضحة من خمس مراحل، تمشيها بثبات حتى تصل إلى نهايتها.

احضر واكتسب الخبرة: وإن تعثرت في الطريق، يكفيك أن تكتب سطرًا صادقًا؛ فاستمرارك هو الأهم، وعذرك سيتجلى كحكمة تُستفاد بدلاً من إحساس بالذنب.

ولن تخوض الرحلة وحدك:
أضف صديقًا باستخدام اسم المستخدم ليكون معك على الخريطة، يسير في الطريق نفسه بخطواته الخاصة. تبادلا تبنّي الأهداف، تواصلَا عبر الرسائل، وشاهدا من يتصدر المسار!

`Next.js 15` · `TypeScript` · `Firebase` · `Tailwind v4` · `Gemini`
**·** bilingual **EN / AR** with real RTL **·** **235 tests**

</div>

---

## Contents

| | |
| --- | --- |
| [🚀 Run it](#-run-it) | Get it going in one command |
| [🗺️ The journey](#-the-journey) | Five stages, the map, XP and badges |
| [📖 Where failing pays](#-where-failing-pays) | The mechanic the whole app is built on |
| [🤝 People](#-people) | Friends, presence, chat, shared sessions |
| [🤖 AI features](#-ai-features) | Goal drafting, matchmaking, painted maps |
| [🌍 Arabic & RTL](#-arabic--rtl) | 431 strings, both languages, mirrored |
| [🔒 Security](#-security) | Rules, auth, what is public and what is not |
| [🧱 Architecture](#-architecture) | How the pieces fit |
| [🧪 Tests](#-tests) | What the 235 checks actually prove |

---

## 🚀 Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 235 checks, no network needed
npm run build      # production build
```

**Firebase is required** — an account is required to play, and there is no guest
path. See **[SETUP.md](./SETUP.md)** for the ten-minute setup.

### Environment

Copy `.env.local.example` to `.env.local`. Only the Firebase block is required.

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` (6) | **Required.** Auth and the database |
| `GOOGLE_AI_API_KEY` | Goal drafting, road matching, map palettes. Free tier is enough |
| `OPENROUTER_API_KEY` | Painted map backdrops. Optional — without it you get a palette |
| `NEXT_PUBLIC_ALLOW_LOCAL_DEV` | An offline session with no Firebase at all |
| `NEXT_PUBLIC_DEBUG` | Diagnostics in the console. Off by default |

Nothing breaks when the optional ones are missing — the features that need them
simply do not render.

---

## 🗺️ The journey

### Five stages, drawn automatically

Every goal is split by weight, so a 30-day journey becomes 3 / 9 / 6 / 9 / 3 days:

| Stage | | What it makes you do |
| --- | --- | --- |
| **Commit** | 🕯️ | Decide it is real and write down *why* — on day nine you will not remember |
| **Practice** | 🗺️ | The longest stretch. Same thing, most days. Where most goals quietly die |
| **Learn** | 🔮 | Stop guessing. Copy someone who has already done it |
| **Push Through** | 🐉 | Do the piece you have been putting off, on the day you least feel like it |
| **Finish** | 👑 | Show it works without the countdown. Teach it, share it, decide what is next |

The daily deed is generated from **category × current stage**, seeded by quest id
and date — stable all day, different tomorrow, and it never repeats twice in a week.

### The interactive map

```
                    🔮 Learn
      🗺️ Practice      ●        🦊 Rowa      🐉 Push Through
        ●─────────────╱ ╲──────────●───────────●
       ╱   📖              🦁 you                ╲
  🕯️ ●      │                                     ● 👑
   Commit   └ tap to reread the lesson          Finish
```

Everything on it is your own chronicle:

- **Every completed deed** is a footstep on the road
- **Every stumble** is a 📖 marker, pinned where you were standing — which is why
  lessons visibly cluster around the hard stretches. Tap one to reread it
- **Your friends** stand on the same road at their own progress. Hover for their
  name, their goal, and whether they are ahead of you
- **The lit portion** is how far you have actually walked

Geometry lives in `lib/map.ts` — pure functions, no React, no DOM. The road is a
function of progress (`t: 0 → 1`), so every marker is placed by the fraction of
the quest it belongs to rather than by measuring pixels.

### XP, levels and badges

- **⚡ XP** — 25 per deed plus a streak bonus every three days (capped). Everyone
  earns identically; the only thing that moves a payout is showing up repeatedly
- **15 levels** from *Wanderer of the Ordinary World* to *The Eternal*
- **15 badges** across bronze → mythic. Some reward winning (*Dragonslayer*), some
  reward losing well (*Scholar of Falls*, *Unbreakable* — return the day after a
  stumble, five times)

---

## 📖 Where failing pays

This is the mechanic everything else is built around.

Tap **🩹 I stumbled**, write what the day taught you, and collect **Wisdom**.
**Your streak survives** — it only dies if you disappear entirely.

Then the lesson comes back. Weeks later, on a related goal at the same stage:

```
📖 You learned this 3 weeks ago      from "Read 20 books"
   "I schedule this at 9pm when I'm already empty.
    Move it to the morning."

   Move for 20 minutes. Any movement, no negotiation.

   [⚔️ I did it]  [✍️ Something else]  [🩹 I stumbled]
```

A lesson earns its way back by being about the same fight — same quest, same kind
of goal, or same stage (`pickEcho` in `lib/journey.ts`). Among equally relevant
lessons the choice is seeded by quest + date, so it holds still all day and rotates
tomorrow instead of nagging with the same note forever.

---

## 🤝 People

| | |
| --- | --- |
| **Usernames** | `@rowa_123` — unique by construction, enforced by the database |
| **Friends** | Live search by name, username or code · requests · accept / decline |
| **Presence** | Who is online, and which session they are in → one-tap join |
| **Lobby** | Group chat with persisted history and typing indicators |
| **Messages** | Direct messages, unread banners, offline delivery |
| **Sessions** | Shared quest rooms, up to 12, with a live feed of who did what |

### Walking the same road

Three ways to end up on someone's journey:

1. **Browse** — *Roads your friends are walking*, on the home page and Friends
2. **Open roads** — the Lobby shows every road anyone is walking, grouped by goal
3. **Invite** — share a quest and it lands on your profile with a **Walk this too** button

Adopting a road opens the same goal on **your own** chronicle. Because the titles
then match, you appear on each other's maps automatically — no membership list to
keep in sync.

---

## 🤖 AI features

Three features, all optional. Without a key the app is complete; the AI parts
simply do not render.

### ✨ Draft my quest

Type the vague version and get a concrete goal back:

> *"I want to get fit but I keep quitting after two weeks"*

| | |
| --- | --- |
| **Goal** | Do a 20-minute morning workout daily |
| **Why** | *I am proving to myself that I can push past the two-week mark.* |
| **Kind** | 💪 Body |
| **Length** | 30 days |

It picks the category and duration too — 14 days to reset something, 30 to
establish it, 60–90 for a skill. Everything stays editable; it is a first draft,
not a decision made for you. Answers natively in Arabic when the app is in Arabic.

### 🧭 Roads chosen for you

The Lobby ranks every open road **by meaning, not by matching words**:

| Your goal | Suggested | Why |
| --- | --- | --- |
| Sleep before midnight | No phone after 9pm | *Protect your evenings and improve your sleep* |
| Sleep before midnight | Morning run before work | *Boost your daytime energy to help you sleep better* |
| Sleep before midnight | ~~Read 20 books~~ | correctly dropped |

It is told to return an empty list when nothing fits — a bad suggestion costs more
than no suggestion.

### 🎨 Painted map backdrops

**🎨 Paint this road** generates a picture of your goal and puts it behind the map.

The subject is derived from the goal itself before anything is drawn, because a
per-category hint is too blunt — *"Learn to sew"* and *"Build a bookshelf"* are
both **craft**:

| Goal | What gets drawn |
| --- | --- |
| Learn to sew | needle, thread, fabric, sewing machine, lit table |
| Build a bookshelf | pine boards, wood glue, clamps, power drill |
| Learn to play oud | pear-shaped oud, carved pegbox, nylon strings, on a stand |
| Pray Fajr on time | prayer rug, prayer beads, open Quran, predawn sky |

**Shared by goal.** `roadArt/{goalKey}` is create-only, so the first person to
paint a road sets its picture and everyone who adopts that road sees it instantly
and pays nothing. Repainting saves a personal override instead of overwriting
what others see.

**Without image access** the model picks a *palette* for the goal instead and the
map re-colours its own sky and hills — cold dawn blue for a running goal, warm
lamplight for reading.

### How it is wired

```
lib/ai.ts        AiProvider interface
  ├─ Gemini          text  (Google AI Studio — free tier)
  └─ OpenRouter      images (prepaid credit, no billing account)
```

Same pattern as the storage layer: one interface, swappable implementations.
Text and images can come from different providers.

Four things that matter more than the features:

- **Keys never reach the browser.** `import "server-only"`, no `NEXT_PUBLIC_`
  prefix, and every call goes through a route handler in `app/api`
- **The routes are not open to the internet.** Each verifies the caller's Firebase
  ID token before spending a quota — unauthenticated requests get `401`
- **Output is validated, not trusted.** Zod schemas constrain generation *and* parse
  the result. A malformed reply cannot become a quest
- **Every path works without AI.** All three fail closed and fall through to what
  already exists

Images are re-encoded server-side with `sharp` — a provider returned a **1 MB PNG**
where a Firestore document caps at 1 MiB. Every result is resized and re-compressed
to about **35 KB** regardless of what came back.

---

## 🌍 Arabic & RTL

Tap **EN / ع**. The whole app flips — layout, fonts and every string.

**431 interface strings** plus all game content: five stages and their narration,
15 level titles, 15 badges, 6 categories with their dragons, and all 52 daily deed
templates. Nothing falls back to English.

Details that decide whether RTL is real or cosmetic:

- Every directional utility is logical — `ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`,
  `border-s-`. Nothing uses `left`/`right`, so the map, toasts and cards all mirror
- **`letter-spacing` is neutralised for Arabic.** Tracking pulls apart letters that
  must stay joined — it does not look wrong, it breaks the script
- Arrows flip as components, never baked into the copy. A `←` inside a translated
  string gets bidi-reordered to the right side still pointing the wrong way
- Fonts swap by redefining two CSS variables: **Amiri** for display, **Cairo** for UI
- **No flash of the wrong language** — the stored choice is applied before first
  paint, and swapped in a layout effect so hydration still matches

`npm test` fails if any string is missing in either language, was left identical to
its English source, or drops a `{placeholder}` its source uses.

---

## 🔒 Security

**Accounts are required.** Email and password only — no guest path, no other
provider. Every route that touches a chronicle sits behind `<AuthGate>`, and the
client never mints a session of its own.

| | |
| --- | --- |
| **Passwords** | NIST SP 800-63B: minimum 12 characters and that is the *only* hard rule. No composition requirements, no expiry, paste allowed, spaces allowed, non-Latin allowed |
| **Blocklist** | Screens reductions of the password, so `password1234` and `p4ssw0rd1234` are both caught |
| **No enumeration** | Every sign-in failure gives one message; password reset reports success even for an unknown address |
| **Deletion** | Erases the chronicle *before* the auth user — the other order leaves the rules denying access to orphaned data |

### What is private and what is not

```
heroes/{uid}                 PRIVATE — quests, deeds, wisdom lessons, the "why"
  ├─ quests, deeds, backdrops
profiles/{code}              PUBLIC to signed-in users — name, level, quest titles
usernames/{name}             PUBLIC — so availability is checkable before signup
friendships, threads         only the two members
roadArt/{goalKey}            shared, create-only
```

A profile card **never** carries the chronicle. There is a test asserting it
contains none of those fields, so a future edit cannot quietly leak them.

`firestore.rules` (265 lines, 16 collections) validates shape as well as ownership:
hero names, quest lengths, deed text and XP all have enforced bounds; a friend
request can only be created by its sender; a username can be created but never
overwritten; shared road art can be created but never rewritten.

**Known limit:** XP is computed on the client. The rules bound it per deed but
cannot prove it was earned. For a leaderboard with real stakes, move deed writes
into a Cloud Function — every reward is already computed in one place,
`applyOutcome`. See **[SECURITY.md](./SECURITY.md)**.

---

## 🧱 Architecture

```
lib/
  journey.ts      the game engine — stages, XP, deeds, badges, echoes
  map.ts          journey-map geometry: road, landmarks, marker lanes
  social.ts       presence, messages, friend requests, rooms
  profile.ts      public cards, friendship pairing
  username.ts     normalisation, reserved names, code vs handle
  auth.ts         password policy, enumeration-safe error mapping
  i18n.ts         431 interface strings, both languages
  ai.ts           provider adapter — Gemini text, OpenRouter images
  backend.ts      ONE storage interface…
    firebase-backend.ts + firebase-social.ts    …Firestore
    local-backend.ts    + local-social.ts       …localStorage, for development

components/
  game-provider.tsx     chronicle state; XP, streaks, levels, badges in one place
  social-provider.tsx   live presence, chat, DMs, rooms
  journey-map.tsx       the map: road, landmarks, companions, backdrops
  motion.tsx            Reveal, CountUp, Ring, SparkBurst, haptics

app/api/                quest-plan · match-roads · backdrop
```

Three decisions carry most of the weight:

**The engine is React-free**, so `npm test` exercises it directly in Node — no
component rendering, no mocking.

**One `Backend` interface, two implementations.** Firestore and localStorage. The
UI, the engine and all 235 tests are identical either way, which is also what makes
a third implementation (Postgres, Supabase) a bounded job rather than a rewrite.

**Failures surface in the interface, never only in the console.** A failed save is
a red toast, a rejected password is inline on the field. `lib/log.ts` gates the
developer diagnostics so the console stays clean without anything being swallowed.

---

## 🧪 Tests

```bash
npm test        # 235 checks
```

Not coverage theatre — each one pins a rule that would otherwise break silently:

- Stage plans always sum to the quest length; levels never go backwards
- Deeds are deterministic per day **and draw the same pool index in both languages**,
  so Arabic shows the same deed translated, not a different one
- A public profile card carries **no** private chronicle fields
- Wrong password and unknown account map to the **same** message
- `password1234` and `p4ssw0rd1234` are both rejected
- The road never leaves the canvas, and neither does the furthest-offset marker
- Mirroring is exact to floating point
- A friendship has one id whichever way round two people met; a DM thread is the
  same from either side; a friend request is not
- Every string exists in both languages with matching placeholders

Three real bugs were caught by these during development, including a placeholder
dropped from an Arabic translation and a blocklist that let `password1234` through.

---

## Ideas worth building next

- **The Dragon speaks** — each category has a named dragon that never says a word.
  Let it taunt you on a stumble and concede after the Ordeal
- **The sealed letter** — write to your future self at the Learn stage; it opens on
  the completion screen, inside the confetti
- **The Shadow** — race your own past pace, replayed from `deeds` timestamps
- **Group challenges** — a shared target several friends chase together, so the
  ones ahead have a reason to pull the others up
- **Moderation** — a classifier pass on titles and chat before public display
- **More languages** — `Lang` is a union and `Localized` a two-key object; adding a
  third is a type error the compiler walks you through


  @SDAIAAcademy
  [SDAIAAcademy](https://github.com/SDAIAAcademy)
  
  @SDAIAAcademy  

