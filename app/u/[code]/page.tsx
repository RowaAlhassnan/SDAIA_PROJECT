"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthGate } from "@/components/auth-gate";
import { Logo } from "@/components/logo";
import { useGame } from "@/components/game-provider";
import { LanguageToggle, useLang } from "@/components/language-provider";
import { Button, Empty, Panel, Stat } from "@/components/ui";
import { AdoptQuest } from "@/components/adopt-quest";
import { Ring } from "@/components/motion";
import { CATEGORIES, HERO_ACCENT, levelProgress, stageDef } from "@/lib/journey";
import { formatHandle } from "@/lib/username";
import type { ProfileCard } from "@/lib/types";

function PublicProfile() {
  const { code } = useParams<{ code: string }>();
  const { uid, friends, findByHandle, addFriendByCode, refreshFriends } = useGame();
  const { t, tl, lang } = useLang();
  const [card, setCard] = useState<ProfileCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const found = await findByHandle(decodeURIComponent(code));
      if (!cancelled) {
        setCard(found);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, findByHandle]);

  useEffect(() => {
    refreshFriends();
  }, [refreshFriends]);

  if (loading) {
    return (
      <p className="py-20 text-center text-sm text-muted">{t("app.loading")}</p>
    );
  }

  if (!card) {
    return (
      <Empty
        icon="🧭"
        title={t("profile.notFound")}
        body={t("profile.notFoundBody")}
        action={
          <Link href="/friends" className="mt-2 text-sm text-gold hover:underline">
            {t("friends.title")}
          </Link>
        }
      />
    );
  }

  const prog = levelProgress(card.xp);
  const isYou = card.uid === uid;
  const isFriend = friends.some((f) => f.members.includes(card.uid));

  return (
    <div className="flex flex-col gap-6">
      <Panel interactive={false} glow={HERO_ACCENT}>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-start">
          <Ring pct={prog.pct} size={92} stroke={5} color={HERO_ACCENT}>
            <span
              className="grid size-[70px] place-items-center rounded-2xl border text-4xl"
              style={{ borderColor: `${HERO_ACCENT}66`, background: `${HERO_ACCENT}18` }}
            >
              {card.avatar}
            </span>
          </Ring>
          <div className="min-w-0 flex-1">
            <h1 className="display text-2xl font-black">{card.name}</h1>
            {card.username && (
              <p className="latin font-mono text-sm text-arcane" dir="ltr">
                {formatHandle(card.username)}
              </p>
            )}
            <p className="gold-text display text-sm font-bold">{tl(prog.title)}</p>
            {card.tagline && (
              <p className="mt-2 text-sm text-parchment italic">“{card.tagline}”</p>
            )}
            <p className="mt-2 text-xs text-muted">
              {t("profile.joined", {
                date: new Date(card.joinedAt).toLocaleDateString(
                  lang === "ar" ? "ar" : "en"
                ),
              })}
            </p>
          </div>
        </div>

        <div className="mt-4">
          {isYou ? (
            <p className="text-xs text-muted">{t("profile.isYou")}</p>
          ) : isFriend ? (
            <p className="text-xs text-sage">✓ {t("profile.isFriend")}</p>
          ) : (
            <Button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await addFriendByCode(card.code);
                setBusy(false);
              }}
            >
              🤝 {t("profile.addFriend")}
            </Button>
          )}
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="🌟" value={`Lv. ${prog.level}`} label={t("shell.xpUnit")} />
        <Stat icon="🔥" value={card.streak} label={t("dash.statStreak")} color="var(--color-ember)" />
        <Stat icon="⚔️" value={card.deeds} label={t("dash.statDeeds")} color="var(--color-arcane)" />
        <Stat icon="👑" value={card.questsDone} label={t("hall.statLegends")} />
      </div>

      <section>
        <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted">
          {t("profile.onTheRoad")}
        </p>
        {card.quests.length === 0 ? (
          <p className="text-sm text-muted">{t("profile.noQuests")}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {card.quests.map((q) => {
              const def = stageDef(q.stage);
              return (
                <Panel key={q.id} glow={def.color} className="!p-4">
                  <div className="flex items-center gap-3">
                    <Ring
                      pct={(q.deedsDone / Math.max(1, q.durationDays)) * 100}
                      size={38}
                      stroke={3}
                      color={def.color}
                    >
                      <span className="text-sm" aria-hidden>
                        {CATEGORIES[q.category].icon}
                      </span>
                    </Ring>
                    <div className="min-w-0 flex-1">
                      <p className="display truncate text-sm font-bold">{q.title}</p>
                      <p className="truncate text-xs" style={{ color: def.color }}>
                        {tl(def.name)} · {q.deedsDone}/{q.durationDays}
                      </p>
                    </div>
                    {!isYou && <AdoptQuest quest={q} friendName={card.name} />}
                  </div>
                </Panel>
              );
            })}
          </div>
        )}
      </section>

      <p className="text-xs text-muted/70">🔒 {t("profile.private")}</p>
    </div>
  );
}

export default function PublicProfilePage() {
  const { t } = useLang();
  return (
    <AuthGate>
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/friends" className="display flex items-center gap-2 text-sm font-bold">
            <Logo size={24} />
            <span className="gold-text">{t("app.name")}</span>
          </Link>
          <LanguageToggle />
        </div>
        <PublicProfile />
      </div>
    </AuthGate>
  );
}
