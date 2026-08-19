"use client";

import { useState } from "react";
import { useGame } from "@/components/game-provider";
import { useLang } from "@/components/language-provider";
import { Button, Field, Panel, SectionTitle, Stat, inputClass } from "@/components/ui";
import { Reveal, Ring, haptic } from "@/components/motion";
import { BADGES, CATEGORIES, HERO_ACCENT, levelProgress, questProgress } from "@/lib/journey";
import { MAX_TAGLINE } from "@/lib/profile";
import { formatHandle } from "@/lib/username";
import { UsernameField } from "@/components/username-field";

const AVATARS = ["🦊", "🐺", "🦉", "🐉", "🦁", "🐢", "🦅", "🐈‍⬛", "🦌", "🐻", "🦇", "🕊️"];

export default function ProfilePage() {
  const { hero, quests, deeds, updateProfile, claimUsername } = useGame();
  const { t, tl, lang } = useLang();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [tagline, setTagline] = useState("");
  const [username, setUsername] = useState("");
  const [handleOk, setHandleOk] = useState(false);
  const [handleError, setHandleError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!hero) return null;
  const prog = levelProgress(hero.xp);
  const open = quests.filter((q) => !q.archived && !q.completedAt);
  const code = hero.profileCode ?? "";

  function startEditing() {
    if (!hero) return;
    setName(hero.name);
    setAvatar(hero.avatar);
    setTagline(hero.tagline ?? "");
    setUsername(hero.username ?? "");
    setHandleError(null);
    setEditing(true);
  }

  async function save() {
    if (username && username !== hero?.username) {
      const won = await claimUsername(username);
      if (!won) {
        setHandleError(t("user.errClaim"));
        return;
      }
    }
    await updateProfile({ name, avatar, tagline });
    setEditing(false);
    haptic(12);
  }

  return (
    <div className="flex flex-col gap-8">
      <SectionTitle
        eyebrow={t("profile.eyebrow")}
        title={t("profile.title")}
        action={
          !editing && (
            <span className="flex gap-2">
              <Button
                tone="ghost"
                className="!px-3 !py-1.5 !text-xs"
                onClick={async () => {
                  const url = `${window.location.origin}/u/${hero.username ?? code}`;
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: hero.name, url });
                      return;
                    } catch {
                      /* dismissed */
                    }
                  }
                  await navigator.clipboard?.writeText(url);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                🔗 {copied ? t("profile.copied") : t("profile.share")}
              </Button>
              <Button tone="ghost" className="!px-3 !py-1.5 !text-xs" onClick={startEditing}>
                ✎ {t("profile.edit")}
              </Button>
            </span>
          )
        }
      />

      <Panel interactive={false} glow={HERO_ACCENT}>
        {editing ? (
          <div className="flex flex-col gap-4">
            <Field label={t("create.nameLabel")}>
              <input
                className={inputClass}
                value={name}
                maxLength={24}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            {/* Only offered when there is no handle yet — a hero made before
                usernames existed, or one whose claim lost a race at sign-up. */}
            {!hero.username && (
              <>
                <UsernameField
                  value={username}
                  onChange={setUsername}
                  onValidity={setHandleOk}
                />
                {handleError && (
                  <p role="alert" className="text-xs text-ember">
                    ⚠ {handleError}
                  </p>
                )}
              </>
            )}

            <Field label={t("create.sigil")}>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    onClick={() => setAvatar(a)}
                    aria-pressed={avatar === a}
                    className={`press grid size-10 cursor-pointer place-items-center rounded-xl border text-lg transition ${
                      avatar === a
                        ? "scale-110 border-gold bg-gold/20"
                        : "border-edge bg-black/30 hover:border-gold/50"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </Field>
            <Field
              label={t("profile.tagline")}
              hint={t("profile.taglineHint", { n: MAX_TAGLINE - tagline.length })}
            >
              <input
                className={inputClass}
                value={tagline}
                maxLength={MAX_TAGLINE}
                placeholder={t("profile.taglinePlaceholder")}
                onChange={(e) => setTagline(e.target.value)}
              />
            </Field>
            <div className="flex gap-2">
              <Button
                onClick={save}
                disabled={!name.trim() || (!hero.username && username.length > 0 && !handleOk)}
              >
                {t("profile.save")}
              </Button>
              <Button tone="ghost" onClick={() => setEditing(false)}>
                {t("profile.cancel")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-start">
            <Ring pct={prog.pct} size={92} stroke={5} color={HERO_ACCENT}>
              <span
                className="grid size-[70px] place-items-center rounded-2xl border text-4xl"
                style={{ borderColor: `${HERO_ACCENT}66`, background: `${HERO_ACCENT}18` }}
              >
                {hero.avatar}
              </span>
            </Ring>
            <div className="min-w-0 flex-1">
              <h1 className="display text-2xl font-black">{hero.name}</h1>
              <p className="latin font-mono text-sm text-arcane" dir="ltr">
                {hero.username ? formatHandle(hero.username) : t("user.none")}
              </p>
              <p className="gold-text display text-sm font-bold">{tl(prog.title)}</p>
              {hero.tagline ? (
                <p className="mt-2 text-sm text-parchment italic">“{hero.tagline}”</p>
              ) : (
                <p className="mt-2 text-sm text-muted">{t("profile.taglinePlaceholder")}</p>
              )}
              <p className="mt-2 text-xs text-muted">
                {t("profile.joined", {
                  date: new Date(hero.createdAt).toLocaleDateString(
                    lang === "ar" ? "ar" : "en"
                  ),
                })}
              </p>
            </div>
          </div>
        )}
      </Panel>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="🌟" value={`Lv. ${prog.level}`} label={t("shell.xpUnit")} />
        <Stat icon="🔥" value={hero.bestStreak} label={t("hall.statBest")} color="var(--color-ember)" />
        <Stat icon="⚔️" value={deeds.length} label={t("dash.statDeeds")} color="var(--color-arcane)" />
        <Stat icon="🏆" value={`${hero.badges.length}/${BADGES.length}`} label={t("hall.statBadges")} />
      </div>

      <Reveal>
        <SectionTitle eyebrow={t("profile.onTheRoad")} title={t("nav.quests")} />
        {open.length === 0 ? (
          <p className="text-sm text-muted">{t("profile.noQuests")}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {open.map((q) => {
              const p = questProgress(q);
              return (
                <Panel key={q.id} className="!p-4" glow={p.currentStage.color}>
                  <div className="flex items-center gap-3">
                    <Ring pct={p.pct} size={38} stroke={3} color={p.currentStage.color}>
                      <span className="text-sm" aria-hidden>
                        {CATEGORIES[q.category].icon}
                      </span>
                    </Ring>
                    <div className="min-w-0 flex-1">
                      <p className="display truncate text-sm font-bold">{q.title}</p>
                      <p className="truncate text-xs" style={{ color: p.currentStage.color }}>
                        {tl(p.currentStage.name)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    {t("dash.questMeta", {
                      done: q.deedsDone,
                      total: q.durationDays,
                      lessons: q.stumbles,
                    })}
                  </p>
                </Panel>
              );
            })}
          </div>
        )}
      </Reveal>

      <p className="text-xs text-muted/70">🔒 {t("profile.private")}</p>
    </div>
  );
}
