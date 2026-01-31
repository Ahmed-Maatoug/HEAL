import { useState, useEffect, useCallback } from 'react';
import type { AchievementType } from './celebrationConfigs';

interface CelebrationState {
  shouldShow: boolean;
  hasShown: boolean;
}

const STORAGE_KEY_PREFIX = 'celebration_shown_';

/**
 * Custom hook for managing celebration state and preventing duplicates
 *
 * Uses sessionStorage to track which celebrations have been shown in the current session.
 * This prevents duplicate celebrations when users refresh the page or navigate back.
 *
 * @param achievementId - Unique identifier for the achievement (e.g., "exam-123", "series-456")
 * @param type - Type of achievement for logging/debugging
 * @returns Object with celebration state and control functions
 */
export const useCelebration = (
  achievementId: string,
  type: AchievementType
) => {
  const storageKey = `${STORAGE_KEY_PREFIX}${achievementId}`;

  // Check if celebration was already shown this session
  const hasBeenShown = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(storageKey) === 'true';
  }, [storageKey]);

  const [state, setState] = useState<CelebrationState>({
    shouldShow: false, // Start false for SSR safety
    hasShown: false,
  });

  // On client mount, check sessionStorage to see if celebration was already shown
  // Do NOT auto-trigger - wait for explicit triggerCelebration() call
  useEffect(() => {
    const shown = hasBeenShown();
    setState({
      shouldShow: false, // Never auto-trigger on mount
      hasShown: shown,
    });
  }, [hasBeenShown]);

  /**
   * Mark celebration as shown in sessionStorage
   * Performance: Synchronous write to sessionStorage (negligible overhead)
   */
  const markAsShown = useCallback(() => {
    if (typeof window === 'undefined') return;

    sessionStorage.setItem(storageKey, 'true');
    setState((prev) => ({ ...prev, hasShown: true, shouldShow: false }));
  }, [storageKey]);

  /**
   * Trigger celebration if not already shown
   * Returns true if celebration should be displayed
   */
  const triggerCelebration = useCallback((): boolean => {
    if (hasBeenShown()) {
      return false;
    }

    setState((prev) => ({ ...prev, shouldShow: true }));
    return true;
  }, [hasBeenShown]);

  /**
   * Reset celebration state (useful for testing)
   */
  const reset = useCallback(() => {
    if (typeof window === 'undefined') return;

    sessionStorage.removeItem(storageKey);
    setState({ shouldShow: false, hasShown: false });
  }, [storageKey]);

  return {
    shouldShow: state.shouldShow,
    hasShown: state.hasShown,
    triggerCelebration,
    markAsShown,
    reset,
  };
};

/**
 * Clear all celebration state from sessionStorage
 * Useful for testing or clearing session data
 */
export const clearAllCelebrations = (): void => {
  if (typeof window === 'undefined') return;

  const keys = Object.keys(sessionStorage);
  keys.forEach((key) => {
    if (key.startsWith(STORAGE_KEY_PREFIX)) {
      sessionStorage.removeItem(key);
    }
  });
};
