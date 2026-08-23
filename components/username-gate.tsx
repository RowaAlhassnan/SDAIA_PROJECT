"use client";

import { useState } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";
import { UsernameField } from "./username-field";
import { Button, Panel } from "./ui";

/**
 * A handle is the account's public id — every profile link, mention and friend
 * lookup resolves through it — so a hero without one cannot enter the app.
 *
 * Sign-up asks for the name, but the claim happens after the account exists and
 * can still lose a race. This is where that lands, along with any hero forged
 * before handles were required.
 */
export function UsernameGate({ children }: { children: React.ReactNode }) {
  const { hero, claimUsername, authError } = useGame();
  const { t } = useLang();
  const [username, setUsername] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!hero || hero.username) return <>{children}</>;

  async function claim() {
    setBusy(true);
    setFailed(false);
    // A claim can still lose to someone faster; the lookup is only advisory.
    const won = await claimUsername(username);
    setBusy(false);
    if (!won) setFailed(true);
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <h1 className="display text-center text-2xl font-black">{t("gate.title")}</h1>
      <p className="mt-2 text-center text-sm text-muted">{t("gate.body")}</p>

      <Panel interactive={false} className="mt-6">
        <UsernameField value={username} onChange={setUsername} onValidity={setOk} />
        {(failed || authError) && (
          <p role="alert" className="mt-2 text-xs text-ember">
            ⚠ {failed ? t("user.errClaim") : authError}
          </p>
        )}
        <Button className="mt-4 w-full" disabled={!ok || busy} onClick={claim}>
          {busy ? t("gate.busy") : t("user.claim")}
        </Button>
      </Panel>
    </div>
  );
}
