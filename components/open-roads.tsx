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
interface Suggestion {
  key: string;
  score: number;
  reason: string;
}

export function OpenRoads({ limit = 12 }: { limit?: number }) {
  const { uid, quests, callAi } = useGame();
  const { t, tl, lang } = useLang();
  const [profiles, setProfiles] = useState<ProfileCard[] | null>(null);
  const [suggested, setSuggested] = useState<Suggestion[] | null>(null);
  const [matching, setMatching] = useState(false);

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

  const openRoads = useMemo(
    () => roads.filter((r) => !mine.has(r.key)),
    [roads, mine]
  );

  /**
   * Ranks the board by meaning rather than by matching words, so a road about
   * morning runs can surface for someone whose goal is energy. Asked once per
   * board, and a failure simply leaves the plain board in place.
   */
  useEffect(() => {
    if (openRoads.length === 0 || suggested !== null || matching) return;
    const active = quests.filter((q) => !q.archived && !q.completedAt);
    if (active.length === 0) return;

    setMatching(true);
    let cancelled = false;
    (async () => {
      const result = await callAi<{ matches: Suggestion[] }>("/api/match-roads", {
        lang,
        mine: active.map((q) => ({ title: q.title, category: q.category })),
        roads: openRoads.map((r) => ({
          key: r.key,
          title: r.quest.title,
          category: r.quest.category,
          walkers: r.walkers.length,
        })),
      });
      if (!cancelled) {
        setSuggested(result?.matches ?? []);
        setMatching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [openRoads, suggested, matching, quests, callAi, lang]);

  const byKey = useMemo(() => new Map(roads.map((r) => [r.key, r])), [roads]);
  const picks = (suggested ?? [])
    .map((s) => ({ suggestion: s, road: byKey.get(s.key) }))
    .filter((x): x is { suggestion: Suggestion; road: Road } => Boolean(x.road))
    .sort((a, b) => b.suggestion.score - a.suggestion.score)
    .slice(0, 4);

  return (
    <section className="flex flex-col gap-8">
      {(matching || picks.length > 0) && (
        <div>
          <SectionTitle
            eyebrow={t("ai.suggestedEyebrow")}
            title={t("ai.suggestedTitle")}
          />
          {matching ? (
            <p className="text-sm text-muted">{t("ai.matching")}</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {picks.map(({ suggestion, road }, i) => {
                const def = stageDef(road.quest.stage);
                return (
                  <Reveal key={road.key} delay={i * 60}>
                    <Panel glow="#a06bff" className="h-full !p-4">
                      <div className="flex items-start gap-3">
                        <span className="text-xl" aria-hidden>
                          {CATEGORIES[road.quest.category].icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="display truncate text-sm font-bold">
                            {road.quest.title}
                          </p>
                          <p className="text-[11px] text-arcane">
                            ✨ {suggestion.reason}
                          </p>
                          <p className="text-[11px]" style={{ color: def.color }}>
                            {road.walkers.length === 1
                              ? t("roads.walkersOne")
                              : t("roads.walkers", { n: road.walkers.length })}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <AdoptQuest quest={road.quest} />
                      </div>
                    </Panel>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div>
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
      </div>
    </section>
  );
}
