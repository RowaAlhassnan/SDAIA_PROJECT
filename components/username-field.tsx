"use client";

import { useEffect, useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { Field, inputClass, inputErrorClass } from "./ui";
import {
  USERNAME_MAX,
  USERNAME_MIN,
  checkUsername,
  formatHandle,
  normalizeUsername,
  type UsernameProblem,
} from "@/lib/username";
import type { DictKey } from "@/lib/i18n";

const PROBLEM_KEY: Record<UsernameProblem, DictKey> = {
  tooShort: "user.errShort",
  tooLong: "user.errLong",
  shape: "user.errShape",
  reserved: "user.errReserved",
  leadingUnderscore: "user.errLeading",
};

/**
 * Username input with a live availability check. The check is advisory only —
 * the claim itself decides, because somebody can take the name between the
 * lookup and the write.
 */
export function UsernameField({
  value,
  onChange,
  onValidity,
}: {
  value: string;
  onChange: (v: string) => void;
  onValidity?: (ok: boolean) => void;
}) {
  const { usernameStatus, hero } = useGame();
  const { t } = useLang();
  const [state, setState] = useState<
    "idle" | "checking" | "free" | "taken" | "mine" | "unknown"
  >("idle");

  const name = normalizeUsername(value);
  const verdict = checkUsername(value);
  const isCurrent = Boolean(hero?.username && hero.username === name);

  useEffect(() => {
    if (isCurrent) {
      setState("mine");
      onValidity?.(true);
      return;
    }
    if (!verdict.ok) {
      setState("idle");
      onValidity?.(false);
      return;
    }
    setState("checking");
    onValidity?.(false);
    // Debounced: a fast typist should not fire a lookup per keystroke.
    const id = setTimeout(async () => {
      const status = await usernameStatus(name);
      setState(status);
      // If we could not check, do not block the person — the claim itself is
      // the authority, and it will say so if the name is gone.
      onValidity?.(status !== "taken");
    }, 350);
    return () => clearTimeout(id);
    // onValidity is a caller-owned callback; re-running on its identity would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, verdict.ok, isCurrent, usernameStatus]);

  const problemText =
    value.length > 0 && verdict.problem
      ? t(PROBLEM_KEY[verdict.problem], {
          n: verdict.problem === "tooLong" ? USERNAME_MAX : USERNAME_MIN,
        })
      : state === "taken"
        ? t("user.taken", { handle: formatHandle(name) })
        : null;

  return (
    <Field
      label={t("user.label")}
      hint={t("user.hint")}
      error={problemText}
      ok={state === "free" || state === "mine"}
    >
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted">
          @
        </span>
        <input
          className={`${problemText ? inputErrorClass : inputClass} latin ps-7 font-mono`}
          dir="ltr"
          value={value}
          maxLength={USERNAME_MAX + 4}
          autoComplete="username"
          placeholder={t("user.placeholder")}
          aria-invalid={Boolean(problemText)}
          onChange={(e) => onChange(normalizeUsername(e.target.value))}
        />
      </div>
      {!problemText && state !== "idle" && (
        <span
          className="mt-1.5 block text-xs"
          style={{
            color:
              state === "checking" || state === "unknown"
                ? "var(--color-muted)"
                : "var(--color-sage)",
          }}
        >
          {state === "checking"
            ? t("user.checking")
            : state === "mine"
              ? t("user.yours")
              : state === "unknown"
                ? t("user.unchecked")
                : t("user.available", { handle: formatHandle(name) })}
        </span>
      )}
    </Field>
  );
}
