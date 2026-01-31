"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Box, CircularProgress, Typography } from "@mui/material";
import { useAppSelector } from "@/store/hooks";
import { getAccessToken } from "@/lib/apollo";

/**
 * AuthGuard - Protects routes that require authentication
 *
 * This is the SINGLE SOURCE OF TRUTH for route protection.
 * Middleware no longer handles auth checks (it can't access localStorage).
 *
 * Flow:
 * 1. Check localStorage for token (instant)
 * 2. Wait for Redux auth bootstrap to complete
 * 3. If no token AND not authenticated -> redirect to login
 * 4. If has token OR authenticated -> render children
 */

interface AuthGuardProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}

export default function AuthGuard({
  children,
  requireOnboarding: _requireOnboarding = true,
}: AuthGuardProps) {
  const pathname = usePathname();
  const { isAuthenticated, isBootstrapping } = useAppSelector((state) => state.auth);
  const [checkComplete, setCheckComplete] = useState(false);
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  // Check localStorage token on mount
  useEffect(() => {
    const token = getAccessToken();
    setHasToken(!!token);
    setCheckComplete(true);
    console.log("[AuthGuard] Token check:", token ? "found" : "not found");
  }, []);

  // Redirect handler using window.location for reliability
  const redirectToLogin = useCallback(() => {
    const loginUrl = `/login?redirectTo=${encodeURIComponent(pathname)}`;
    console.log("[AuthGuard] No auth - redirecting to:", loginUrl);
    window.location.href = loginUrl;
  }, [pathname]);

  // Handle redirect when auth state is determined
  useEffect(() => {
    // Wait for both local check and Redux bootstrap
    if (!checkComplete || isBootstrapping) {
      return;
    }

    // If no token and not authenticated, redirect to login
    if (!hasToken && !isAuthenticated) {
      redirectToLogin();
    }
  }, [checkComplete, isBootstrapping, hasToken, isAuthenticated, redirectToLogin]);

  // Still checking - show loading
  if (!checkComplete || isBootstrapping) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: 2,
          bgcolor: "background.default",
        }}
      >
        <CircularProgress size={32} />
        <Typography variant="body2" color="text.secondary">
          Vérification...
        </Typography>
      </Box>
    );
  }

  // No auth - show loading while redirecting
  if (!hasToken && !isAuthenticated) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: 2,
          bgcolor: "background.default",
        }}
      >
        <CircularProgress size={32} />
        <Typography variant="body2" color="text.secondary">
          Redirection...
        </Typography>
      </Box>
    );
  }

  // Has token or authenticated - render protected content
  return <>{children}</>;
}

// Export function to clear auth cache on logout (for compatibility)
export function clearAuthCache() {
  // No longer needed with new auth system
  // Kept for backwards compatibility
}
