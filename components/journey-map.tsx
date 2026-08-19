"use client";

import { useEffect, useMemo, useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { Button, Panel } from "./ui";
import { haptic } from "./motion";
import { getBackend } from "@/lib/store";
import { questProgress, stageDef } from "@/lib/journey";
import {
  VIEWBOX as VB,
  allCompanions,
  companionOffset,
  goalKey,
  lessonOffset,
  matchCompanions,
  placeLandmarks,
  placeMarkers,
  roadNormal,
  roadPath,
  roadPoint,
} from "@/lib/map";
import type { Backdrop, Quest } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

type Selection =
  | { kind: "stage"; index: number }
  | { kind: "deed"; id: string }
  | { kind: "companion"; id: string }
  | null;

export function JourneyMap({ quest }: { quest: Quest }) {
  const { deeds, hero, fellowship, friends, uid, callAi } = useGame();
  const { t, tl, isRtl } = useLang();
  const [selected, setSelected] = useState<Selection>(null);
  const [backdrop, setBackdrop] = useState<Backdrop | null>(null);
  const [painting, setPainting] = useState(false);
  const [paintError, setPaintError] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  /**
   * Your own picture wins if you have one; otherwise the road's shared picture
   * is used. Someone who adopts a road that has already been painted sees it
   * immediately, and pays nothing.
   */
  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    (async () => {
      const backend = await getBackend();
      const own = await backend.getBackdrop(uid, quest.id).catch(() => null);
      if (cancelled) return;
      if (own) {
        setBackdrop(own);
        return;
      }
      const shared = await backend
        .getSharedBackdrop(goalKey(quest.title))
        .catch(() => null);
      if (!cancelled) setBackdrop(shared);
    })();
    return () => {
      cancelled = true;
    };
  }, [uid, quest.id, quest.title]);

  async function paint() {
    if (!uid) return;
    setPainting(true);
    setPaintError(false);
    haptic(12);
    const result = await callAi<Backdrop>("/api/backdrop", {
      title: quest.title,
      category: quest.category,
    });
    if (result?.dataUri || result?.theme) {
      setBackdrop(result);
      const backend = await getBackend();
      await backend.putBackdrop(uid, quest.id, result).catch(() => {});
      // Offer it to everyone else on this road. The rules allow create only,
      // so this quietly does nothing if somebody painted it first.
      await backend.putSharedBackdrop(goalKey(quest.title), result).catch(() => {});
    } else {
      setPaintError(true);
    }
    setPainting(false);
  }

  const prog = questProgress(quest);
  const walkedT = Math.min(1, prog.pct / 100);
  const done = Boolean(quest.completedAt);

  const questDeeds = useMemo(
    () => deeds.filter((d) => d.questId === quest.id),
    [deeds, quest.id]
  );
  const markers = useMemo(
    () => placeMarkers(questDeeds, quest),
    [questDeeds, quest]
  );

  // Each stage owns a span of the road; its landmark sits at the middle of it.
  const landmarks = useMemo(() => {
    const placed = placeLandmarks(
      prog.stages.map((s) => s.target),
      quest.durationDays
    );
    return prog.stages.map((s, i) => ({
      index: i,
      stage: s.stage,
      done: s.done,
      target: s.target,
      complete: s.complete,
      current: !done && s.stage.id === prog.currentStage.id,
      t: placed[i].t,
    }));
  }, [prog.stages, prog.currentStage.id, quest.durationDays, done]);

  // Companions from your fellowship who are walking this same road.
  const companions = useMemo(() => {
    if (!hero) return [];
    const everyone = allCompanions(
      fellowship ? Object.values(fellowship.members) : [],
      friends,
      hero.id
    );
    return matchCompanions(everyone, hero.id, quest);
  }, [fellowship, friends, hero, quest]);

  const heroPoint = roadPoint(walkedT, isRtl);
  const startPoint = roadPoint(0, isRtl);
  const endPoint = roadPoint(1, isRtl);

  const triumphs = markers.filter((m) => m.deed.outcome === "triumph");
  const lessons = markers.filter((m) => m.deed.outcome === "wisdom");

  const selectedStage =
    selected?.kind === "stage" ? landmarks[selected.index] : null;
  const selectedDeed =
    selected?.kind === "deed"
      ? questDeeds.find((d) => d.id === selected.id)
      : null;
  const selectedCompanion =
    selected?.kind === "companion"
      ? companions.find((c) => c.member.id === selected.id)
      : null;

  function choose(next: Selection) {
    setSelected(next);
    haptic(10);
  }

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
            {t("map.eyebrow")}
          </p>
          <h2 className="display text-xl font-bold text-parchment sm:text-2xl">
            {t("map.title")}
          </h2>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Button
            tone="ghost"
            className="!px-3 !py-1.5 !text-xs"
            disabled={painting}
            onClick={paint}
            title={t("ai.paintHint")}
          >
            {painting
              ? t("ai.painting")
              : backdrop
                ? `🎨 ${t("ai.repaint")}`
                : t("ai.paint")}
          </Button>
          {paintError && <span className="text-[11px] text-ember">{t("ai.paintFailed")}</span>}
        </div>
      </div>

      <Panel interactive={false} className="!p-0">
        <svg
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          className="block w-full"
          role="img"
          aria-label={t("map.title")}
        >
          <defs>
            <linearGradient id="jm-sky" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={backdrop?.theme?.skyTop ?? "#1d1439"}
                stopOpacity="0.9"
              />
              <stop
                offset="100%"
                stopColor={backdrop?.theme?.skyBottom ?? "#0b0718"}
                stopOpacity="0.95"
              />
            </linearGradient>
            <linearGradient
              id="jm-road"
              x1={isRtl ? "100%" : "0%"}
              y1="0"
              x2={isRtl ? "0%" : "100%"}
              y2="0"
            >
              {landmarks.map((l, i) => (
                <stop
                  key={l.stage.id}
                  offset={`${(i / (landmarks.length - 1)) * 100}%`}
                  stopColor={l.stage.color}
                />
              ))}
            </linearGradient>
            <filter id="jm-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="1.1" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width={VB.w} height={VB.h} fill="url(#jm-sky)" />

          {backdrop?.dataUri && (
            <>
              <image
                href={backdrop.dataUri}
                x="0"
                y="0"
                width={VB.w}
                height={VB.h}
                preserveAspectRatio="xMidYMid slice"
                opacity="0.75"
              />
              {/* Enough scrim that the road, labels and markers stay readable,
                  but light enough that the picture is still the picture. */}
              <rect width={VB.w} height={VB.h} fill="#07040f" opacity="0.32" />
              {/* Darker through the middle, where the road runs. */}
              <rect
                x="0"
                y={VB.h * 0.22}
                width={VB.w}
                height={VB.h * 0.56}
                fill="#07040f"
                opacity="0.22"
              />
            </>
          )}

          {/* distant terrain — only when there is no painting behind it */}
          {!backdrop?.dataUri && (
            <>
          <path
            d={`M0 ${VB.h} L0 42 Q 14 32 26 41 T 52 40 T 78 38 T ${VB.w} 43 L ${VB.w} ${VB.h} Z`}
            fill={backdrop?.theme?.hillFar ?? "#a06bff"}
            opacity={backdrop?.theme ? 0.28 : 0.07}
          />
          <path
            d={`M0 ${VB.h} L0 48 Q 20 40 38 47 T 70 46 T ${VB.w} 49 L ${VB.w} ${VB.h} Z`}
            fill={backdrop?.theme?.hillNear ?? "#5fd6a5"}
            opacity={backdrop?.theme ? 0.34 : 0.06}
          />
            </>
          )}

          {backdrop?.theme && (
            <rect
              x="0"
              y={VB.h * 0.52}
              width={VB.w}
              height={VB.h * 0.16}
              fill={backdrop.theme.accent}
              opacity="0.13"
            />
          )}

          {/* the road, and the part of it you have actually walked */}
          <path
            d={roadPath(0, 1, isRtl)}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="road-untravelled"
          />
          {walkedT > 0 && (
            <path
              d={roadPath(0, walkedT, isRtl)}
              fill="none"
              stroke="url(#jm-road)"
              strokeWidth="2"
              strokeLinecap="round"
              filter="url(#jm-glow)"
              style={{ transition: "d 1s cubic-bezier(0.2,0.9,0.3,1)" }}
            />
          )}

          {/* start and end of the story */}
          <g opacity="0.75">
            <circle cx={startPoint.x} cy={startPoint.y} r="1.5" fill="#9d93b8" />
            <text
              x={startPoint.x}
              y={startPoint.y + 6}
              textAnchor="middle"
              fontSize="2.6"
              fill="#9d93b8"
            >
              {t("map.start")}
            </text>
          </g>
          <g>
            <text
              x={endPoint.x}
              y={endPoint.y + 1.4}
              textAnchor="middle"
              fontSize="4.6"
              opacity={done ? 1 : 0.45}
            >
              {done ? "✨" : "🏁"}
            </text>
            <text
              x={endPoint.x}
              y={endPoint.y + 7}
              textAnchor="middle"
              fontSize="2.6"
              fill={done ? "#f5c451" : "#9d93b8"}
            >
              {t("map.end")}
            </text>
          </g>

          {/* every deed you completed, as a footstep on the road */}
          {triumphs.map((m) => {
            const p = roadPoint(m.t, isRtl);
            const n = roadNormal(m.t, isRtl);
            const off = m.lane * 1.5;
            return (
              <circle
                key={m.deed.id}
                className="map-node"
                cx={p.x + n.x * off}
                cy={p.y + n.y * off}
                r="0.85"
                fill="#efe6d2"
                opacity="0.55"
                tabIndex={0}
                role="button"
                aria-label={t("map.deedMarker", { day: m.deed.day })}
                onClick={() => choose({ kind: "deed", id: m.deed.id })}
                onKeyDown={(e) =>
                  e.key === "Enter" && choose({ kind: "deed", id: m.deed.id })
                }
              />
            );
          })}

          {/* every stumble, as a scroll you can reopen */}
          {lessons.map((m) => {
            const p = roadPoint(m.t, isRtl);
            const n = roadNormal(m.t, isRtl);
            const off = lessonOffset(m.lane);
            const x = p.x + n.x * off;
            const y = p.y + n.y * off;
            const on = selectedDeed?.id === m.deed.id;
            return (
              <g
                key={m.deed.id}
                className="map-node"
                tabIndex={0}
                role="button"
                aria-label={t("map.lessonMarker", { day: m.deed.day })}
                onClick={() => choose({ kind: "deed", id: m.deed.id })}
                onKeyDown={(e) =>
                  e.key === "Enter" && choose({ kind: "deed", id: m.deed.id })
                }
              >
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={x}
                  y2={y}
                  stroke="#5fd6a5"
                  strokeOpacity="0.35"
                  strokeWidth="0.35"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="2.5"
                  fill="#0d0819"
                  stroke="#5fd6a5"
                  strokeWidth={on ? "0.6" : "0.35"}
                  strokeOpacity={on ? 1 : 0.7}
                />
                <text x={x} y={y + 1.1} textAnchor="middle" fontSize="2.6">
                  📖
                </text>
              </g>
            );
          })}

          {/* the five landmarks */}
          {landmarks.map((l) => {
            const p = roadPoint(l.t, isRtl);
            const reached = l.complete || l.current;
            const on = selectedStage?.index === l.index;
            return (
              <g
                key={l.stage.id}
                className="map-node"
                tabIndex={0}
                role="button"
                aria-label={t("map.openStage", { name: tl(l.stage.name) })}
                onClick={() => choose({ kind: "stage", index: l.index })}
                onKeyDown={(e) =>
                  e.key === "Enter" && choose({ kind: "stage", index: l.index })
                }
                opacity={reached ? 1 : 0.5}
              >
                {l.current && (
                  <circle
                    className="map-pulse"
                    cx={p.x}
                    cy={p.y}
                    r="4.4"
                    fill="none"
                    stroke={l.stage.color}
                    strokeWidth="0.5"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="4.2"
                  fill="#0d0819"
                  stroke={l.stage.color}
                  strokeWidth={on || l.current ? "0.9" : "0.5"}
                  opacity={reached ? 1 : 0.75}
                />
                {l.complete && (
                  <circle cx={p.x} cy={p.y} r="4.2" fill={l.stage.color} opacity="0.16" />
                )}
                <text x={p.x} y={p.y + 1.6} textAnchor="middle" fontSize="4.2">
                  {l.stage.icon}
                </text>
                <text
                  x={p.x}
                  y={p.y - 6}
                  textAnchor="middle"
                  fontSize="2.9"
                  fill={reached ? l.stage.color : "#9d93b8"}
                  style={{ fontWeight: 700 }}
                >
                  {tl(l.stage.name)}
                </text>
              </g>
            );
          })}

          {/* everyone else on this road */}
          {companions.map((c) => {
            const p = roadPoint(c.t, isRtl);
            const n = roadNormal(c.t, isRtl);
            const off = companionOffset(c.lane);
            const x = p.x + n.x * off;
            const y = p.y + n.y * off;
            const on = selectedCompanion?.member.id === c.member.id;
            const tint = c.match === "exact" ? "#f5c451" : "#a06bff";
            return (
              <g
                key={c.member.id}
                className="map-node"
                tabIndex={0}
                role="button"
                aria-label={t("map.companionMarker", {
                  name: c.member.name,
                  pct: Math.round(c.t * 100),
                })}
                onClick={() => choose({ kind: "companion", id: c.member.id })}
                onKeyDown={(e) =>
                  e.key === "Enter" && choose({ kind: "companion", id: c.member.id })
                }
                onMouseEnter={() => setHovered(c.member.id)}
                onMouseLeave={() => setHovered((h) => (h === c.member.id ? null : h))}
                onFocus={() => setHovered(c.member.id)}
                onBlur={() => setHovered((h) => (h === c.member.id ? null : h))}
              >
                {/* Native tooltip, for touch-free devices and screen readers. */}
                <title>
                  {c.member.name} · {c.quest.title}
                </title>
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={x}
                  y2={y}
                  stroke={tint}
                  strokeOpacity="0.3"
                  strokeWidth="0.3"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="2.6"
                  fill="#0d0819"
                  stroke={tint}
                  strokeWidth={on ? "0.7" : "0.4"}
                  strokeOpacity={on ? 1 : 0.65}
                />
                <text x={x} y={y + 1.1} textAnchor="middle" fontSize="2.8">
                  {c.member.avatar}
                </text>
              </g>
            );
          })}

          {/* who you are hovering, drawn last so nothing covers it */}
          {(() => {
            const c = companions.find((x) => x.member.id === hovered);
            if (!c) return null;
            const p = roadPoint(c.t, isRtl);
            const n = roadNormal(c.t, isRtl);
            const off = companionOffset(c.lane);
            const cx = p.x + n.x * off;
            const cy = p.y + n.y * off;

            const gap = Math.round((c.t - walkedT) * 100);
            const pace =
              gap > 0
                ? t("map.ahead", { n: gap })
                : gap < 0
                  ? t("map.behind", { n: -gap })
                  : t("map.together");
            const lines = [c.member.name, c.quest.title, pace];
            const width = Math.min(
              46,
              Math.max(20, Math.max(...lines.map((l) => l.length)) * 1.35 + 4)
            );
            // Keep the card on the canvas, and above the marker unless that
            // would run off the top.
            const bx = Math.max(1, Math.min(VB.w - width - 1, cx - width / 2));
            const below = cy < 16;
            const by = below ? cy + 4 : cy - 15.5;

            return (
              <g className="pointer-events-none">
                <rect
                  x={bx}
                  y={by}
                  width={width}
                  height={11.5}
                  rx="1.6"
                  fill="#0d0819"
                  stroke="#2c2150"
                  strokeWidth="0.3"
                  opacity="0.97"
                />
                <text x={bx + 2} y={by + 4} fontSize="3" fill="#efe6d2" fontWeight="700">
                  {c.member.avatar} {c.member.name}
                </text>
                <text x={bx + 2} y={by + 7.6} fontSize="2.5" fill="#9d93b8">
                  {c.quest.title.slice(0, 30)}
                </text>
                <text
                  x={bx + 2}
                  y={by + 10.6}
                  fontSize="2.5"
                  fill={gap > 0 ? "#ff7a45" : gap < 0 ? "#5fd6a5" : "#9d93b8"}
                >
                  {pace}
                </text>
              </g>
            );
          })()}

          {/* you */}
          {!done && walkedT > 0 && (
            <g style={{ transition: "transform 1s cubic-bezier(0.2,0.9,0.3,1)" }}>
              <circle
                className="map-pulse"
                cx={heroPoint.x}
                cy={heroPoint.y}
                r="3"
                fill="none"
                stroke="#f5c451"
                strokeWidth="0.5"
              />
              <text
                x={heroPoint.x}
                y={heroPoint.y + 1.3}
                textAnchor="middle"
                fontSize="4"
              >
                {hero?.avatar ?? "🦊"}
              </text>
            </g>
          )}
        </svg>

        {/* legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-edge/60 px-4 py-2.5 text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <span className="inline-block size-1.5 rounded-full bg-parchment/60" />
            {quest.deedsDone} {t("map.legendDeeds")}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden>📖</span>
            {lessons.length} {t("map.legendLessons")}
          </span>
          {companions.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span aria-hidden>🤝</span>
              {companions.length} {t("map.legendCompanions")}
            </span>
          )}
          <span className="ms-auto hidden sm:inline">
            {companions.length === 0 && t("map.noCompanions")}
          </span>
        </div>
      </Panel>

      {/* what you tapped */}
      <div className="mt-3">
        {selectedStage && (
          <Panel
            key={`s${selectedStage.index}`}
            glow={selectedStage.stage.color}
            className="animate-rise !p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3
                className="display text-base font-bold"
                style={{ color: selectedStage.stage.color }}
              >
                {selectedStage.stage.icon} {tl(selectedStage.stage.name)}
                <span className="ms-2 text-xs font-normal text-muted">
                  {tl(selectedStage.stage.subtitle)}
                </span>
              </h3>
              <span className="text-xs text-muted">
                {t("quest.stageMeta", {
                  done: selectedStage.done,
                  target: selectedStage.target,
                })}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {tl(selectedStage.stage.narration)}
            </p>
            <p
              className="mt-2 text-xs font-semibold"
              style={{
                color: selectedStage.complete
                  ? "var(--color-sage)"
                  : selectedStage.current
                    ? selectedStage.stage.color
                    : "var(--color-muted)",
              }}
            >
              {selectedStage.complete
                ? `✓ ${t("map.cleared")}`
                : selectedStage.current
                  ? `▸ ${t("map.current")}`
                  : t("map.locked")}
            </p>
          </Panel>
        )}

        {selectedDeed && (
          <Panel
            key={selectedDeed.id}
            glow={selectedDeed.outcome === "wisdom" ? "#5fd6a5" : "#f5c451"}
            className="animate-rise !p-4"
          >
            <p className="text-[11px] uppercase tracking-widest text-muted">
              {selectedDeed.outcome === "wisdom"
                ? t("map.lessonMarker", { day: selectedDeed.day })
                : t("map.deedMarker", { day: selectedDeed.day })}
            </p>
            <p className="mt-1.5 text-sm text-parchment">{selectedDeed.text}</p>
            {selectedDeed.lesson && (
              <p className="mt-2 border-s-2 border-sage/50 ps-3 text-sm text-sage italic">
                “{selectedDeed.lesson}”
              </p>
            )}
            <p className="mt-2 text-xs text-gold">
              +{selectedDeed.xp} · {tl(stageDef(selectedDeed.stage).name)}
            </p>
          </Panel>
        )}

        {selectedCompanion && (
          <Panel
            key={selectedCompanion.member.id}
            glow={selectedCompanion.match === "exact" ? "#f5c451" : "#a06bff"}
            className="animate-rise !p-4"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden>
                {selectedCompanion.member.avatar}
              </span>
              <div className="min-w-0 flex-1">
                <p className="display truncate text-sm font-bold">
                  {selectedCompanion.member.name}
                </p>
                <p className="truncate text-[11px] text-muted">
                  {selectedCompanion.quest.title} ·{" "}
                  {selectedCompanion.match === "exact"
                    ? t("map.matchExact")
                    : t("map.matchCategory")}
                </p>
              </div>
              <span
                className="shrink-0 text-xs font-semibold"
                style={{
                  color:
                    selectedCompanion.t > walkedT
                      ? "var(--color-ember)"
                      : selectedCompanion.t < walkedT
                        ? "var(--color-sage)"
                        : "var(--color-muted)",
                }}
              >
                {selectedCompanion.t > walkedT
                  ? t("map.ahead", {
                      n: Math.round((selectedCompanion.t - walkedT) * 100),
                    })
                  : selectedCompanion.t < walkedT
                    ? t("map.behind", {
                        n: Math.round((walkedT - selectedCompanion.t) * 100),
                      })
                    : t("map.together")}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted">
              {t("map.companionProgress", {
                done: selectedCompanion.quest.deedsDone,
                total: selectedCompanion.quest.durationDays,
              })}{" "}
              · {tl(stageDef(selectedCompanion.quest.stage).name)}
            </p>
          </Panel>
        )}

        {!selected && (
          <p className="px-1 text-xs text-muted">
            {walkedT > 0 ? `📍 ${t("map.youAreHere")}` : t("map.hint")}
          </p>
        )}
      </div>
    </section>
  );
}
