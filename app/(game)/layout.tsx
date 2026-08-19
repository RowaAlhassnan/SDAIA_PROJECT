import { AuthGate } from "@/components/auth-gate";
import { Shell } from "@/components/shell";
import { SocialProvider } from "@/components/social-provider";

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <SocialProvider>
        <Shell>{children}</Shell>
      </SocialProvider>
    </AuthGate>
  );
}
