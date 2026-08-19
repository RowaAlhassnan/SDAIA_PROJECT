"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { useGame } from "@/components/game-provider";
import { LanguageToggle, useLang } from "@/components/language-provider";
import { Button, Field, Panel, inputClass, inputErrorClass } from "@/components/ui";
import { UsernameField } from "@/components/username-field";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  checkPassword,
  isPlausibleEmail,
  type PasswordProblem,
} from "@/lib/auth";
import type { DictKey } from "@/lib/i18n";
import { authAvailable } from "@/lib/store";

const PROBLEM_KEY: Record<PasswordProblem, DictKey> = {
  tooShort: "auth.pwTooShort",
  tooLong: "auth.pwTooLong",
  common: "auth.pwCommon",
  containsEmail: "auth.pwContainsEmail",
  repeated: "auth.pwRepeated",
};

const STRENGTH_KEY: DictKey[] = [
  "auth.strength0",
  "auth.strength1",
  "auth.strength2",
  "auth.strength3",
  "auth.strength4",
];

const STRENGTH_COLOR = ["#ff5c5c", "#ff7a45", "#f5c451", "#9fd67f", "#5fd6a5"];

function StrengthMeter({ score, label }: { score: number; label: string }) {
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{
              background: i < score ? STRENGTH_COLOR[score] : "rgba(255,255,255,0.10)",
            }}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px]" style={{ color: STRENGTH_COLOR[score] }}>
        {label}
      </p>
    </div>
  );
}

function AuthInner() {
  const {
    ready,
    account,
    signUpWithEmail,
    signInWithEmail,
    sendPasswordReset,
    authError,
    clearAuthError,
  } = useGame();
  const { t } = useLang();
  const router = useRouter();
  const params = useSearchParams();

  const [mode, setMode] = useState<"in" | "up">(
    params.get("mode") === "up" ? "up" : "in"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [handleOk, setHandleOk] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  // A field only complains once you have left it, or once you have tried to
  // submit — nagging while someone is still typing their email is hostile.
  const [touched, setTouched] = useState({ email: false, password: false, name: false });
  const touchAll = () => setTouched({ email: true, password: true, name: true });

  // A signed-in hero has no business on this page.
  useEffect(() => {
    if (ready && account && !account.isAnonymous) router.replace("/dashboard");
  }, [ready, account, router]);

  useEffect(() => {
    clearAuthError();
    setNotice("");
    setTouched({ email: false, password: false, name: false });
  }, [mode, clearAuthError]);

  const verdict = checkPassword(password, email);
  const emailOk = isPlausibleEmail(email);
  const signingUp = mode === "up";

  // One place decides what is wrong with each field.
  const emailError = !email.trim()
    ? t("auth.fieldEmailRequired")
    : !emailOk
      ? t("auth.fieldEmailInvalid")
      : null;

  // An empty box gets a message here; a filled-but-weak password is explained
  // in full by the policy list under the strength meter.
  const passwordError = password ? null : t("auth.fieldPasswordRequired");

  const nameError = signingUp && !name.trim() ? t("auth.fieldNameRequired") : null;

  const policyProblems = signingUp && password ? verdict.problems : [];
  const formValid =
    !emailError && !passwordError && !nameError && policyProblems.length === 0 &&
    (!signingUp || handleOk);

  const showEmailError = touched.email ? emailError : null;
  const showPasswordError = touched.password ? passwordError : null;
  const showNameError = touched.name ? nameError : null;

  async function submit() {
    if (!formValid) {
      touchAll();
      setNotice("");
      return;
    }
    setBusy(true);
    const ok =
      signingUp
        ? await signUpWithEmail(email, password, name, username)
        : await signInWithEmail(email, password);
    setBusy(false);
    if (ok) router.push("/dashboard");
  }

  async function reset() {
    if (!emailOk) {
      setNotice(t("auth.resetNeedEmail"));
      return;
    }
    await sendPasswordReset(email);
    // Deliberately the same message whether or not the account exists.
    setNotice(t("auth.resetSent"));
  }

  const unavailable = !authAvailable;

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div className="flex items-center justify-between">
        <Link href="/" className="display flex items-center gap-2 text-base font-bold">
          <Logo size={26} />
          <span className="gold-text">{t("app.name")}</span>
        </Link>
        <LanguageToggle />
      </div>

      <h1 className="display mt-10 text-center text-2xl font-black sm:text-3xl">
        {t("auth.title")}
      </h1>
      <p className="mt-2 text-center text-sm text-muted">
        {mode === "in" ? t("auth.subtitleIn") : t("auth.subtitleUp")}
      </p>

      <div className="mt-6 flex gap-2">
        {(["in", "up"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`flex-1 cursor-pointer rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              mode === m
                ? "border-gold bg-gold/15 text-gold"
                : "border-edge bg-black/25 text-muted hover:border-gold/40"
            }`}
          >
            {m === "in" ? t("auth.tabIn") : t("auth.tabUp")}
          </button>
        ))}
      </div>

      <Panel interactive={false} className="mt-3 flex flex-col gap-4">
        {unavailable && (
          <p className="rounded-lg border border-ember/40 bg-ember/[0.08] px-3 py-2 text-xs text-ember">
            {t("auth.notConfigured")}
          </p>
        )}

        {mode === "up" && account?.isAnonymous && (
          <p className="rounded-lg border border-sage/30 bg-sage/[0.07] px-3 py-2 text-xs text-sage">
            {t("auth.upgradeNote")}
          </p>
        )}

        {mode === "up" && (
          <Field
            label={t("create.nameLabel")}
            error={showNameError}
            ok={name.trim().length > 0}
          >
            <input
              className={showNameError ? inputErrorClass : inputClass}
              value={name}
              maxLength={40}
              autoComplete="name"
              aria-invalid={Boolean(showNameError)}
              placeholder={t("create.namePlaceholder")}
              onBlur={() => setTouched((p) => ({ ...p, name: true }))}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
        )}

        {signingUp && (
          <UsernameField value={username} onChange={setUsername} onValidity={setHandleOk} />
        )}

        <Field label={t("auth.email")} error={showEmailError} ok={emailOk}>
          <input
            className={showEmailError ? inputErrorClass : inputClass}
            value={email}
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            maxLength={254}
            aria-invalid={Boolean(showEmailError)}
            placeholder={t("auth.emailPlaceholder")}
            onBlur={() => setTouched((p) => ({ ...p, email: true }))}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field
          label={t("auth.password")}
          error={showPasswordError}
          ok={signingUp ? verdict.ok && password.length > 0 : password.length > 0}
          hint={signingUp ? t("auth.passwordHint", { n: MIN_PASSWORD_LENGTH }) : undefined}
        >
          <div className="relative">
            <input
              className={`${showPasswordError ? inputErrorClass : inputClass} pe-16`}
              value={password}
              type={reveal ? "text" : "password"}
              dir="ltr"
              maxLength={MAX_PASSWORD_LENGTH}
              autoComplete={signingUp ? "new-password" : "current-password"}
              aria-invalid={Boolean(showPasswordError)}
              onBlur={() => setTouched((p) => ({ ...p, password: true }))}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              className="absolute inset-y-0 end-3 cursor-pointer text-[11px] font-semibold text-muted hover:text-gold"
            >
              {reveal ? t("auth.hide") : t("auth.show")}
            </button>
          </div>
        </Field>

        {signingUp && password.length > 0 && (
          <div className="-mt-2">
            <StrengthMeter score={verdict.score} label={t(STRENGTH_KEY[verdict.score])} />
            {policyProblems.map((p) => (
              <p
                key={p}
                role="alert"
                className="animate-rise mt-1 flex items-start gap-1.5 text-[11px] text-ember"
              >
                <span aria-hidden>⚠</span>
                <span>
                  {t(PROBLEM_KEY[p], {
                    n: p === "tooLong" ? MAX_PASSWORD_LENGTH : MIN_PASSWORD_LENGTH,
                  })}
                </span>
              </p>
            ))}
          </div>
        )}

        {!formValid && (touched.email || touched.password || touched.name) && (
          <p className="text-center text-[11px] text-muted">{t("auth.fixFields")}</p>
        )}

        {authError && (
          <p
            role="alert"
            className="rounded-lg border border-ember/40 bg-ember/[0.08] px-3 py-2 text-xs text-ember"
          >
            {authError}
          </p>
        )}
        {notice && (
          <p className="rounded-lg border border-sage/30 bg-sage/[0.07] px-3 py-2 text-xs text-sage">
            {notice}
          </p>
        )}

        <Button disabled={busy || unavailable} onClick={submit} className="py-3">
          {busy
            ? signingUp
              ? t("auth.busyUp")
              : t("auth.busyIn")
            : signingUp
              ? t("auth.submitUp")
              : t("auth.submitIn")}
        </Button>

        {mode === "in" && (
          <button
            onClick={reset}
            className="cursor-pointer text-center text-xs text-muted underline-offset-4 hover:text-gold hover:underline"
          >
            {t("auth.forgot")}
          </button>
        )}

        <p className="text-center text-[11px] text-muted/70">{t("auth.needAccount")}</p>
      </Panel>

      <p className="mt-5 text-center text-xs text-muted">
        <button
          onClick={() => setMode(mode === "in" ? "up" : "in")}
          className="cursor-pointer underline-offset-4 hover:text-gold hover:underline"
        >
          {mode === "in" ? t("auth.switchToUp") : t("auth.switchToIn")}
        </button>
      </p>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthInner />
    </Suspense>
  );
}
