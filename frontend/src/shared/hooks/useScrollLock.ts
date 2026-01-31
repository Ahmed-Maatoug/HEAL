"use client";

import { useEffect, useRef, useCallback } from "react";

/**
 * Custom hook to lock body scroll when modal/tour is open.
 * Compensates for scrollbar width to prevent layout shift.
 *
 * @param isLocked - Whether scroll should be locked
 */
export function useScrollLock(isLocked: boolean): void {
  const originalStyles = useRef<{
    overflow: string;
    paddingRight: string;
    htmlOverflow: string;
  } | null>(null);

  const lock = useCallback(() => {
    if (typeof window === "undefined") return;

    // Calculate scrollbar width to prevent layout shift
    const scrollBarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    // Store original styles for restoration
    originalStyles.current = {
      overflow: document.body.style.overflow,
      paddingRight: document.body.style.paddingRight,
      htmlOverflow: document.documentElement.style.overflow,
    };

    // Apply lock styles to both body and html
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollBarWidth}px`;
    document.documentElement.style.overflow = "hidden";
  }, []);

  const unlock = useCallback(() => {
    if (typeof window === "undefined" || !originalStyles.current) return;

    // Restore original styles
    document.body.style.overflow = originalStyles.current.overflow;
    document.body.style.paddingRight = originalStyles.current.paddingRight;
    document.documentElement.style.overflow = originalStyles.current.htmlOverflow;
    originalStyles.current = null;
  }, []);

  useEffect(() => {
    if (isLocked) {
      lock();
    } else {
      unlock();
    }

    // Cleanup on unmount
    return () => {
      unlock();
    };
  }, [isLocked, lock, unlock]);
}
