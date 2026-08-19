"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useGame } from "./game-provider";
import { useLang } from "./language-provider";

/**
 * Everything behind this needs an account. There is no guest path: a chronicle
 * belongs to a person, and it has to survive their device.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { ready, account } = useGame();
  const { t } = useLang();
  const router = useRouter();

  useEffect(() => {
    if (ready && !account) router.replace("/auth");
  }, [ready, account, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="animate-float text-5xl">🕯️</span>
          <p className="display animate-glow text-sm tracking-widest text-muted">
            {t("app.loading")}
          </p>
          <span className="h-0.5 w-32 overflow-hidden rounded-full bg-edge">
            <span className="bar-shimmer relative block h-full w-full bg-gold/40" />
          </span>
        </div>
      </div>
    );
  }

  if (!account) return null; // redirecting
  return <>{children}</>;
}
