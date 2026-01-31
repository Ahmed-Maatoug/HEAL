"use client";

import { AppShell } from "@/components/layout";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { AuthGuard, CompleteProfileModal } from "@/components/auth";
import { UserProvider } from "@/contexts/UserContext";
import { FocusModeProvider } from "@/contexts/FocusModeContext";
import { HealerProvider } from "@/contexts/HealerContext";
import { HealerAI } from "@/components/healer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <UserProvider>
        <FocusModeProvider>
          <HealerProvider>
            <NavigationProgress />
            <AppShell>{children}</AppShell>
            <HealerAI />
            <CompleteProfileModal />
          </HealerProvider>
        </FocusModeProvider>
      </UserProvider>
    </AuthGuard>
  );
}
