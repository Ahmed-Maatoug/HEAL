"use client";

import { useEffect } from "react";
import { setupNotificationsCacheSync } from "@/api/notificationsApi";
import { useAuth } from "@/features/auth/hooks/useAuth";

/**
 * AppSetup - Global initialization component
 *
 * Initializes app-wide managers and services:
 * - Auth state bootstrap (reads tokens from localStorage, fetches user)
 * - Notifications cache sync (connects realtime to RTK Query)
 *
 * This ensures managers are initialized once before any components mount.
 */
export function AppSetup({ children }: { children: React.ReactNode }) {
  // Bootstrap auth state from localStorage on app load
  // This hook reads stored tokens and fetches user data if available
  const { isBootstrapping } = useAuth();

  useEffect(() => {
    console.log("[AppSetup] Initializing managers");

    // Setup notifications cache sync listener
    setupNotificationsCacheSync();

    console.log("[AppSetup] Managers initialized successfully");
  }, []);

  // Log auth bootstrap status for debugging
  useEffect(() => {
    if (!isBootstrapping) {
      console.log("[AppSetup] Auth bootstrap complete");
    }
  }, [isBootstrapping]);

  return <>{children}</>;
}
