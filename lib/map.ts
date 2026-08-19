import type {
  Deed,
  FellowshipMember,
  Friendship,
  MemberQuest,
  ProfileCard,
  Quest,
} from "./types";

/**
 * Geometry for the journey map. Kept free of React and of the DOM so the
 * placement rules can be tested directly, and so the map renders identically
 * on the server.
 */

export const VIEWBOX = { w: 100, h: 58 };
const SAMPLES = 260;

/** Widest a lesson marker may sit from the road, in viewBox units. */
export const MAX_LESSON_OFFSET = 4.6 + 2 * 2.6;
/** Widest a companion may sit from the road. Kept under the lesson maximum. */
export const MAX_COMPANION_OFFSET = 2.6 + 2 * 2.4;

/**
 * The road as a function of journey progress: `t` runs 0 → 1 from the ordinary
 * world to the elixir, so any marker can be placed by the fraction of the
 * quest it belongs to.
 */
export function roadPoint(t: number, mirror = false) {
  const clamped = Math.max(0, Math.min(1, t));
  const x = 7 + clamped * 86;
  const y = 30 + Math.sin(clamped * Math.PI * 2.15 + 0.4) * 12.5 + clamped * 4;
  return { x: mirror ? VIEWBOX.w - x : x, y };
}

/** Unit normal to the road — the direction a marker steps aside. */
export function roadNormal(t: number, mirror = false) {
  const a = roadPoint(t - 0.004, mirror);
  const b = roadPoint(t + 0.004, mirror);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: -dy / len, y: dx / len };
}

export function roadPath(from: number, to: number, mirror = false): string {
  if (to <= from) return "";
  const steps = Math.max(2, Math.round(SAMPLES * (to - from)));
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const p = roadPoint(from + ((to - from) * i) / steps, mirror);
    d += `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)} `;
  }
  return d.trim();
}

/**
 * Lessons alternate sides of the road and step outward in pairs, so a cluster
 * of stumbles fans out instead of stacking off the top of the canvas.
 */
export function lessonOffset(lane: number): number {
  const side = lane % 2 === 0 ? -1 : 1;
  const rank = Math.min(Math.floor(lane / 2), 2);
  return side * (4.6 + rank * 2.6);
}

export interface Marker {
  deed: Deed;
  t: number;
  lane: number;
}

/**
 * Walks the chronicle in order. A triumph moves you along the road; a stumble
 * happens where you were standing — which is exactly why lessons cluster
 * around the hard stretches.
 */
export function placeMarkers(deeds: Deed[], quest: Quest): Marker[] {
  const sorted = [...deeds].sort((a, b) => a.at - b.at);
  const lanes = { triumph: new Map<string, number>(), wisdom: new Map<string, number>() };
  const span = Math.max(1, quest.durationDays);
  let walked = 0;

  return sorted.map((deed) => {
    if (deed.outcome === "triumph") walked++;
    const t = Math.min(1, walked / span);
    const key = t.toFixed(3);
    const book = lanes[deed.outcome];
    const lane = book.get(key) ?? 0;
    book.set(key, lane + 1);
    return { deed, t, lane };
  });
}

export interface Landmark {
  index: number;
  t: number;
  from: number;
  to: number;
}

/** Each stage owns a span of the road; its landmark sits in the middle of it. */
export function placeLandmarks(targets: number[], durationDays: number): Landmark[] {
  const span = Math.max(1, targets.reduce((n, x) => n + x, 0) || durationDays);
  let acc = 0;
  return targets.map((target, index) => {
    const from = acc / span;
    acc += target;
    const to = acc / span;
    return { index, from, to, t: (from + to) / 2 };
  });
}

/* ------------------------------------------------------------------ */
/*  Companions — other people on the same road                         */
/* ------------------------------------------------------------------ */

/**
 * Companions step to the opposite side from lessons at lane 0, so the two
 * kinds of marker do not collide head-on around the hard stretches.
 */
export function companionOffset(lane: number): number {
  const side = lane % 2 === 0 ? 1 : -1;
  const rank = Math.min(Math.floor(lane / 2), 2);
  return side * (2.6 + rank * 2.4);
}

/**
 * A document id for a goal, so everyone walking the same road shares one
 * generated picture. Derived from the title alone — two people who adopt the
 * same road land on the same key without coordinating.
 */
export function goalKey(title: string): string {
  const slug = normalizeTitle(title)
    .replace(/[^a-z0-9\u0600-\u06FF]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
  return slug || "unnamed";
}

export function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

export interface CompanionMark {
  member: FellowshipMember;
  quest: MemberQuest;
  /** "exact" = literally the same goal; "category" = the same kind of goal. */
  match: "exact" | "category";
  t: number;
  lane: number;
}

/**
 * Finds which of your companions are walking this same road, and where they
 * have got to. A companion is placed by the fraction of *their* quest they
 * have finished, so a 90-day and a 30-day version of the same goal still
 * compare honestly.
 */
/** A friend's public card, shaped like a fellowship member for the map. */
export function friendsAsMembers(
  friendships: Friendship[],
  selfUid: string
): FellowshipMember[] {
  const out: FellowshipMember[] = [];
  for (const f of friendships) {
    const otherUid = f.members.find((m) => m !== selfUid);
    const card: ProfileCard | undefined = otherUid ? f.cards[otherUid] : undefined;
    if (!card) continue;
    out.push({
      id: card.uid,
      name: card.name,
      avatar: card.avatar,
      xp: card.xp,
      wisdom: card.wisdom,
      streak: card.streak,
      deeds: card.deeds,
      quests: card.quests,
    });
  }
  return out;
}

/** Fellowship members and friends, with nobody counted twice. */
export function allCompanions(
  members: FellowshipMember[],
  friendships: Friendship[],
  selfUid: string
): FellowshipMember[] {
  const seen = new Map<string, FellowshipMember>();
  for (const m of [...members, ...friendsAsMembers(friendships, selfUid)]) {
    if (!seen.has(m.id)) seen.set(m.id, m);
  }
  return [...seen.values()];
}

export function matchCompanions(
  members: FellowshipMember[],
  selfId: string,
  quest: Quest
): CompanionMark[] {
  const mine = normalizeTitle(quest.title);

  const found = members.flatMap<Omit<CompanionMark, "lane">>((member) => {
    if (member.id === selfId) return [];

    let best: MemberQuest | null = null;
    let bestScore = 0;
    for (const q of member.quests ?? []) {
      const score =
        normalizeTitle(q.title) === mine ? 2 : q.category === quest.category ? 1 : 0;
      // Ties keep the first match, which is the companion's most recent quest.
      if (score > bestScore) {
        bestScore = score;
        best = q;
      }
    }
    if (!best || bestScore === 0) return [];

    const span = Math.max(1, best.durationDays);
    return [
      {
        member,
        quest: best,
        match: bestScore === 2 ? ("exact" as const) : ("category" as const),
        t: Math.max(0, Math.min(1, best.deedsDone / span)),
      },
    ];
  });

  // Assign lanes to anyone standing in roughly the same place.
  found.sort((a, b) => a.t - b.t || a.member.id.localeCompare(b.member.id));
  const lanes = new Map<number, number>();
  return found.map((c) => {
    const bucket = Math.round(c.t / 0.05);
    const lane = lanes.get(bucket) ?? 0;
    lanes.set(bucket, lane + 1);
    return { ...c, lane };
  });
}
