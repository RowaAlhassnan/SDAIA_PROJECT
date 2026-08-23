import { AuthGate } from "@/components/auth-gate";
import { Shell } from "@/components/shell";
import { UsernameGate } from "@/components/username-gate";
import { SocialProvider } from "@/components/social-provider";

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <UsernameGate>
        <SocialProvider>
          <Shell>{children}</Shell>
        </SocialProvider>
      </UsernameGate>
    </AuthGate>
  );
}
