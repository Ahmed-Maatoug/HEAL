"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";

interface UseNavigationGuardOptions {
  /**
   * Whether the guard is active
   */
  enabled: boolean;
  /**
   * Message to show in the browser's native dialog (beforeunload)
   */
  message?: string;
  /**
   * Callback when user confirms exit
   */
  onConfirmExit?: () => void | Promise<void>;
}

interface UseNavigationGuardReturn {
  /**
   * Whether the confirmation dialog should be shown
   */
  showConfirmDialog: boolean;
  /**
   * Set the dialog visibility manually
   */
  setShowConfirmDialog: (show: boolean) => void;
  /**
   * Call this when user confirms they want to exit
   */
  confirmExit: () => void;
  /**
   * Call this when user cancels the exit
   */
  cancelExit: () => void;
  /**
   * Navigate to a path (will trigger guard if enabled)
   */
  navigateTo: (path: string) => void;
}

/**
 * Hook to guard against accidental navigation during QCM sessions.
 * Handles:
 * - Browser back/forward buttons (popstate)
 * - Tab close/refresh (beforeunload)
 * - Programmatic navigation (via navigateTo)
 *
 * Usage:
 * ```tsx
 * const { showConfirmDialog, confirmExit, cancelExit, navigateTo } = useNavigationGuard({
 *   enabled: isInExamMode,
 *   onConfirmExit: () => saveProgressToBackend(),
 * });
 * ```
 */
export function useNavigationGuard({
  enabled,
  message = "Êtes-vous sûr de vouloir quitter ?",
  onConfirmExit,
}: UseNavigationGuardOptions): UseNavigationGuardReturn {
  const router = useRouter();
  const pathname = usePathname();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const pendingNavigationRef = useRef<string | null>(null);
  const isConfirmingRef = useRef(false);

  // Handle browser refresh/close (beforeunload)
  useEffect(() => {
    if (!enabled) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Modern browsers require returnValue to be set
      e.returnValue = message;
      return message;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [enabled, message]);

  // Handle browser back/forward buttons (popstate)
  useEffect(() => {
    if (!enabled) return;

    // Push a dummy state to detect back navigation
    window.history.pushState({ guardActive: true }, "", pathname);

    const handlePopState = (e: PopStateEvent) => {
      if (isConfirmingRef.current) {
        // User confirmed exit, allow navigation
        return;
      }

      // Prevent the navigation by pushing the state back
      window.history.pushState({ guardActive: true }, "", pathname);

      // Show confirmation dialog
      setShowConfirmDialog(true);
      pendingNavigationRef.current = "__BACK__";
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [enabled, pathname]);

  // Navigate to a specific path (triggers guard)
  const navigateTo = useCallback(
    (path: string) => {
      if (!enabled) {
        router.push(path);
        return;
      }

      // Store the pending path and show dialog
      pendingNavigationRef.current = path;
      setShowConfirmDialog(true);
    },
    [enabled, router]
  );

  // Confirm exit - execute pending navigation
  const confirmExit = useCallback(async () => {
    isConfirmingRef.current = true;

    // Call the onConfirmExit callback if provided
    if (onConfirmExit) {
      await onConfirmExit();
    }

    setShowConfirmDialog(false);

    const pendingPath = pendingNavigationRef.current;
    pendingNavigationRef.current = null;

    if (pendingPath === "__BACK__") {
      // Go back in history
      window.history.back();
    } else if (pendingPath) {
      // Navigate to the pending path
      router.push(pendingPath);
    }

    // Reset the confirming flag after navigation
    setTimeout(() => {
      isConfirmingRef.current = false;
    }, 100);
  }, [router, onConfirmExit]);

  // Cancel exit - stay on page
  const cancelExit = useCallback(() => {
    setShowConfirmDialog(false);
    pendingNavigationRef.current = null;
  }, []);

  return {
    showConfirmDialog,
    setShowConfirmDialog,
    confirmExit,
    cancelExit,
    navigateTo,
  };
}

export default useNavigationGuard;
