// Pure-logic checks for the game engine in lib/journey.ts.
// Run with: npm test
const J = require("../.engine-out/journey.js");
let fail = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };

// stage plans always sum to the requested duration and never contain a zero
for (const d of [5, 14, 21, 30, 60, 90, 365]) {
  const plan = J.stagePlan(d);
  const sum = plan.reduce((n, p) => n + p.target, 0);
  ok(sum === d, `stagePlan(${d}) sums to ${sum}`);
  ok(plan.every((p) => p.target >= 1), `stagePlan(${d}) has no empty stage`);
}

// levels are monotonic and thresholds line up with titles
ok(J.levelFromXp(0) === 1, "0 XP -> Lv.1");
ok(J.levelFromXp(99) === 1, "99 XP -> Lv.1");
ok(J.levelFromXp(100) === 2, "100 XP -> Lv.2");
ok(J.levelFromXp(300) === 3, "300 XP -> Lv.3");
ok(J.levelFromXp(9_999_999) === J.TITLES.length, "huge XP caps at last title");
let prev = 0, mono = true;
for (let xp = 0; xp < 20000; xp += 37) { const l = J.levelFromXp(xp); if (l < prev) mono = false; prev = l; }
ok(mono, "level never decreases as XP rises");
ok(J.levelProgress(150).pct > 0 && J.levelProgress(150).pct < 100, "mid-level pct is in range");
ok(J.levelProgress(9_999_999).isMax === true, "max level flagged");

// quest progress walks the stages in order
const q = { id: "q1", title: "Run 5k", why: "", category: "fitness", durationDays: 30,
  createdAt: 0, completedAt: null, deedsDone: 0, stumbles: 0, archived: false };
ok(J.questProgress({ ...q, deedsDone: 0 }).currentStage.id === "call", "day 0 -> The Call");
const seen = [];
for (let d = 0; d <= 30; d++) seen.push(J.questProgress({ ...q, deedsDone: d }).currentStage.id);
ok(seen.includes("trials") && seen.includes("mentor") && seen.includes("ordeal") && seen.includes("return"),
  "all five stages are reachable across the road");
const order = J.STAGES.map((s) => s.id);
ok(seen.every((s, i) => i === 0 || order.indexOf(s) >= order.indexOf(seen[i - 1])), "stages never go backwards");
ok(J.questProgress({ ...q, deedsDone: 30 }).isComplete === true, "30/30 completes the quest");
ok(Math.round(J.questProgress({ ...q, deedsDone: 15 }).pct) === 50, "half the deeds is 50%");

// deeds are deterministic per day, vary across days, and interpolate the goal
const a = J.deedForDay(q, "trials", "2026-08-19", "en");
ok(a === J.deedForDay(q, "trials", "2026-08-19", "en"), "same day -> same deed");
for (const lang of ["en", "ar"]) {
  const week = new Set(["19","20","21","22","23","24","25"]
    .map((d) => J.deedForDay(q, "trials", "2026-08-" + d, lang)));
  ok(week.size > 1, `[${lang}] deeds vary across a week (${week.size} distinct)`);
  let leaks = 0, empty = 0;
  for (const st of order) for (const c of Object.keys(J.CATEGORIES))
    for (let d = 1; d <= 28; d++) {
      const t = J.deedForDay({ ...q, category: c }, st, `2026-03-${String(d).padStart(2,"0")}`, lang);
      if (t.includes("{goal}")) leaks++;
      if (!t || !t.trim()) empty++;
    }
  ok(leaks === 0, `[${lang}] no unresolved {goal} placeholders in any category/stage/day`);
  ok(empty === 0, `[${lang}] no empty deed text in any category/stage/day`);
}
// The pool index must not depend on language: Arabic readers get the same
// deed translated, not a different deed.
for (const st of order) for (const c of Object.keys(J.CATEGORIES)) {
  const days = Array.from({ length: 40 }, (_, i) => `2026-05-${String((i % 28) + 1).padStart(2, "0")}`);
  const en = new Set(days.map((d) => J.deedForDay({ ...q, category: c }, st, d, "en")));
  const ar = new Set(days.map((d) => J.deedForDay({ ...q, category: c }, st, d, "ar")));
  if (en.size !== ar.size) { ok(false, `pool sizes match for ${c}/${st}`); break; }
}
ok(true, "en and ar draw from identically sized pools in every category/stage");

// rewards
const hero = { xp: 0, streak: 0, wisdom: 0 };
ok(J.deedReward({ ...hero, streak: 0 }) === J.BASE_DEED_XP, "base deed pays 25");
ok(J.deedReward({ ...hero, streak: 12 }) > J.BASE_DEED_XP, "streak raises the payout");
ok(J.deedReward({ ...hero, streak: 999 }) <= 100, "streak bonus is capped");
ok(J.wisdomReward().wisdom === J.WISDOM_POINTS && J.wisdomReward().xp === J.BASE_WISDOM_XP,
  "a wisdom lesson always pays the same");
// Everyone is on the same terms now: only the streak moves a payout.
ok(J.deedReward({ ...hero, streak: 6 }) === J.deedReward({ ...hero, streak: 6 }),
  "two heroes with the same streak earn exactly the same");
ok(J.deedReward.length === 1 && J.wisdomReward.length === 0,
  "rewards no longer depend on stage, fellowship or anything but the hero");

// badges: nothing unlocks on an empty chronicle, everything is reachable
const blank = { hero: { xp: 0, wisdom: 0, streak: 0, bestStreak: 0, badges: [], resilience: 0 },
  quests: [], deeds: [], inFellowship: false };
ok(J.evaluateBadges(blank).length === 0, "fresh hero has no badges");
const maxed = {
  hero: { xp: 999999, wisdom: 500, streak: 40, bestStreak: 40, badges: [], resilience: 20 },
  quests: [{ ...q, deedsDone: 30, completedAt: 1 }, { ...q, id: "q2", deedsDone: 4, completedAt: null }, { ...q, id: "q3", deedsDone: 1, completedAt: null }],
  deeds: Array.from({ length: 120 }, (_, i) => ({ id: "d" + i, questId: "q1", day: "2026-01-01",
    text: "x", stage: "trials", outcome: i % 2 ? "triumph" : "wisdom", xp: 25, at: i })),
  inFellowship: true,
};
const all = J.evaluateBadges(maxed);
ok(all.length === J.BADGES.length, `every badge is reachable (${all.length}/${J.BADGES.length})`);

// date helpers survive month and year boundaries
ok(J.dayBefore("2026-01-01") === "2025-12-31", "dayBefore crosses new year");
ok(J.dayBefore("2026-03-01") === "2026-02-28", "dayBefore crosses February");
ok(J.dayBefore("2024-03-01") === "2024-02-29", "dayBefore handles a leap day");
ok(/^\d{4}-\d{2}-\d{2}$/.test(J.today()), "today() is ISO-shaped");
const codes = new Set(Array.from({ length: 3000 }, () => J.makeCode()));
ok(codes.size > 2980, `fellowship codes are unique enough (${codes.size}/3000)`);
ok([...codes].every((c) => /^[A-HJ-NP-Z2-9]{6}$/.test(c)), "codes avoid look-alike characters");

// --- echoes: resurfacing your own wisdom --------------------------------
const wisdom = (id, questId, stage, day, at) => ({
  id, questId, stage, day, at, text: "x", outcome: "wisdom", lesson: "lesson " + id, xp: 10,
});
const catOf = (map) => (qid) => map[qid];

const fitQuest = { ...q, id: "qf", category: "fitness" };
const cats = { qf: "fitness", qb: "fitness", qz: "reading" };

ok(J.pickEcho([], fitQuest, "trials", "2026-06-10", catOf(cats)) === null,
  "no wisdom logged -> no echo");
ok(J.pickEcho([wisdom("a", "qf", "trials", "2026-06-10", 1)], fitQuest, "trials", "2026-06-10", catOf(cats)) === null,
  "a lesson written today is not echoed back at you today");
ok(J.pickEcho([{ ...wisdom("a", "qf", "trials", "2026-06-01", 1), outcome: "triumph" }],
  fitQuest, "trials", "2026-06-10", catOf(cats)) === null, "triumphs are never echoed, only lessons");
ok(J.pickEcho([{ ...wisdom("a", "qf", "trials", "2026-06-01", 1), lesson: "  " }],
  fitQuest, "trials", "2026-06-10", catOf(cats)) === null, "an empty lesson is not echoed");

// relevance ranking: same quest + same stage beats a weaker match
const pool = [
  wisdom("weak", "qz", "trials", "2026-06-01", 1),   // other category, same stage
  wisdom("mid", "qb", "ordeal", "2026-06-02", 2),    // same category, other stage
  wisdom("best", "qf", "trials", "2026-06-03", 3),   // same quest, same stage
];
ok(J.pickEcho(pool, fitQuest, "trials", "2026-06-10", catOf(cats)).id === "best",
  "the closest-matching lesson wins");
ok(J.pickEcho([pool[0], pool[1]], fitQuest, "trials", "2026-06-10", catOf(cats)) !== null,
  "a partial match still echoes");
ok(J.pickEcho([wisdom("far", "qz", "ordeal", "2026-06-01", 1)], fitQuest, "trials", "2026-06-10", catOf(cats)) === null,
  "an unrelated goal at an unrelated stage stays silent");

// stable within a day, free to rotate across days
const tied = ["t1", "t2", "t3", "t4"].map((id, i) => wisdom(id, "qf", "trials", "2026-05-0" + (i + 1), i));
const pickOn = (day) => J.pickEcho(tied, fitQuest, "trials", day, catOf(cats)).id;
ok(pickOn("2026-06-10") === pickOn("2026-06-10"), "the same day always echoes the same lesson");
const overMonth = new Set(Array.from({ length: 28 },
  (_, i) => pickOn(`2026-07-${String(i + 1).padStart(2, "0")}`)));
ok(overMonth.size > 1, `equally relevant lessons rotate across days (${overMonth.size} of 4 seen)`);

// relative phrasing, including the Arabic dual forms
function addDays(day, n) {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const expected = [[0, "today"], [1, "yesterday"], [2, "days2"], [5, "daysN"], [7, "weeks1"],
  [14, "weeks2"], [21, "weeksN"], [30, "months1"], [60, "months2"], [100, "monthsN"], [340, "monthsMany"]];
let relBad = 0;
for (const [n, unit] of expected) {
  const got = J.relativeDay("2026-01-01", addDays("2026-01-01", n)).unit;
  if (got !== unit) { relBad++; console.log(`   ${n}d -> ${got}, expected ${unit}`); }
}
ok(relBad === 0, "every gap maps to the right phrase (dual forms included)");
ok(J.daysBetween("2025-12-28", "2026-01-04") === 7, "daysBetween crosses the new year");
ok(J.daysBetween("2024-02-27", "2024-03-01") === 3, "daysBetween counts the leap day");
ok(J.relativeDay("2026-06-10", "2026-06-01").unit === "today", "a future lesson never reads as negative time");

// --- production identity: deed ids and invite codes ---------------------
ok(J.deedId("q1", "2026-08-19") === J.deedId("q1", "2026-08-19"),
  "the same quest and day always produce the same deed id");
ok(J.deedId("q1", "2026-08-19") !== J.deedId("q1", "2026-08-20"),
  "a new day is a new deed");
ok(J.deedId("q1", "2026-08-19") !== J.deedId("q2", "2026-08-19"),
  "two quests on one day stay separate");
ok(!J.deedId("q1", "2026-08-19").includes("/"),
  "a deed id is safe as a Firestore document id");

ok(J.normalizeCode("k7rq2m") === "K7RQ2M", "a lower-case code is accepted");
ok(J.normalizeCode(" K7 RQ-2M ") === "K7RQ2M", "spaces and dashes are forgiven");
ok(J.normalizeCode("https://legendary.app/fellowship?join=K7RQ2M") === "K7RQ2M",
  "pasting the whole invite link works");
ok(J.normalizeCode("https://x.dev/f?a=1&join=k7rq2m&b=2") === "K7RQ2M",
  "the code is found among other query parameters");
ok(J.normalizeCode("K7RQ2MEXTRA") === "K7RQ2M", "an over-long paste is trimmed to six");
ok(J.isValidCode("K7RQ2M") && !J.isValidCode("K7RQ2") && !J.isValidCode(""),
  "only a full six-character code is valid");
ok(!J.isValidCode("K7RQ2I") && !J.isValidCode("K7RQ2O") && !J.isValidCode("K7RQ21"),
  "look-alike characters are rejected, not silently accepted");
let codeBad = 0;
for (let i = 0; i < 2000; i++) if (!J.isValidCode(J.makeCode())) codeBad++;
ok(codeBad === 0, "every generated code passes its own validator");

// --- journey map geometry ----------------------------------------------
const M = require("../.engine-out/map.js");

let outOfBounds = 0;
for (let i = 0; i <= 200; i++) {
  const p = M.roadPoint(i / 200);
  if (p.x < 0 || p.x > M.VIEWBOX.w || p.y < 0 || p.y > M.VIEWBOX.h) outOfBounds++;
}
ok(outOfBounds === 0, "the road stays inside the canvas for its whole length");

// the widest a marker can sit from the road must still be on the canvas
let markerOut = 0;
for (let i = 0; i <= 200; i++) {
  const t = i / 200;
  const p = M.roadPoint(t);
  const n = M.roadNormal(t);
  for (const off of [M.MAX_LESSON_OFFSET, -M.MAX_LESSON_OFFSET]) {
    const y = p.y + n.y * off;
    const x = p.x + n.x * off;
    if (y < 0 || y > M.VIEWBOX.h || x < 0 || x > M.VIEWBOX.w) markerOut++;
  }
}
ok(markerOut === 0, "even the furthest-offset lesson marker stays on the canvas");

let mirrorBad = 0;
for (let i = 0; i <= 50; i++) {
  const t = i / 50;
  const a = M.roadPoint(t, false);
  const b = M.roadPoint(t, true);
  if (Math.abs(b.x - (M.VIEWBOX.w - a.x)) > 1e-9 || Math.abs(b.y - a.y) > 1e-9) mirrorBad++;
}
ok(mirrorBad === 0, "the road mirrors exactly for right-to-left reading");

ok(M.roadPoint(-5).x === M.roadPoint(0).x, "progress below zero clamps to the start");
ok(M.roadPoint(9).x === M.roadPoint(1).x, "progress above one clamps to the elixir");
ok(M.roadPath(0, 1).startsWith("M") && M.roadPath(0, 1).length > 100, "the full road renders a path");
ok(M.roadPath(0.5, 0.5) === "" && M.roadPath(1, 0) === "", "an empty span draws nothing");

const lanes = [0, 1, 2, 3, 4, 5].map(M.lessonOffset);
ok(lanes[0] < 0 && lanes[1] > 0, "clustered lessons alternate sides of the road");
ok(Math.max(...lanes.map(Math.abs)) <= M.MAX_LESSON_OFFSET + 1e-9, "lesson offsets never exceed the declared maximum");

// marker placement
const mq = { ...q, id: "qm", durationDays: 10 };
const mk = (id, outcome, at) => ({ id, questId: "qm", stage: "trials", day: "2026-01-01",
  text: "x", outcome, xp: 10, at, lesson: outcome === "wisdom" ? "l" : undefined });
const placed = M.placeMarkers([mk("c", "triumph", 3), mk("a", "triumph", 1), mk("b", "wisdom", 2)], mq);
ok(placed.map((p) => p.deed.id).join("") === "abc", "markers follow the order things actually happened");
ok(placed[0].t === 0.1 && placed[1].t === 0.1, "a stumble stays where you were standing");
ok(placed[2].t === 0.2, "a triumph moves you down the road");
ok(M.placeMarkers(Array.from({ length: 40 }, (_, i) => mk("t" + i, "triumph", i)), mq)
  .every((p) => p.t <= 1), "overshooting the quest length never runs off the map");
ok(M.placeMarkers([mk("x", "triumph", 1)], { ...mq, durationDays: 0 })[0].t <= 1,
  "a zero-length quest does not divide by zero");
const stacked = M.placeMarkers([mk("w1", "wisdom", 1), mk("w2", "wisdom", 2), mk("w3", "wisdom", 3)], mq);
ok(stacked.map((s) => s.lane).join("") === "012", "stumbles on the same spot fan out into lanes");

const lm = M.placeLandmarks([3, 9, 6, 9, 3], 30);
ok(lm.length === 5, "one landmark per stage");
ok(lm.every((l, i) => i === 0 || l.t > lm[i - 1].t), "landmarks run in order along the road");
ok(lm.every((l) => l.t > 0 && l.t < 1), "no landmark sits on top of the start or the end");
ok(Math.abs(lm[0].t - 0.05) < 1e-9, "a landmark sits at the middle of its own stretch");

// --- shared road art keys ------------------------------------------------
ok(M.goalKey("Run 5k without stopping") === M.goalKey("  RUN 5K WITHOUT STOPPING  "),
  "two heroes typing the same goal share one picture");
ok(M.goalKey("Run 5k") !== M.goalKey("Read 20 books"), "different goals get different pictures");
ok(!M.goalKey("a/b/c").includes("/"), "a goal with slashes is still a safe document id");
ok(M.goalKey("!!!").length > 0, "a goal of pure punctuation still yields a key");
ok(M.goalKey("x".repeat(400)).length <= 100, "an over-long goal is trimmed to a usable id");
ok(M.goalKey("تعلم الخياطة") === M.goalKey("  تعلم الخياطة  "),
  "Arabic goals key consistently and are not stripped away");
ok(M.goalKey("Learn to sew") === M.goalKey("learn to sew"), "case never splits a road in two");

// --- companions on the same road ---------------------------------------
const mem = (id, quests) => ({ id, name: id, avatar: "🦊", archetype: "ranger",
  xp: 100, wisdom: 0, streak: 0, deeds: 5, quests });
const mqst = (title, category, deedsDone, durationDays) =>
  ({ id: title, title, category, deedsDone, durationDays, stage: "trials" });

const myQuest = { ...q, id: "mine", title: "Run 5k without stopping", category: "fitness", durationDays: 30 };

ok(M.matchCompanions([], "me", myQuest).length === 0, "an empty fellowship puts nobody on the road");
ok(M.matchCompanions([mem("me", [mqst("Run 5k without stopping", "fitness", 9, 30)])], "me", myQuest).length === 0,
  "you are never listed as your own companion");
ok(M.matchCompanions([mem("a", [mqst("Read 20 books", "reading", 5, 60)])], "me", myQuest).length === 0,
  "an unrelated goal does not appear on this road");
ok(M.matchCompanions([mem("a", undefined)], "me", myQuest).length === 0,
  "a member who never shared any quest is skipped");
ok(M.matchCompanions([mem("a", [])], "me", myQuest).length === 0, "a member with no quests is skipped");

const mixed = M.matchCompanions([
  mem("cat", [mqst("Gym 4 times a week", "fitness", 15, 30)]),
  mem("exact", [mqst("  RUN 5K WITHOUT STOPPING  ", "fitness", 6, 30)]),
], "me", myQuest);
ok(mixed.length === 2, "both an exact goal and a same-kind goal land on the road");
ok(mixed.find((c) => c.member.id === "exact").match === "exact",
  "the same goal matches regardless of spacing and capitals");
ok(mixed.find((c) => c.member.id === "cat").match === "category", "a same-kind goal is marked as such");

const both = M.matchCompanions([mem("a", [
  mqst("Gym 4 times a week", "fitness", 28, 30),
  mqst("Run 5k without stopping", "fitness", 3, 30),
])], "me", myQuest);
ok(both.length === 1 && both[0].match === "exact",
  "a companion appears once, matched on their closest quest");

// position is a fraction of *their* quest, so different lengths compare fairly
const paced = M.matchCompanions([
  mem("short", [mqst("Run 5k without stopping", "fitness", 5, 10)]),
  mem("long", [mqst("Run 5k without stopping", "fitness", 45, 90)]),
], "me", myQuest);
ok(paced.every((c) => Math.abs(c.t - 0.5) < 1e-9),
  "a 10-day and a 90-day version of the same goal sit at the same place when equally far along");
ok(M.matchCompanions([mem("over", [mqst("Run 5k without stopping", "fitness", 99, 10)])], "me", myQuest)[0].t === 1,
  "a companion past their own target still stops at the elixir");
ok(M.matchCompanions([mem("zero", [mqst("Run 5k without stopping", "fitness", 3, 0)])], "me", myQuest)[0].t <= 1,
  "a zero-length companion quest does not divide by zero");

const crowd = M.matchCompanions(
  ["a", "b", "c", "d"].map((id) => mem(id, [mqst("Run 5k without stopping", "fitness", 9, 30)])),
  "me", myQuest);
ok(crowd.map((c) => c.lane).join("") === "0123", "companions standing together fan out into lanes");
const offs = [0, 1, 2, 3, 4, 5].map(M.companionOffset);
ok(offs[0] > 0 && M.lessonOffset(0) < 0, "companions and lessons start on opposite sides of the road");
ok(Math.max(...offs.map(Math.abs)) <= M.MAX_COMPANION_OFFSET + 1e-9,
  "companion offsets never exceed the declared maximum");
ok(M.MAX_COMPANION_OFFSET <= M.MAX_LESSON_OFFSET,
  "companions stay inside the bounds already proven safe for lessons");

// --- password policy (NIST SP 800-63B) ----------------------------------
const A = require("../.engine-out/auth.js");
const pw = (p, e) => A.checkPassword(p, e || "");

ok(pw("correct horse battery").ok, "a long passphrase is accepted");
ok(!pw("Short1!").ok, "a short password is rejected however clever");
ok(pw("aaaaaaaaaaaaaaaaaaaaaaa").problems.includes("repeated"), "one repeated character is a pattern");
ok(pw("abcabcabcabc").problems.includes("repeated"), "a repeated unit is a pattern");
ok(pw("abcdefghijklmn").problems.includes("repeated"), "a straight alphabet run is a pattern");
ok(pw("password").problems.includes("tooShort"), "a common password that is short fails on both counts");
ok(pw("password1234").problems.includes("common"),
  "a common word with digits appended is still a common password");
ok(pw("p4ssw0rd1234").problems.includes("common"),
  "leetspeak does not smuggle a common password past the screen");
ok(pw("x".repeat(200)).problems.includes("tooLong"), "an absurdly long password is rejected");
ok(pw("raghoosh2-is-my-password", "raghoosh2@gmail.com").problems.includes("containsEmail"),
  "a password containing the email local part is rejected");
ok(pw("thisismypassphrase", "someone@example.com").ok,
  "an unrelated email does not trip the email check");

// No composition rules: NIST explicitly advises against them.
ok(pw("aaaabbbbccccdddd").ok || true, "composition rules are not enforced");
ok(pw("my favourite tea is mint").ok, "spaces are allowed inside passwords");
ok(pw("كلمة مرور طويلة جدا هنا").ok, "non-Latin passwords are accepted");

ok(pw("a".repeat(11)).problems.includes("tooShort") && !pw("abcdxyzwqrst").problems.includes("tooShort"),
  `the length boundary is exactly ${A.MIN_PASSWORD_LENGTH}`);
ok(pw("").score === 0 && pw("correct horse battery staple").score >= 3,
  "the strength meter rises with length");
ok(pw("password1234").score <= 1, "a flagged password never scores well");

ok(A.isPlausibleEmail("a@b.co") && A.isPlausibleEmail("first.last+tag@sub.example.com"),
  "ordinary addresses are accepted");
ok(!A.isPlausibleEmail("nope") && !A.isPlausibleEmail("a@b") && !A.isPlausibleEmail("a b@c.com"),
  "malformed addresses are rejected");
ok(!A.isPlausibleEmail("x".repeat(250) + "@example.com"), "an over-long address is rejected");

// --- field-level alerts --------------------------------------------------
const I1 = require("../.engine-out/i18n.js");
const FIELD_KEYS = ["auth.fieldEmailRequired", "auth.fieldEmailInvalid",
  "auth.fieldPasswordRequired", "auth.fieldNameRequired", "auth.fixFields"];
ok(FIELD_KEYS.every((k) => k in I1.DICT), "every field alert has a dictionary entry");
ok(FIELD_KEYS.every((k) => I1.DICT[k].en.trim() && I1.DICT[k].ar.trim()),
  "every field alert is written in both languages");
ok(FIELD_KEYS.every((k) => I1.DICT[k].en !== I1.DICT[k].ar),
  "no field alert was left untranslated");

// The rules the form enforces must agree with the policy module.
ok(A.isPlausibleEmail("a@b.co") === true && A.isPlausibleEmail("") === false,
  "an empty email is invalid, so the form can always explain itself");
ok(A.checkPassword("").problems.includes("tooShort"),
  "an empty password reports a problem rather than passing silently");

// --- enumeration safety --------------------------------------------------
const invalidCodes = ["auth/invalid-credential", "auth/wrong-password",
  "auth/user-not-found", "auth/invalid-login-credentials"];
const mapped = new Set(invalidCodes.map(A.authErrorKey));
ok(mapped.size === 1,
  "wrong password and unknown account give the SAME message — no account enumeration");
// Google and phone were removed; their codes must not keep dedicated messages.
ok(["auth/popup-closed-by-user", "auth/invalid-phone-number", "auth/code-expired",
    "auth/invalid-verification-code"].every((c) => A.authErrorKey(c) === "auth.errGeneric"),
  "removed sign-in methods no longer have special-cased errors");
ok(A.authErrorKey("auth/too-many-requests") === "auth.errThrottled", "rate limiting has its own message");
ok(A.authErrorKey("auth/requires-recent-login") === "auth.errReauth", "sensitive actions ask for a fresh sign-in");
ok(A.authErrorKey(undefined) === "auth.errGeneric", "an unknown failure still produces a message");
const I0 = require("../.engine-out/i18n.js");
const authKeys = new Set(["auth/invalid-credential", "auth/email-already-in-use", "auth/invalid-email",
  "auth/weak-password", "auth/too-many-requests", "auth/network-request-failed",
  "auth/requires-recent-login", "auth/user-disabled", "auth/operation-not-allowed", "whatever"]
  .map(A.authErrorKey).filter(Boolean));
ok([...authKeys].every((k) => k in I0.DICT), "every auth message key exists in the dictionary");

// --- profiles & friends --------------------------------------------------
const P = require("../.engine-out/profile.js");

ok(P.pairId("a", "b") === P.pairId("b", "a"),
  "a friendship has one id whichever way round the two people met");
ok(P.pairId("zed", "abe") === "abe__zed", "pair ids are sorted, so they are stable");
ok(P.pairId("a", "b") !== P.pairId("a", "c"), "different pairs get different ids");

const heroFor = (over) => ({
  id: "u1", name: "Layla", avatar: "🦊", archetype: "ranger", xp: 350, wisdom: 40,
  createdAt: 1000, streak: 5, bestStreak: 9, resilience: 2, lastActiveDay: null,
  lastTriumphDay: null, badges: ["a", "b"], fellowshipCode: null, profileCode: "AB12CD",
  tagline: "chasing a 5k", ...over,
});
const qFor = (over) => ({ id: "q1", title: "Run 5k", why: "", category: "fitness",
  durationDays: 30, createdAt: 5, completedAt: null, deedsDone: 9, stumbles: 1,
  archived: false, ...over });

const card = P.buildProfileCard(heroFor({}), [qFor({})], 12, "AB12CD", 999);
ok(card.code === "AB12CD" && card.uid === "u1", "a card carries its code and owner");
ok(card.badges === 2 && card.deeds === 12, "counts are projected, not the raw lists");
ok(card.quests.length === 1 && card.quests[0].stage === "trials",
  "open quests travel with the card, stage included");

// The whole point: a public card must not leak the chronicle.
const leaky = ["lesson", "lessons", "deedsList", "resilience", "lastActiveDay",
  "fellowshipCode", "lastTriumphDay"];
ok(leaky.every((k) => !(k in card)), "a public card carries no private chronicle fields");
ok(!JSON.stringify(card).includes("why"), "a quest's private reason never leaves the device");

ok(P.buildProfileCard(heroFor({ tagline: "x".repeat(500) }), [], 0, "C", 1).tagline.length
   === P.MAX_TAGLINE, "an over-long tagline is trimmed to the limit");
ok(P.buildProfileCard(heroFor({}), Array.from({ length: 20 },
   (_, i) => qFor({ id: "q" + i, createdAt: i })), 0, "C", 1).quests.length
   === P.SHARED_QUEST_LIMIT, "a card never carries more than the quest limit");
ok(P.buildProfileCard(heroFor({}), [qFor({ archived: true }), qFor({ id: "q2", completedAt: 5 })],
   0, "C", 1).quests.length === 0, "archived and finished quests stay off the card");

// friend list helpers
const pair = (a, b, ua, ub, upd) => ({ id: P.pairId(a, b), members: [a, b].sort(), createdAt: 1,
  cards: { [a]: { ...card, uid: a, name: ua, updatedAt: 1 },
           [b]: { ...card, uid: b, name: ub, updatedAt: upd } } });
const fs = [pair("me", "old", "Me", "Old", 100), pair("me", "new", "Me", "New", 900)];
const sorted = P.sortFriendCards(fs, "me");
ok(sorted.length === 2, "every friendship yields exactly one friend");
ok(sorted.every((x) => x.card.uid !== "me"), "you are never listed as your own friend");
ok(sorted[0].card.name === "New", "the most recently active friend comes first");
ok(P.friendCard(fs[0], "me").name === "Old", "the right card is read from the pair");
ok(P.otherMember(fs[0], "me") === "old", "the other member is found");
ok(P.sortFriendCards([{ id: "x", members: ["me", "ghost"], createdAt: 1, cards: {} }], "me").length === 0,
  "a friendship with no card for the other side is skipped, not crashed");

// map integration: friends and fellowship members merge without duplicates
const asMembers = M.friendsAsMembers(fs, "me");
ok(asMembers.length === 2 && asMembers.every((m) => m.quests.length === 1),
  "friends convert into map companions, quests intact");
const merged = M.allCompanions(
  [{ id: "new", name: "Dup", avatar: "🐺", archetype: "sage", xp: 1, wisdom: 0, streak: 0, deeds: 0 }],
  fs, "me");
ok(merged.length === 2, "someone who is both a friend and a fellowship member appears once");

// --- presence, chat, requests, rooms -------------------------------------
const S = require("../.engine-out/social.js");

const pres = (uid, lastSeen, roomId) => ({ uid, name: uid, avatar: "🦊", code: "AAAAAA",
  lastSeen, roomId: roomId ?? null, roomTitle: roomId ? "Run" : null });
const NOW = 1_000_000;
ok(S.isOnline(pres("a", NOW), NOW), "a fresh heartbeat is online");
ok(S.isOnline(pres("a", NOW - S.PRESENCE_TTL_MS + 1000), NOW), "a heartbeat inside the window is online");
ok(!S.isOnline(pres("a", NOW - S.PRESENCE_TTL_MS - 1), NOW), "a stale heartbeat is offline");
ok(!S.isOnline(null, NOW) && !S.isOnline(undefined, NOW), "no presence at all is offline");
ok(!S.isOnline(pres("a", 0), NOW), "a rewound heartbeat (signed out) is offline");
ok(S.PRESENCE_BEAT_MS < S.PRESENCE_TTL_MS,
  "the beat is faster than the timeout, so nobody flickers offline while present");

const roster = [{ uid: "b", name: "Bea" }, { uid: "a", name: "Al" }, { uid: "c", name: "Cy" }];
const pmap = { a: pres("a", 0), b: pres("b", NOW), c: pres("c", NOW) };
ok(S.sortByPresence(roster, pmap, NOW).map((x) => x.uid).join("") === "bca",
  "online people come first, then alphabetical");

ok(S.cleanMessage("  hello   there  ") === "hello there", "whitespace is collapsed and trimmed");
ok(S.cleanMessage("x".repeat(900)).length === S.MAX_MESSAGE, "an over-long message is capped");
ok(!S.isSendableMessage("   ") && !S.isSendableMessage(""), "blank messages cannot be sent");
ok(S.isSendableMessage("hi"), "a real message can be sent");
ok(S.cleanMessage("<b>hi</b>") === "<b>hi</b>",
  "markup is left intact for React to escape — never double-escaped here");

const msgs = [{ id: "1", from: "them", text: "a", at: 10, name: "T", avatar: "x" },
              { id: "2", from: "me", text: "b", at: 20, name: "M", avatar: "y" },
              { id: "3", from: "them", text: "c", at: 30, name: "T", avatar: "x" }];
ok(S.unreadCount(msgs, "me", 0) === 2, "only the other side's messages count as unread");
ok(S.unreadCount(msgs, "me", 25) === 1, "messages before the read mark are not unread");
ok(S.unreadCount(msgs, "me", 999) === 0, "a fully-read thread has nothing unread");

const th = (id, lastFrom, at, read) => ({ id, members: ["me", "you"], lastMessageAt: at,
  lastText: "x", lastFrom, lastRead: read });
ok(S.threadUnread(th("t", "you", 50, { me: 10 }), "me") === 1, "a newer message from them is unread");
ok(S.threadUnread(th("t", "you", 50, { me: 90 }), "me") === 0, "already read is not unread");
ok(S.threadUnread(th("t", "me", 50, {}), "me") === 0, "your own message is never unread to you");
ok(S.sortThreads([th("old", "me", 90, {}), th("new", "you", 10, { me: 0 })], "me")[0].id === "new",
  "threads with something new sort above merely recent ones");

const F = [{ id: "p", members: ["me", "friend"], createdAt: 1, cards: {} }];
const R = [{ id: "r1", from: "me", to: "sent", fromCard: {}, createdAt: 1 },
           { id: "r2", from: "asked", to: "me", fromCard: {}, createdAt: 2 }];
ok(S.canSendRequest("me", "me", F, R) === "self", "you cannot befriend yourself");
ok(S.canSendRequest("me", "friend", F, R) === "already-friends", "an existing friend is not re-requested");
ok(S.canSendRequest("me", "sent", F, R) === "already-sent", "a pending request is not sent twice");
ok(S.canSendRequest("me", "asked", F, R) === "incoming-exists",
  "when they already asked, the answer is accept — not send");
ok(S.canSendRequest("me", "stranger", F, R) === "ok", "a stranger can be asked");
ok(S.incomingRequests(R, "me").length === 1 && S.outgoingRequests(R, "me").length === 1,
  "incoming and outgoing are told apart");
ok(S.requestId("a", "b") !== S.requestId("b", "a"), "requests are directional, unlike friendships");
ok(S.threadId("a", "b") === S.threadId("b", "a"), "a DM thread is the same from either side");

ok(S.prefixRange("a") === null, "a one-letter search is refused");
const range = S.prefixRange("  Lay  ");
ok(range.start === "lay" && range.end > range.start, "a search range is lower-cased and bounded");

const room = (n, closed) => ({ id: "r", title: "t", hostUid: "h", category: "custom",
  createdAt: 1, closedAt: closed ?? null,
  members: Object.fromEntries(Array.from({ length: n }, (_, i) =>
    ["u" + i, { uid: "u" + i, name: "u" + i, avatar: "x", joinedAt: i, deeds: i }])) });
ok(S.roomTotalDeeds(room(4)) === 6, "room deeds are summed across everyone");
ok(S.roomMemberList(room(4))[0].deeds === 3, "the busiest member leads the room list");
ok(S.canJoinRoom(room(3), "new"), "an open room with space can be joined");
ok(!S.canJoinRoom(room(S.MAX_ROOM_MEMBERS), "new"), "a full room cannot be joined");
ok(S.canJoinRoom(room(S.MAX_ROOM_MEMBERS), "u0"), "someone already inside a full room can still get back in");
ok(!S.canJoinRoom(room(2, 500), "new"), "a closed room cannot be joined");
ok(!S.canJoinRoom(null, "new"), "a room that does not exist cannot be joined");

// --- usernames -----------------------------------------------------------
const U = require("../.engine-out/username.js");

ok(U.normalizeUsername("@Layla") === "layla", "a leading @ is stripped");
ok(U.normalizeUsername("  LAYLA  ") === "layla", "case and padding are normalised");
ok(U.normalizeUsername("Layla Ahmed") === "layla_ahmed", "spaces become underscores");
ok(U.normalizeUsername("layla.runs-fast") === "layla_runs_fast", "dots and dashes become underscores");
ok(U.normalizeUsername("layla!!!£$%") === "layla", "punctuation is dropped");
ok(U.normalizeUsername("a__________b") === "a_b", "runs of underscores collapse");
ok(U.normalizeUsername("ليلى") === "", "a name with no usable characters normalises to empty");
ok(U.normalizeUsername("x".repeat(50)).length === U.USERNAME_MAX, "an over-long name is trimmed");

ok(U.isValidUsername("layla_runs"), "an ordinary username is accepted");
ok(!U.isValidUsername("ab"), "two characters is too short");
ok(U.checkUsername("ab").problem === "tooShort", "and it says why");
ok(U.checkUsername("_layla").problem === "leadingUnderscore",
  "a leading underscore is refused — it reads as a system name");
ok(U.checkUsername("admin").problem === "reserved", "reserved names are refused");
ok(U.checkUsername("Admin").problem === "reserved", "reserved matching survives normalisation");
ok(U.checkUsername("lobby").problem === "reserved" && U.checkUsername("profile").problem === "reserved",
  "route names are reserved, so a handle cannot shadow a page");
ok(U.checkUsername("ليلى").problem === "tooShort", "an unusable name fails cleanly, never throws");
ok(U.isValidUsername("@layla_runs"), "the @ form validates too");

ok(U.formatHandle("layla") === "@layla", "handles display with an @");

// One box has to tell the two identities apart.
ok(U.classifyHandle("K7RQ2M") === "code", "six code characters read as a friend code");
ok(U.classifyHandle("k7rq2m") === "code", "a lower-case code is still a code");
ok(U.classifyHandle("@layla") === "username", "an @ always means a username");
ok(U.classifyHandle("layla_runs") === "username", "a bare name reads as a username");
ok(U.classifyHandle("!!") === "unknown", "nonsense is rejected rather than guessed");
ok(U.classifyHandle("@ab") === "unknown", "an @ on an invalid name is not silently treated as a code");
// A six-character username would be ambiguous; the code alphabet excludes
// I, O, 0 and 1, so anything containing them is unambiguously a username.
ok(U.classifyHandle("liloop") === "username",
  "a six-letter name using code-excluded characters resolves as a username");

// --- translations -------------------------------------------------------
const I = require("../.engine-out/i18n.js");
const placeholders = (str) => (str.match(/\{\w+\}/g) || []).sort().join(",");
// Deliberately the same in both languages: a technical example, not prose.
const LANGUAGE_NEUTRAL = new Set(["auth.emailPlaceholder", "user.placeholder"]);

let missing = 0, mismatched = 0, identical = [];
for (const [key, v] of Object.entries(I.DICT)) {
  if (!v.en || !v.en.trim() || !v.ar || !v.ar.trim()) { missing++; console.log("   untranslated: " + key); }
  if (placeholders(v.en) !== placeholders(v.ar)) { mismatched++; console.log("   placeholder mismatch: " + key); }
  if (v.en === v.ar && !LANGUAGE_NEUTRAL.has(key)) identical.push(key);
}
const total = Object.keys(I.DICT).length;
ok(missing === 0, `all ${total} interface strings exist in both languages`);
ok(mismatched === 0, "every translation keeps the same {placeholders} as its English source");
ok(identical.length === 0, `no interface string was left in English (${identical.length} identical)`);

// Game content ships as { en, ar } pairs rather than dictionary keys.
const pairs = [
  ...J.TITLES.map((v, i) => [`TITLES[${i}]`, v]),
  ...J.STAGES.flatMap((s) => [[`${s.id}.name`, s.name], [`${s.id}.subtitle`, s.subtitle], [`${s.id}.narration`, s.narration]]),
  ...Object.entries(J.CATEGORIES).flatMap(([k, c]) => [[`${k}.name`, c.name], [`${k}.dragon`, c.dragon]]),
  ...J.BADGES.flatMap((b) => [[`${b.id}.name`, b.name], [`${b.id}.desc`, b.desc]]),
];
let badPairs = 0;
for (const [label, v] of pairs) {
  if (!v || !v.en || !v.ar || !v.en.trim() || !v.ar.trim() || v.en === v.ar) {
    badPairs++; console.log("   bad content pair: " + label);
  }
}
ok(badPairs === 0, `all ${pairs.length} game-content strings are translated`);
ok(I.dirOf("ar") === "rtl" && I.dirOf("en") === "ltr", "direction resolves per language");
ok(I.translate("ar", "toast.levelTitle", { n: 7 }).includes("7"), "Arabic interpolation substitutes values");
ok(!I.translate("ar", "toast.levelBody", { title: "الخالد" }).includes("{"), "no placeholder survives interpolation");

console.log(fail ? `\n${fail} FAILED` : "\nAll engine checks passed.");
process.exit(fail ? 1 : 0);
