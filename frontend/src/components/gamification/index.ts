/**
 * Gamification Components & Utilities
 *
 * Centralized exports for achievement celebration system
 */

export { default as AchievementCelebration } from './AchievementCelebration';
export type { AchievementCelebrationProps, AchievementMetadata } from './AchievementCelebration';

export {
  useCelebration,
  clearAllCelebrations,
} from './useCelebration';

export {
  getCelebrationConfig,
  getOptimizedParticleCount,
  ACHIEVEMENT_CONFIGS,
} from './celebrationConfigs';

export type { AchievementType, CelebrationConfig } from './celebrationConfigs';

// Heal Rank Gamification Components
export { default as StatsPill } from './StatsPill';
export { default as LeaderboardModal } from './LeaderboardModal';
export { default as FestivalBurst } from './FestivalBurst';
