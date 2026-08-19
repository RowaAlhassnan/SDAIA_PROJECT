"use client";

import { useEffect, useMemo, useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { AdoptQuest } from "./adopt-quest";
import { Panel, SectionTitle } from "./ui";
import { Reveal } from "./motion";
import { getBackend } from "@/lib/store";
import { CATEGORIES, stageDef } from "@/lib/journey";
import { normalizeTitle } from "@/lib/map";
import type { MemberQuest, ProfileCard } from "@/lib/types";

interface Road {
  key: string;
  quest: MemberQuest;
  walkers: ProfileCard[];
}

/**
 * Every open journey across the whole app, grouped by goal. Ten people running
 * a 5k is one road with ten walkers, not ten identical cards.
 *
 * Nothing new is exposed: profile cards are already readable by any signed-in
 * hero, and a card carries only the public face — never the chronicle.
 */
export function OpenRoads({ limit = 12 }: { limit?: number }) {
  const { uid, quests } = useGame();
  const { t, tl } = useLang();
  const [profiles, setProfiles] = useState<ProfileCard[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const backend = await getBackend();
      const found = await backend.listRecentProfiles(50).catch(() => []);
      if (!cancelled) setProfiles(found);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const mine = useMemo(
    () =>
      new Set(
        quests
          .filter((q) => !q.archived && !q.completedAt)
          .map((q) => normalizeTitle(q.title))
      ),
    [quests]
  );

  const roads = useMemo<Road[]>(() => {
    if (!profiles) return [];
    const byGoal = new Map<string, Road>();
    for (const card of profiles) {
      for (const quest of card.quests ?? []) {
        const key = normalizeTitle(quest.title);
        if (!key) continue;
        const road = byGoal.get(key);
        if (road) {
          if (!road.walkers.some((w) => w.uid === card.uid)) road.walkers.push(card);
        } else {
          byGoal.set(key, { key, quest, walkers: [card] });
        }
      }
    }
    return [...byGoal.values()]
      // Busiest roads first, then ones you have not joined.
      .sort(
        (a, b) =>
          b.walkers.length - a.walkers.length ||
          (mine.has(a.key) ? 1 : 0) - (mine.has(b.key) ? 1 : 0)
      )
      .slice(0, limit);
  }, [profiles, mine, limit]);

  return (
    <section>
      <SectionTitle eyebrow={t("roads.eyebrow")} title={t("roads.title")} />
      {profiles === null ? (
        <p className="text-sm text-muted">{t("roads.loading")}</p>
      ) : roads.length === 0 ? (
        <p className="text-sm text-muted">{t("roads.empty")}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {roads.map((road, i) => {
            const def = stageDef(road.quest.stage);
            const others = road.walkers.filter((w) => w.uid !== uid);
            return (
              <Reveal key={road.key} delay={i * 60}>
                <Panel glow={def.color} className="h-full !p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-xl" aria-hidden>
                      {CATEGORIES[road.quest.category].icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="display truncate text-sm font-bold">
                        {road.quest.title}
                      </p>
                      <p className="text-[11px]" style={{ color: def.color }}>
                        {road.walkers.length === 1
                          ? t("roads.walkersOne")
                          : t("roads.walkers", { n: road.walkers.length })}
                        {" · "}
                        {t("walk.dayCount", { n: road.quest.durationDays })}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="flex -space-x-1.5 rtl:space-x-reverse" aria-hidden>
                      {others.slice(0, 4).map((w) => (
                        <span
                          key={w.uid}
                          className="grid size-6 place-items-center rounded-full border border-edge bg-ink text-xs"
                          title={w.name}
                        >
                          {w.avatar}
                        </span>
                      ))}
                      {others.length > 4 && (
                        <span className="ms-2 self-center text-[11px] text-muted">
                          +{others.length - 4}
                        </span>
                      )}
                    </span>
                    <AdoptQuest quest={road.quest} />
                  </div>

                  <p className="mt-2 truncate text-[11px] text-muted">
                    {tl(def.name)}
                  </p>
                </Panel>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
