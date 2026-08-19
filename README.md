# ✦ You Can · تقدر

### For the goal you keep starting over.

Name it once — run 5k, learn to sew, finish the book — and it becomes a journey
with five stages and an actual finish line. Show up and earn XP. Stumble and
write one honest line about why: your streak survives, and your excuse becomes
**wisdom** instead of guilt.

Then your friends appear on the same road, walking it beside you.

**للهدف الذي تبدأه من جديد كل مرة.** سمِّه مرة واحدة، فيصير رحلة من خمس مراحل
ولها نهاية. احضر واكسب خبرة، وإذا تعثّرت فاكتب سطرًا صادقًا: تتابعك ينجو،
وعذرك يتحوّل إلى **حكمة** بدل الشعور بالذنب.

`Next.js 15` · `TypeScript` · `Firebase` · `Tailwind v4` · `Gemini`
· bilingual **EN / AR** with real RTL · **234 tests**

---

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

**Firebase is required**, because an account is required to play — see
[SETUP.md](./SETUP.md) for the ten-minute setup. For offline development only,
`NEXT_PUBLIC_ALLOW_LOCAL_DEV=true` falls back to a local session and seeds your
Fellowship with four rival heroes. That flag is ignored whenever Firebase is
configured, so it cannot weaken production.

```bash
npm test           # 141 checks: engine, map, auth policy, i18n completeness
npm run build      # production build
```

---

## The game

### Five stages, drawn automatically

Every quest is split across the hero's journey by weight, so a 30-day goal
becomes 3 / 9 / 6 / 9 / 3 days:

| Stage | What it makes you do |
|---|---|
| 🕯️ **The Call** | Commit out loud. Say why it matters before day nine erases the reason. |
| 🗺️ **The Trials** | Unglamorous repetition. Where most journeys quietly end. |
| 🔮 **The Mentor** | Stop improvising — go steal the map from someone who walked it. |
| 🐉 **The Ordeal** | The thing you've been avoiding. Every dragon has your face. |
| 👑 **The Return** | Teach it, publish it, hand the fire to someone else. |

The daily deed is generated from the quest's **category × current stage**, seeded
by quest id + date — so it's stable all day, different tomorrow, and never
repeats the same line twice in a week.

### 🗺️ The interactive journey map

A quest's detail page opens on a drawn map instead of a list. The road winds
from the ordinary world to the elixir, the five stages sit on it as landmarks,
and **the part you have actually walked is lit** while the rest stays a faint
marching dashed line.

```
                    🔮 Mentor
      🗺️ Trials        ●              🐉 Ordeal
        ●─────────────╱ ╲──────────────●
       ╱   📖              🦊 you                ╲
  🕯️ ●      │                                     ● 👑
    Call    └ tap to reread the lesson          Return
```

Everything on it comes from your own chronicle — and from your fellowship:

- **Every deed you completed** is a footstep on the road.
- **Every stumble** is a 📖 marker, tethered to the exact point on the road
  where you were standing when it happened — which is why lessons visibly
  cluster around the hard stretches. Tap one to reread what that day taught you.
- **You** are an avatar standing at your real progress, with a pulsing halo.
- **Your companions** stand on the same road, at their own progress. Gold means
  they are chasing literally the same goal; purple means the same *kind* of
  goal. Tap one to see how far along they are and whether they are ahead of you.
- Tapping a landmark opens that stage's narration and its `done / target`.

Companions are placed by the fraction of **their own** quest they have
finished, so a 30-day and a 90-day version of the same goal compare honestly
rather than by raw deed count. Matching is by normalised title first (spacing
and capitals ignored), then by category, and a companion appears once — on
their closest-matching quest. Members who joined before this feature simply do
not appear until their next deed refreshes their snapshot.

The geometry lives in `lib/map.ts` — pure functions, no React and no DOM, so it
renders identically on the server and can be tested directly. The road is a
function of journey progress (`t: 0 → 1`), which means every marker is placed by
the fraction of the quest it belongs to rather than by measuring pixels. In
Arabic the whole map mirrors, so the road runs right to left.

Clustered stumbles alternate sides of the road and step outward in pairs, and
`npm test` proves the furthest-offset marker still lands on the canvas.

### 📖 Wisdom that comes back

A lesson you wrote weeks ago reappears above today's deed, at the moment it
applies again:

```
📖 You learned this 3 weeks ago   from "Read 20 books"
   "I schedule this at 9pm when I'm already empty.
    Move it to the morning."

   Move for 20 minutes. Any movement, no negotiation.

   [⚔️ I did it]  [✍️ Something else]  [🩹 I stumbled]
```

A lesson earns its way back by being about the same fight — same quest, same
kind of goal, or same stage of the journey (`pickEcho` in `lib/journey.ts`). A
lesson from an unrelated goal at an unrelated stage stays silent, because that
is noise, not memory. Among equally relevant lessons the pick is seeded by
quest + date: it holds still all day, and rotates tomorrow instead of nagging
you with the same note forever.

Relative dates are bucketed rather than formatted, because Arabic has a dual
form — two days is **يومين**, not *2 أيام*, and the same goes for weeks and
months.

### Two currencies

- **⚡ XP** — earned by doing the deed. Streak bonus every 3 days (capped),
  plus your archetype's perk. 15 levels from *Wanderer of the Ordinary World*
  to *The Eternal*.
- **📖 Wisdom** — earned by **failing honestly**. Tap *"I stumbled"*, write what
  the day taught you, and the entry becomes a scroll in your Hall. **Your streak
  survives a logged stumble** — it only dies if you disappear entirely.

That last rule is the whole design thesis: the app is built so the day you fail
is still a day you come back.

### Archetypes

Pick how you actually win. Each changes where your XP comes from.

| | Perk |
|---|---|
| ⚔️ Warrior | +15% XP on Ordeal deeds |
| 📜 Sage | +50% Wisdom from stumbles |
| 🏹 Ranger | Streak bonuses count double |
| ⚙️ Artificer | +15% XP on Mentor deeds |
| 🎻 Bard | +10% XP while in a Fellowship |

### 15 badges

Bronze → Silver → Gold → Mythic. Some reward winning (*Dragonslayer*,
*Bearer of the Elixir*), some reward losing well (*First Scar*,
*Scholar of Falls*, *Unbreakable* — return the day after a stumble, five times).

### 🤝 Fellowships — the group journey

Found a company, get a six-letter code, send it to your friends. Everyone keeps
their own quests but shares one standings board, with three crowns:

- 👑 **Hero of the Week** — most XP
- 🔥 **Flame Keeper** — longest streak
- 📖 **Sage of the Company** — most wisdom

---

## ✨ Motion & interaction

Everything below is hand-built CSS and small React hooks — **no animation
library**, about +5 kB on first load.

**Feedback that lands where you clicked.** Buttons ripple from the pointer,
press in, and fire a short haptic tap on devices that support it. Panels carry a
light that tracks the cursor across them (`--mx`/`--my` → a radial gradient), and
lift on hover.

**The deed card pays you visibly.** Marking a deed done fires a ring of sparks
from the centre, floats a `+25 XP` off the card in the current stage's colour,
and buzzes. Every number that changes — XP, streak, wisdom — counts up to its
new value instead of snapping.

**Level-ups stop the room.** Reaching a level or finishing a journey promotes
the corner toast to a full-screen moment: canvas confetti, an expanding halo, a
crest that overshoots and settles. Everything else stays a toast — and toasts
now carry a countdown bar that **pauses while you hover**, so a badge can't
vanish mid-read.

**The interface breathes.** Embers drift up behind the app and the background
gradients parallax under the pointer. The streak flame grows and glows hotter
the longer your streak runs. The header condenses once you scroll. Sections fade
up as they enter the viewport, staggered so a grid arrives as a wave.

**The landing page demos itself.** The five stages are a strip that walks itself
forward every 3.6s and hands control to you the moment you touch it — the active
stage expands and its narration swaps in.

**Progress is circular where it should be.** Rings show today's completion, each
quest's percentage, and level progress. On a quest's journey map the spine fills
to exactly how far you have walked, and the current stage pulses a halo.

**The Hall is browsable.** Filter badges by tier or by earned; locked ones
wiggle when you poke them.

`prefers-reduced-motion` is honoured throughout — the CSS neutralises animation
globally, and the JS layer checks it too, so confetti, embers and sparks simply
never mount.

---

## 🌍 Arabic & RTL

Tap **EN / ع** in the header. The whole app flips — layout, fonts, and every
string, including the daily deeds.

**What's translated.** All 212 interface strings plus 87 game-content strings:
the five stage names and their narration, 15 level titles, 5 archetypes and
their perks, 15 badges, 6 quest categories with their dragons, and all 52 daily
deed templates. Nothing falls back to English.

**How it works.**

- `lib/i18n.ts` holds interface copy as `{ en, ar }` pairs behind
  `t("dash.todayTitle")`, with `{placeholder}` interpolation.
- Game content lives in `lib/journey.ts` as the same `Localized` pairs, read
  with `tl(stage.name)` — so the engine stays one source of truth rather than
  two parallel data sets.
- `components/language-provider.tsx` stores the choice, and sets `lang` + `dir`
  on `<html>`.

**No flash of the wrong language.** An inline script in `app/layout.tsx` applies
the stored language to `<html>` before first paint. React still renders `en` on
the server and for the first client render — so hydration matches — then a
*layout* effect (not a passive one) swaps in the stored language before the
browser paints.

**RTL details that actually matter:**

- Every directional utility is logical: `ms-`/`me-`, `ps-`/`pe-`,
  `start-`/`end-`, `border-s-`, `text-start`. Nothing uses `left`/`right`, so
  the five-stage timeline, the toast slide-in and the deed card's glow all
  mirror correctly.
- **`letter-spacing` is neutralised for Arabic** (`globals.css`). Tracking pulls
  apart letters that must stay joined — it does not just look wrong, it breaks
  the script. `.latin` opts an element back in for things like the fellowship
  code.
- Arrows are rendered as a flipping `<Arrow />` component, not baked into the
  copy. A `←` inside a translated string gets bidi-reordered to the correct
  side while still pointing the wrong way.
- Fonts swap by redefining two CSS variables under `html[lang="ar"]`: **Amiri**
  for display (a manuscript serif — the Cinzel of Arabic) and **Cairo** for UI.
  Because every utility resolves `var(--font-sans)` at the use site, that single
  swap re-skins the entire app.
- Tailwind compiles logical properties to `:lang()`-based selectors, so the
  `lang` attribute must be set, not just `dir`. Both are.

`npm test` guards the translations: it fails if any string is missing in either
language, if a translation was left identical to its English source, or if a
translated string drops a `{placeholder}` its English source uses. That last
check already caught one real bug.

> One deliberate exception: a deed is stored in the chronicle with the wording
> it had when you logged it. Switching language translates the app, not your
> history — old entries stay in the language you wrote them.

---

## Going to production

**Full walkthrough: [SETUP.md](./SETUP.md)** — ten minutes, eight steps, with an
end-to-end checklist.

The short version: create a Firebase project, enable **Anonymous + Google**
sign-in, create Firestore, paste six keys into `.env.local`, and
`firebase deploy --only firestore:rules`. The header badge flips from
`💾 local save` to `☁️ firebase` when it is live.

### Sign in / sign up

Full write-up: **[SECURITY.md](./SECURITY.md)**.

**An account is required to play** — email + password at `/auth`. That is the
only method: no Google, no phone, no guest path: every route that touches a chronicle sits behind
`<AuthGate>`, and the client never mints a session of its own.

- **Legacy guest sessions upgrade cleanly.** Anyone holding a session from
  before accounts were required signs up via `linkWithCredential` rather than
  creating a second user, so the uid does not change and a week of deeds
  survives.
- **Password policy follows NIST SP 800-63B**: minimum 12 characters, and that
  is the *only* hard rule. No composition requirements, no expiry, paste allowed,
  spaces allowed, non-Latin allowed. Screening is done on reductions of the
  password, so `password1234` and `p4ssw0rd1234` are both caught.
- **No account enumeration.** Every sign-in failure collapses to one message,
  and a password reset reports success even for an unknown address. A test
  asserts the four distinct Firebase error codes map to the *same* string.
- **Email verification** on sign-up, resendable from the Hall, never required
  to play.
- **Account deletion** erases the chronicle *before* the auth user — the other
  order would leave the rules denying access to orphaned data.

### What else is production-grade
- **Live fellowships.** The fellowship document is streamed with `onSnapshot`,
  so companions move along your journey map as they walk, without a reload.
- **Offline-tolerant.** Firestore runs with a persistent on-disk cache and
  multi-tab coordination; long polling is auto-detected for networks that break
  the streaming transport. Log a deed on a train, it lands when you resurface.
- **One deed per quest per day, by construction.** Deed ids are
  `{questId}__{day}`, so a double tap or a second device overwrites rather than
  forking the chronicle.
- **Failures are visible.** Writes no longer fail silently — a failed save
  raises a red toast that stays 14 seconds, and the header shows an offline
  state.
- **Invites are one tap.** `/fellowship?join=CODE` pre-fills and explains
  itself; the share button uses the native share sheet where it exists and
  falls back to the clipboard. Pasting the whole URL into the code field works.
- **The practice rivals disappear.** Lyra, Kade, Nour and Teo are seeded only by
  the local backend, so a real fellowship shows only real people.

### Security rules

`firestore.rules` is validated, not just scoped: a chronicle is readable and
writable only by its owner; hero names, quest lengths, deed text and XP have
enforced bounds; a fellowship founder can only place themselves in the company;
and a member can edit **only their own entry** in the members map, capped at 50
members.

What the rules cannot do is prove a score was *earned* — XP is computed on the
client. `SETUP.md` explains the Cloud Function path if you need authoritative
scoring, and the code is already shaped for it: every reward is computed in one
place, `applyOutcome`.

### Data layout

```
heroes/{uid}                    → Hero (xp, wisdom, streak, badges, fellowshipCode)
heroes/{uid}/quests/{questId}   → Quest
heroes/{uid}/deeds/{deedId}     → Deed (triumph or wisdom lesson)
fellowships/{CODE}              → Fellowship, members kept as a map so the
                                  leaderboard AND everyone's position on the
                                  journey map are a single read
```

Each member carries a trimmed copy of up to six active quests (title, category,
deeds done, length, current stage). That denormalisation is what lets the
journey map show your companions without a read per member.

`firestore.rules` locks each chronicle to its owner, and lets a fellowship member
edit **only their own entry** in the members map — so nobody can inflate their XP
or kick a rival off the board.

---

## How it's put together

```
lib/i18n.ts           every interface string, in both languages
lib/map.ts            journey-map geometry: the road, landmarks, marker lanes
lib/journey.ts        the whole game engine — stages, XP curve, deed templates,
                      archetype perks, badge conditions. Pure functions, no React.
lib/backend.ts        one storage interface…
lib/local-backend.ts  …implemented against localStorage
lib/firebase-backend.ts  …and against Firestore
lib/store.ts          picks one at runtime based on whether env vars exist

lib/auth.ts           password policy + enumeration-safe error mapping
firestore.rules       validated, per-owner security rules — deploy these
SETUP.md              the ten-minute path from this repo to a live product
SECURITY.md           the policy, the console settings, and the known limits

components/journey-map.tsx    the interactive map: road, landmarks, markers
components/motion.tsx         Reveal, CountUp, Ring, SparkBurst, haptics
components/celebration.tsx    full-screen level-up + canvas confetti
components/embers.tsx         ambient particles + pointer parallax
components/language-provider.tsx  language state, t()/tl(), the EN/ع toggle
components/game-provider.tsx  all state + actions; XP, streaks, level-ups and
                              badge unlocks resolve in one place (applyOutcome)
components/deed-card.tsx      today's deed: do it / do something else / stumble
components/shell.tsx          header, XP bar, nav
app/(game)/…                  dashboard, quests, quest detail, fellowship, hall
```

The engine is deliberately React-free so `npm test` can exercise it directly in
Node: stage plans always sum to the quest length, levels never go backwards,
deeds are deterministic per day *and draw the same pool index in both
languages*, every badge is reachable, fellowship codes avoid look-alike
characters, and every string exists in English and Arabic.

---

## Ideas worth building next

- **Push notifications** for the daily deed (Firebase Cloud Messaging).
- **Weekly reset** on the Fellowship board so "Hero of the Week" is genuinely weekly.
- **AI-written deeds** — swap the template pool in `deedForDay` for a Claude call
  that reads the goal and the last few chronicle entries.
- **The Dragon speaks** — each category already has a named dragon that never
  says a word. Let it taunt you on a stumble and concede after the Ordeal.
- **The sealed letter** — write to your future self at The Mentor stage; it
  opens on the completion screen, inside the confetti.
- **The Shadow** — race your own past pace, replayed from `deeds` timestamps.
- **Fellowship raids** — a shared enemy so strong members pull weak ones up
  instead of lapping them.
- **Live companion positions** — companion markers update on read; a Firestore
  `onSnapshot` listener would make the road move while you watch it.
- **Shareable journey card** — export the five-stage map as an image.
- **More languages** — the hard part is done. `Lang` is a union type and
  `Localized` is a two-key object; adding a third locale is a type error the
  compiler will walk you through, and `npm test` will tell you what is missing.
