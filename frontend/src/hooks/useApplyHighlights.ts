"use client";

import { useEffect, useCallback, useState, useRef, RefObject } from "react";
import { useAppSelector } from "@/store/hooks";
import {
  createRangeFromOffsets,
  applyHighlightMark,
  removeHighlightById,
  groupBy,
  type HighlightColor,
} from "@/lib/highlights";

interface UseApplyHighlightsResult {
  isApplying: boolean;
  appliedCount: number;
  reapply: () => void;
}

/**
 * Hook that applies PERSISTED highlights from backend to the DOM.
 *
 * IMPORTANT: This hook ONLY applies highlights that have been saved to the backend
 * (numeric IDs). Optimistic highlights (IDs starting with "hl-") are applied
 * immediately by ContentRenderer via surroundContents() and should NOT be
 * re-applied by this hook.
 *
 * @param containerRef - Ref to the container element where highlights should be applied
 * @param enabled - Whether the hook is enabled (default: true)
 * @returns Object with isApplying state, appliedCount, and reapply function
 */
export function useApplyHighlights(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean = true
): UseApplyHighlightsResult {
  const [isApplying, setIsApplying] = useState(false);
  const [appliedCount, setAppliedCount] = useState(0);

  // Track which highlights we've already applied to avoid re-applying
  const appliedIdsRef = useRef<Set<string>>(new Set());

  // Get highlights state from Redux
  const highlights = useAppSelector((state) => state.highlights.highlights);
  const hideHighlights = useAppSelector((state) => state.highlights.hideHighlights);
  const isLoading = useAppSelector((state) => state.highlights.isLoading);

  // Find a mark element with optimistic ID that matches the given highlight
  const findOptimisticMark = useCallback(
    (highlight: { text: string; sectionId: string }): HTMLElement | null => {
      // Find all marks with optimistic IDs
      const optimisticMarks = document.querySelectorAll(
        '[data-highlight-id^="hl-"]'
      );
      for (const mark of optimisticMarks) {
        // Check if text content matches
        if (mark.textContent === highlight.text) {
          // Check if it's in the same section
          const section = mark.closest(`#${highlight.sectionId}`);
          if (section) {
            return mark as HTMLElement;
          }
        }
      }
      return null;
    },
    []
  );

  // Apply highlights to DOM - ONLY persisted highlights from backend
  const applyHighlights = useCallback(() => {
    if (!containerRef.current) {
      console.log("[Highlights] Container ref not available");
      return;
    }

    // Filter to only backend-persisted highlights (numeric IDs, not optimistic "hl-" IDs)
    const persistedHighlights = highlights.filter((h) => {
      const id = String(h.id);
      // Skip optimistic highlights - they're already applied by ContentRenderer
      if (id.startsWith("hl-")) {
        return false;
      }
      // Skip if we've already applied this highlight
      if (appliedIdsRef.current.has(id)) {
        return false;
      }
      // Skip if mark already exists in DOM with this ID
      if (document.querySelector(`[data-highlight-id="${id}"]`)) {
        appliedIdsRef.current.add(id);
        return false;
      }
      return true;
    });

    if (persistedHighlights.length === 0) {
      return;
    }

    console.log(`[Highlights] Attempting to apply ${persistedHighlights.length} persisted highlights`);
    setIsApplying(true);
    let applied = 0;
    let skippedSections = 0;

    for (const highlight of persistedHighlights) {
      const highlightId = String(highlight.id);

      // Double-check: skip if already applied (race condition protection)
      if (document.querySelector(`[data-highlight-id="${highlightId}"]`)) {
        appliedIdsRef.current.add(highlightId);
        applied++;
        continue;
      }

      // Check if there's an optimistic mark that matches this highlight
      // This happens when backend responds with numeric ID after optimistic creation
      const existingOptimisticMark = findOptimisticMark(highlight);
      if (existingOptimisticMark) {
        // Update the mark's ID from optimistic to backend ID
        existingOptimisticMark.setAttribute("data-highlight-id", highlightId);
        appliedIdsRef.current.add(highlightId);
        applied++;
        continue;
      }

      // No existing mark - need to create one (page refresh scenario)
      const sectionElement = document.getElementById(highlight.sectionId);
      if (!sectionElement) {
        // Section might not be rendered yet (lazy loading)
        console.log(`[Highlights] Section "${highlight.sectionId}" not found in DOM, will retry`);
        skippedSections++;
        continue;
      }

      // Create range from offsets
      const range = createRangeFromOffsets(
        sectionElement,
        highlight.startOffset,
        highlight.endOffset
      );

      if (range) {
        // Verify text content matches
        const rangeText = range.toString();
        if (rangeText !== highlight.text) {
          // Text mismatch - content may have changed, skip this highlight
          console.warn(
            `[Highlights] Skipping highlight ${highlightId}: text mismatch. Expected "${highlight.text}", got "${rangeText}"`
          );
          continue;
        }

        // Apply the highlight mark
        const mark = applyHighlightMark(
          range,
          highlight.color as HighlightColor,
          highlightId
        );

        if (mark) {
          appliedIdsRef.current.add(highlightId);
          applied++;
        }
      }
    }

    setAppliedCount((prev) => prev + applied);
    setIsApplying(false);

    if (applied > 0) {
      console.log(`[Highlights] Successfully applied ${applied} highlights`);
    }
    if (skippedSections > 0) {
      console.log(`[Highlights] Skipped ${skippedSections} highlights (sections not yet rendered)`);
    }
  }, [containerRef, highlights, findOptimisticMark]);

  // Cleanup deleted highlights - only remove marks for highlights no longer in Redux
  const cleanupDeletedHighlights = useCallback(() => {
    const currentIds = new Set(highlights.map((h) => String(h.id)));
    const currentTexts = new Set(highlights.map((h) => h.text));
    const markedElements = document.querySelectorAll("[data-highlight-id]");

    markedElements.forEach((el) => {
      const id = el.getAttribute("data-highlight-id");
      if (id && !currentIds.has(id)) {
        // If this is an optimistic ID and text matches a persisted highlight,
        // don't remove - the apply function will update its ID
        if (id.startsWith("hl-") && currentTexts.has(el.textContent || "")) {
          return;
        }
        // Remove from our tracking set
        appliedIdsRef.current.delete(id);
        // Remove from DOM
        removeHighlightById(id);
      }
    });
  }, [highlights]);

  // Main effect to apply highlights when they change
  useEffect(() => {
    // Skip if disabled, hiding highlights, or still loading
    if (!enabled || hideHighlights || isLoading) {
      return;
    }

    // Skip if no container
    if (!containerRef.current) {
      return;
    }

    // Skip if no highlights
    if (highlights.length === 0) {
      return;
    }

    // Use requestIdleCallback for non-blocking application
    const scheduleApply = () => {
      if ("requestIdleCallback" in window) {
        (window as Window & typeof globalThis & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(applyHighlights, { timeout: 1000 });
      } else {
        setTimeout(applyHighlights, 50);
      }
    };

    // Small delay to ensure DOM is fully rendered
    const timeoutId = setTimeout(scheduleApply, 100);

    // Additional retries to catch late-rendering content
    const retryTimeouts = [
      setTimeout(scheduleApply, 500),
      setTimeout(scheduleApply, 1000),
      setTimeout(scheduleApply, 2000),
    ];

    return () => {
      clearTimeout(timeoutId);
      retryTimeouts.forEach(clearTimeout);
    };
  }, [enabled, hideHighlights, isLoading, highlights, containerRef, applyHighlights]);

  // Watch for new section elements appearing in the DOM
  useEffect(() => {
    if (!enabled || !containerRef.current || highlights.length === 0) {
      return;
    }

    // Create a MutationObserver to watch for new section elements
    const observer = new MutationObserver((mutations) => {
      let foundNewSection = false;

      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            // Check if the added node or its descendants have section IDs
            if (node instanceof Element) {
              const hasId = node.hasAttribute("id");
              const hasDescendantsWithIds = node.querySelector("[id]");
              if (hasId || hasDescendantsWithIds) {
                foundNewSection = true;
              }
            }
          });
        }
      }

      // If new sections were added, reapply highlights
      if (foundNewSection) {
        const scheduleApply = () => {
          if ("requestIdleCallback" in window) {
            (window as Window & typeof globalThis & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(applyHighlights, { timeout: 500 });
          } else {
            setTimeout(applyHighlights, 50);
          }
        };
        scheduleApply();
      }
    });

    // Observe the container for DOM changes
    observer.observe(containerRef.current, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [enabled, highlights, containerRef, applyHighlights]);

  // Effect to cleanup deleted highlights
  useEffect(() => {
    if (!enabled) return;
    cleanupDeletedHighlights();
  }, [enabled, cleanupDeletedHighlights]);

  // Manual reapply function - clears tracking and re-applies all persisted highlights
  const reapply = useCallback(() => {
    appliedIdsRef.current.clear();
    setAppliedCount(0);
    applyHighlights();
  }, [applyHighlights]);

  return {
    isApplying,
    appliedCount,
    reapply,
  };
}
