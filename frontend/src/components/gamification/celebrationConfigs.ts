/**
 * Achievement Celebration Configurations
 *
 * Defines celebration parameters for different achievement types including
 * color palettes, emojis, particle counts, text, and animation durations.
 *
 * Performance Note: Particle counts are base values that get optimized
 * based on device viewport width (see useCelebration hook).
 */

export type AchievementType =
  | 'EXAM_PASSED'
  | 'SERIES_COMPLETED'
  | 'COURSE_COMPLETED'
  | 'PAYMENT_SUCCESS';

export interface CelebrationConfig {
  colors: string[];
  emojis: string[];
  particleCount: number;
  text: string;
  subtext: string;
  duration: number;
}

export const ACHIEVEMENT_CONFIGS: Record<AchievementType, CelebrationConfig> = {
  EXAM_PASSED: {
    colors: [
      '#10b981', // Emerald 500
      '#22c55e', // Green 500
      '#4ade80', // Green 400
      '#86efac', // Green 300
      '#34d399', // Emerald 400
      '#6ee7b7', // Emerald 300
    ],
    emojis: ['🎓', '✅', '🏆', '🌟', '💯', '⭐', '🎯'],
    particleCount: 320,
    text: '🎓 Exam Passed! 🎓',
    subtext: 'Outstanding performance!',
    duration: 4500,
  },

  SERIES_COMPLETED: {
    colors: [
      '#f59e0b', // Amber 500
      '#fbbf24', // Amber 400
      '#fcd34d', // Amber 300
      '#fb923c', // Orange 400
      '#fdba74', // Orange 300
      '#fde68a', // Amber 200
    ],
    emojis: ['🏅', '🎊', '⭐', '✨', '🌟', '💫', '🏆'],
    particleCount: 350,
    text: '🏅 Series Mastered! 🏅',
    subtext: 'Incredible achievement!',
    duration: 5000,
  },

  COURSE_COMPLETED: {
    colors: [
      '#8b5cf6', // Violet 500
      '#a78bfa', // Violet 400
      '#c4b5fd', // Violet 300
      '#7c3aed', // Violet 600
      '#ddd6fe', // Violet 200
      '#6366f1', // Indigo 500
    ],
    emojis: ['🎉', '🚀', '🏆', '💫', '✨', '🌟', '⭐'],
    particleCount: 380,
    text: '🎉 Course Complete! 🎉',
    subtext: '100% mastery achieved!',
    duration: 5000,
  },

  PAYMENT_SUCCESS: {
    colors: [
      '#14b8a6', // Teal 500
      '#2dd4bf', // Teal 400
      '#5eead4', // Teal 300
      '#0d9488', // Teal 600
      '#99f6e4', // Teal 200
      '#06b6d4', // Cyan 500
    ],
    emojis: ['💳', '✅', '🎉', '🌟', '⭐', '✨'],
    particleCount: 280,
    text: '💳 Payment Successful! 💳',
    subtext: 'Welcome to premium!',
    duration: 4000,
  },
};

/**
 * Get optimized particle count based on viewport width
 * Performance optimization for mobile devices
 *
 * @param baseCount - Base particle count from config
 * @returns Optimized particle count for current device
 */
export const getOptimizedParticleCount = (baseCount: number): number => {
  if (typeof window === 'undefined') return baseCount;

  const width = window.innerWidth;

  // Mobile devices (< 768px): 50% particles
  if (width < 768) return Math.floor(baseCount * 0.5);

  // Tablet devices (768-1023px): 70% particles
  if (width < 1024) return Math.floor(baseCount * 0.7);

  // Desktop devices (>= 1024px): 100% particles
  return baseCount;
};

/**
 * Get celebration config for achievement type
 *
 * @param type - Achievement type
 * @returns Celebration configuration
 */
export const getCelebrationConfig = (type: AchievementType): CelebrationConfig => {
  return ACHIEVEMENT_CONFIGS[type];
};
