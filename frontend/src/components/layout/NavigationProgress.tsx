"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Box, keyframes } from "@mui/material";

/**
 * NavigationProgress - Lightweight progress bar for route transitions
 *
 * IMPORTANT: This component does NOT intercept clicks or interfere with navigation.
 * It simply observes pathname changes and shows a visual indicator.
 *
 * How it works:
 * 1. Stores the previous pathname
 * 2. When pathname changes, shows progress bar
 * 3. Animates to completion, then hides
 */

const fadeOut = keyframes`
  0% { opacity: 1; }
  100% { opacity: 0; }
`;

export function NavigationProgress() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const prevPathname = useRef(pathname);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showProgress = useCallback(() => {
    setIsCompleting(true);
    setIsVisible(true);
  }, []);

  const hideProgress = useCallback(() => {
    setIsVisible(false);
    setIsCompleting(false);
  }, []);

  useEffect(() => {
    // Clear any pending timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Check if pathname actually changed
    if (prevPathname.current !== pathname) {
      // Use requestAnimationFrame to defer state updates
      requestAnimationFrame(() => {
        showProgress();
      });

      // Hide after animation completes
      timeoutRef.current = setTimeout(() => {
        hideProgress();
      }, 300);

      // Update previous pathname
      prevPathname.current = pathname;
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [pathname, showProgress, hideProgress]);

  if (!isVisible) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        height: 3,
        pointerEvents: "none", // Never interfere with clicks
      }}
    >
      <Box
        sx={{
          height: "100%",
          bgcolor: "var(--heal-primary, #10b981)",
          boxShadow: "0 0 10px var(--heal-primary, #10b981)",
          width: isCompleting ? "100%" : "0%",
          transition: "width 0.2s ease-out",
          animation: isCompleting
            ? `${fadeOut} 0.3s ease-out 0.1s forwards`
            : undefined,
        }}
      />
    </Box>
  );
}

// Re-export for backwards compatibility
export function useNavigationLoading() {
  return { isPending: false, navigate: (cb: () => void) => cb() };
}
