"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useGame } from "@/components/game-provider";
import { LanguageToggle, useLang } from "@/components/language-provider";
import { Button, Field, Panel, inputClass } from "@/components/ui";
import { ARCHETYPES } from "@/lib/journey";
import type { ArchetypeId } from "@/lib/types";

const AVATARS = ["🦊", "🐺", "🦉", "🐉", "🦁", "🐢", "🦅", "🐈‍⬛", "🦌", "🐻", "🦇", "🕊️"];

export default function CreateHero() {
  const { ready, hero, createHero, backendKind, signInWithGoogle } = useGame();
  const { t, tl } = useLang();
  const router = useRouter();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [archetype, setArchetype] = useState<ArchetypeId>("warrior");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && hero) router.replace("/dashboard");
  }, [ready, hero, router]);

  async function forge() {
    setBusy(true);
    await createHero(name, avatar, archetype);
    router.push("/quests?new=1");
  }

  // The headline highlights one word; the dictionary marks its slot.
  const [titleBefore, titleAfter] = t("create.title").split("{hero}");

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16">
      <div className="flex justify-end">
        <LanguageToggle />
      </div>
      <p className="mt-4 text-center text-[11px] uppercase tracking-[0.3em] text-gold/80">
        {t("create.eyebrow")}
      </p>
      <h1 className="display mt-3 text-center text-3xl font-black sm:text-4xl">
        {titleBefore}
        <span className="gold-text">{t("create.titleAccent")}</span>
        {titleAfter}
      </h1>
      <p className="mt-3 text-center text-sm text-muted">{t("create.sub")}</p>

      <Panel interactive={false} className="animate-rise mt-8 flex flex-col gap-6">
        <Field label={t("create.nameLabel")} hint={t("create.nameHint")}>
          <input
            className={inputClass}
            value={name}
            maxLength={24}
            placeholder={t("create.namePlaceholder")}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <Field label={t("create.sigil")}>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAvatar(a)}
                aria-pressed={avatar === a}
                className={`press grid size-11 cursor-pointer place-items-center rounded-xl border text-xl transition-all duration-300 hover:scale-110 ${
                  avatar === a
                    ? "scale-125 border-gold bg-gold/20 shadow-[0_0_22px_-6px_var(--color-gold)]"
                    : "border-edge bg-black/30 hover:border-gold/50"
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </Field>

        <Field label={t("create.archetype")} hint={t("create.archetypeHint")}>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(ARCHETYPES) as ArchetypeId[]).map((id) => {
              const a = ARCHETYPES[id];
              const on = archetype === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setArchetype(id)}
                  aria-pressed={on}
                  className={`press lift cursor-pointer rounded-xl border p-3 text-start transition-all duration-300 ${
                    on ? "bg-white/[0.07]" : "border-edge bg-black/25 hover:border-white/25"
                  }`}
                  style={
                    on
                      ? { borderColor: a.accent, boxShadow: `0 0 0 1px ${a.accent}55` }
                      : undefined
                  }
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg" aria-hidden>
                      {a.icon}
                    </span>
                    <span
                      className="display text-sm font-bold"
                      style={{ color: a.accent }}
                    >
                      {tl(a.name)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{tl(a.blurb)}</p>
                  <p
                    className="mt-1.5 text-[11px] font-medium"
                    style={{ color: a.accent }}
                  >
                    {tl(a.perk)}
                  </p>
                </button>
              );
            })}
          </div>
        </Field>

        <div className="rune-divider" />

        <Button onClick={forge} disabled={busy || !name.trim()} className="py-3 text-base">
          {busy ? t("create.submitBusy") : `${t("create.submit")} ⚔️`}
        </Button>

        {backendKind === "firebase" && (
          <button
            onClick={() => signInWithGoogle()}
            className="cursor-pointer text-center text-xs text-muted underline-offset-4 hover:text-gold hover:underline"
          >
            {t("create.google")}
          </button>
        )}
      </Panel>
    </div>
  );
}
