"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { AdoptQuest } from "./adopt-quest";
import { Panel, SectionTitle } from "./ui";
import { Reveal } from "./motion";
import { CATEGORIES, stageDef } from "@/lib/journey";
import { normalizeTitle } from "@/lib/map";
import { sortFriendCards } from "@/lib/profile";

/**
 * Every open journey your friends are on, ready to be adopted. Roads you are
 * not already walking come first — those are the ones you can act on.
 */
export function FriendRoads({
  limit,
  showAllLink = false,
}: {
  limit?: number;
  showAllLink?: boolean;
}) {
  const { uid, friends, quests } = useGame();
  const { t, tl } = useLang();

  const mine = useMemo(
    () =>
      new Set(
        quests
          .filter((q) => !q.archived && !q.completedAt)
          .map((q) => normalizeTitle(q.title))
      ),
    [quests]
  );

  const rows = useMemo(() => {
    if (!uid) return [];
    return sortFriendCards(friends, uid)
      .flatMap(({ card }) => card.quests.map((quest) => ({ card, quest })))
      .sort((a, b) => {
        const aMine = mine.has(normalizeTitle(a.quest.title)) ? 1 : 0;
        const bMine = mine.has(normalizeTitle(b.quest.title)) ? 1 : 0;
        return aMine - bMine;
      });
  }, [friends, uid, mine]);

  if (!uid || rows.length === 0) return null;
  const shown = limit ? rows.slice(0, limit) : rows;

  return (
    <section>
      <SectionTitle
        eyebrow={t("walk.friendsEyebrow")}
        title={t("walk.friendsTitle")}
        action={
          showAllLink && rows.length > shown.length ? (
            <Link href="/friends" className="text-xs text-muted hover:text-gold">
              {t("dash.fullStandings")} →
            </Link>
          ) : undefined
        }
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {shown.map(({ card, quest }, i) => {
          const def = stageDef(quest.stage);
          return (
            <Reveal key={card.uid + quest.id} delay={i * 70}>
              <Panel glow={def.color} className="h-full !p-4">
                <div className="flex items-start gap-3">
                  <span className="text-xl" aria-hidden>
                    {CATEGORIES[quest.category].icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="display truncate text-sm font-bold">{quest.title}</p>
                    <p className="truncate text-[11px] text-muted">
                      {card.avatar} {card.name} ·{" "}
                      {t("walk.dayCount", { n: quest.durationDays })}
                    </p>
                    <p className="truncate text-[11px]" style={{ color: def.color }}>
                      {tl(def.name)} · {quest.deedsDone}/{quest.durationDays}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <AdoptQuest quest={quest} friendName={card.name} />
                </div>
              </Panel>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
