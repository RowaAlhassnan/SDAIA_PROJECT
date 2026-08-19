import { levelFromXp, questProgress } from "./journey";
import type {
  Friendship,
  Hero,
  MemberQuest,
  ProfileCard,
  Quest,
} from "./types";

export const MAX_TAGLINE = 80;
/** How many quests travel on a public card. */
export const SHARED_QUEST_LIMIT = 6;

/**
 * One document per pair, whichever way round the two people met. Sorting the
 * uids means "A adds B" and "B adds A" resolve to the same id, so a friendship
 * can never be duplicated.
 */
export function pairId(a: string, b: string): string {
  return [a, b].sort().join("__");
}

export function otherMember(f: Friendship, selfUid: string): string | null {
  return f.members.find((m) => m !== selfUid) ?? null;
}

export function friendCard(f: Friendship, selfUid: string): ProfileCard | null {
  const other = otherMember(f, selfUid);
  return other ? (f.cards[other] ?? null) : null;
}

/** The public projection of a hero. Nothing here is private. */
export function buildProfileCard(
  hero: Hero,
  quests: Quest[],
  deedCount: number,
  code: string,
  now: number
): ProfileCard {
  return {
    code,
    uid: hero.id,
    name: hero.name,
    username: hero.username ?? null,
    nameLower: hero.name.trim().toLowerCase(),
    avatar: hero.avatar,
    tagline: (hero.tagline ?? "").slice(0, MAX_TAGLINE),
    xp: hero.xp,
    wisdom: hero.wisdom,
    streak: hero.streak,
    bestStreak: hero.bestStreak,
    deeds: deedCount,
    badges: hero.badges.length,
    questsDone: quests.filter((q) => q.completedAt).length,
    joinedAt: hero.createdAt,
    updatedAt: now,
    quests: quests
      .filter((q) => !q.archived && !q.completedAt)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, SHARED_QUEST_LIMIT)
      .map<MemberQuest>((q) => ({
        id: q.id,
        title: q.title,
        category: q.category,
        deedsDone: q.deedsDone,
        durationDays: q.durationDays,
        stage: questProgress(q).currentStage.id,
      })),
  };
}

export function profileLevel(card: ProfileCard): number {
  return levelFromXp(card.xp);
}

/** Friends, most recently active first — a stale card sinks. */
export function sortFriendCards(
  friendships: Friendship[],
  selfUid: string
): { friendship: Friendship; card: ProfileCard }[] {
  return friendships
    .map((friendship) => ({ friendship, card: friendCard(friendship, selfUid) }))
    .filter((x): x is { friendship: Friendship; card: ProfileCard } => x.card !== null)
    .sort((a, b) => b.card.updatedAt - a.card.updatedAt);
}
