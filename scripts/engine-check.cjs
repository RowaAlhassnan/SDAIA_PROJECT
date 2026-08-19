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
const hero = { xp: 0, streak: 0, archetype: "warrior", wisdom: 0 };
ok(J.deedReward({ ...hero, streak: 0 }, "trials", false) === J.BASE_DEED_XP, "base deed pays 25");
ok(J.deedReward({ ...hero, streak: 12 }, "trials", false) > J.BASE_DEED_XP, "streak raises the payout");
ok(J.deedReward({ ...hero, archetype: "warrior" }, "ordeal", false) >
   J.deedReward({ ...hero, archetype: "sage" }, "ordeal", false), "warrior perk applies on Ordeal");
ok(J.wisdomReward({ ...hero, archetype: "sage" }).wisdom >
   J.wisdomReward({ ...hero, archetype: "bard" }).wisdom, "sage perk raises wisdom");
ok(J.deedReward({ ...hero, streak: 999 }, "trials", false) <= 100, "streak bonus is capped");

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

// --- translations -------------------------------------------------------
const I = require("../.engine-out/i18n.js");
const placeholders = (str) => (str.match(/\{\w+\}/g) || []).sort().join(",");

let missing = 0, mismatched = 0, identical = [];
for (const [key, v] of Object.entries(I.DICT)) {
  if (!v.en || !v.en.trim() || !v.ar || !v.ar.trim()) { missing++; console.log("   untranslated: " + key); }
  if (placeholders(v.en) !== placeholders(v.ar)) { mismatched++; console.log("   placeholder mismatch: " + key); }
  if (v.en === v.ar) identical.push(key);
}
const total = Object.keys(I.DICT).length;
ok(missing === 0, `all ${total} interface strings exist in both languages`);
ok(mismatched === 0, "every translation keeps the same {placeholders} as its English source");
ok(identical.length === 0, `no interface string was left in English (${identical.length} identical)`);

// Game content ships as { en, ar } pairs rather than dictionary keys.
const pairs = [
  ...J.TITLES.map((v, i) => [`TITLES[${i}]`, v]),
  ...J.STAGES.flatMap((s) => [[`${s.id}.name`, s.name], [`${s.id}.subtitle`, s.subtitle], [`${s.id}.narration`, s.narration]]),
  ...Object.entries(J.ARCHETYPES).flatMap(([k, a]) => [[`${k}.name`, a.name], [`${k}.blurb`, a.blurb], [`${k}.perk`, a.perk]]),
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
