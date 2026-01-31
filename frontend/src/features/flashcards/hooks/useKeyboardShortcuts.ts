"use client";

import { useEffect, useCallback } from "react";
import type { ReviewQuality } from "../types";

interface UseKeyboardShortcutsProps {
  isActive: boolean;
  isFlipped: boolean;
  onFlip: () => void;
  onRate: (quality: ReviewQuality) => void;
  onNext: () => void;
  onPrevious: () => void;
  onEscape: () => void;
  canGoNext: boolean;
  canGoPrevious: boolean;
}

export function useKeyboardShortcuts({
  isActive,
  isFlipped,
  onFlip,
  onRate,
  onNext,
  onPrevious,
  onEscape,
  canGoNext,
  canGoPrevious,
}: UseKeyboardShortcutsProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!isActive) return;

      // Don't handle shortcuts if user is typing in an input
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      switch (event.key) {
        case " ": // Space
        case "Enter":
          event.preventDefault();
          onFlip();
          break;

        // Backend uses: AGAIN=1, HARD=2, GOT_IT=3
        case "1":
          if (isFlipped) {
            event.preventDefault();
            onRate(1); // Again
          }
          break;

        case "2":
          if (isFlipped) {
            event.preventDefault();
            onRate(2); // Hard
          }
          break;

        case "3":
          if (isFlipped) {
            event.preventDefault();
            onRate(3); // Got It
          }
          break;

        case "ArrowLeft":
          if (canGoPrevious) {
            event.preventDefault();
            onPrevious();
          }
          break;

        case "ArrowRight":
          if (canGoNext) {
            event.preventDefault();
            onNext();
          }
          break;

        case "Escape":
          event.preventDefault();
          onEscape();
          break;

        default:
          break;
      }
    },
    [
      isActive,
      isFlipped,
      onFlip,
      onRate,
      onNext,
      onPrevious,
      onEscape,
      canGoNext,
      canGoPrevious,
    ]
  );

  useEffect(() => {
    if (isActive) {
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isActive, handleKeyDown]);
}
