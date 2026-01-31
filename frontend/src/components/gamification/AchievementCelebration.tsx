"use client";

import { memo } from 'react';
import dynamic from 'next/dynamic';
import {
  type AchievementType,
  getCelebrationConfig,
  getOptimizedParticleCount,
} from './celebrationConfigs';

// Lazy load CelebrationExplosion for better code splitting and performance
const CelebrationExplosion = dynamic(
  () => import('../onboarding/CelebrationExplosion'),
  { ssr: false }
);

export interface AchievementMetadata {
  score?: number;
  maxScore?: number;
  seriesName?: string;
  courseName?: string;
  planName?: string;
  [key: string]: any;
}

export interface AchievementCelebrationProps {
  type: AchievementType;
  metadata?: AchievementMetadata;
  onComplete?: () => void;
  isActive?: boolean;
}

/**
 * Achievement Celebration Orchestrator Component
 *
 * Wraps the CelebrationExplosion component with achievement-specific configurations.
 * Handles config selection, particle optimization, and metadata integration.
 *
 * Performance Optimizations:
 * - Lazy loaded for code splitting
 * - Memoized to prevent unnecessary re-renders
 * - Adaptive particle counts based on device
 *
 * @param type - Achievement type (EXAM_PASSED, SERIES_COMPLETED, etc.)
 * @param metadata - Optional achievement-specific data
 * @param onComplete - Callback when celebration animation completes
 * @param isActive - Whether celebration should be active (default: true)
 */
const AchievementCelebration = ({
  type,
  metadata,
  onComplete,
  isActive = true,
}: AchievementCelebrationProps) => {
  // Get config for achievement type
  const config = getCelebrationConfig(type);

  // Optimize particle count based on device viewport
  const optimizedParticleCount = getOptimizedParticleCount(config.particleCount);

  // Optionally customize text with metadata
  let customText = config.text;
  let customSubtext = config.subtext;

  if (metadata) {
    switch (type) {
      case 'EXAM_PASSED':
        if (metadata.score !== undefined) {
          customSubtext = `Score: ${Math.round(metadata.score)}%`;
        }
        break;

      case 'SERIES_COMPLETED':
        if (metadata.seriesName) {
          customSubtext = `${metadata.seriesName} completed!`;
        }
        break;

      case 'COURSE_COMPLETED':
        if (metadata.courseName) {
          customSubtext = `${metadata.courseName} mastered!`;
        }
        break;

      case 'PAYMENT_SUCCESS':
        if (metadata.planName) {
          customSubtext = `${metadata.planName} activated!`;
        }
        break;
    }
  }

  return (
    <CelebrationExplosion
      isActive={isActive}
      onComplete={onComplete}
      colors={config.colors}
      emojis={config.emojis}
      particleCount={optimizedParticleCount}
      text={customText}
      subtext={customSubtext}
      duration={config.duration}
    />
  );
};

// Memoize component to prevent unnecessary re-renders
// Performance: Only re-render when props actually change
export default memo(AchievementCelebration);
