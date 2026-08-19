"use client";

import { useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { Button } from "./ui";
import { haptic } from "./motion";
import { normalizeTitle } from "@/lib/map";
import type { MemberQuest } from "@/lib/types";

/**
 * "Walk this too" — adopting somebody's goal simply opens the same quest on
 * your own chronicle. Because the titles then match exactly, the two of you
 * appear on each other's journey maps automatically; there is no separate
 * membership to keep in step.
 */
export function AdoptQuest({
  quest,
  friendName,
  className = "",
}: {
  quest: MemberQuest;
  friendName?: string;
  className?: string;
}) {
  const { quests, addQuest } = useGame();
  const { t } = useLang();
  const [busy, setBusy] = useState(false);

  const mine = normalizeTitle(quest.title);
  const already = quests.some(
    (q) => !q.archived && !q.completedAt && normalizeTitle(q.title) === mine
  );

  if (already) {
    return (
      <span className={`text-[11px] text-sage ${className}`}>✓ {t("walk.already")}</span>
    );
  }

  return (
    <Button
      tone="sage"
      className={`!px-2.5 !py-1 !text-[11px] ${className}`}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        haptic(12);
        await addQuest({
          title: quest.title,
          why: friendName ? t("walk.byWho", { name: friendName }) : "",
          category: quest.category,
          durationDays: quest.durationDays,
        });
        setBusy(false);
      }}
    >
      {busy ? t("walk.adopting") : t("walk.adopt")}
    </Button>
  );
}
