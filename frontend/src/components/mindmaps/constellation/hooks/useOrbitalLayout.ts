"use client";

import { useMemo } from "react";

export interface NodePosition {
  x: number;
  y: number;
  angle: number;
}

export interface LayoutConfig {
  centerX: number;
  centerY: number;
  radius: number;
}

/**
 * Calculate positions for nodes arranged in a circular/orbital pattern
 */
export function useOrbitalLayout(
  count: number,
  config: LayoutConfig,
  options?: {
    startAngle?: number; // Starting angle in degrees
    spread?: number; // How much of the circle to use (0-360)
    offsetX?: number;
    offsetY?: number;
  }
): NodePosition[] {
  const { centerX, centerY, radius } = config;
  const {
    startAngle = -90, // Start from top
    spread = 360,
    offsetX = 0,
    offsetY = 0,
  } = options || {};

  return useMemo(() => {
    if (count === 0) return [];

    const positions: NodePosition[] = [];
    const angleStep = spread / count;

    for (let i = 0; i < count; i++) {
      // Use deterministic variation based on index for organic feel without randomness
      const jitter = count > 4 ? ((i * 7) % 15) - 7.5 : 0;
      const angleDeg = startAngle + i * angleStep + jitter;
      const angleRad = (angleDeg * Math.PI) / 180;

      // Deterministic radius variation for depth
      const radiusVariation = count > 4 ? 1 + ((i % 5) - 2) * 0.02 : 1;
      const adjustedRadius = radius * radiusVariation;

      positions.push({
        x: centerX + Math.cos(angleRad) * adjustedRadius + offsetX,
        y: centerY + Math.sin(angleRad) * adjustedRadius + offsetY,
        angle: angleDeg,
      });
    }

    return positions;
  }, [count, centerX, centerY, radius, startAngle, spread, offsetX, offsetY]);
}

/**
 * Calculate positions for two day nodes (Day 1 and Day 2)
 */
export function useDayLayout(
  containerWidth: number,
  containerHeight: number
): { day1: NodePosition; day2: NodePosition } {
  return useMemo(() => {
    const centerX = containerWidth / 2;
    const centerY = containerHeight / 2;
    const spacing = Math.min(containerWidth, containerHeight) * 0.15;

    return {
      day1: { x: centerX - spacing, y: centerY, angle: 180 },
      day2: { x: centerX + spacing, y: centerY, angle: 0 },
    };
  }, [containerWidth, containerHeight]);
}

/**
 * Calculate positions for certifications when a day is selected
 * Positions avoid the top corners where Day nodes move to
 * Uses larger radius for more spacing between nodes
 */
export function useCertificationLayout(
  certCount: number,
  containerWidth: number,
  containerHeight: number,
  selectedDayPosition: "left" | "right"
): NodePosition[] {
  return useMemo(() => {
    if (certCount === 0) return [];

    const centerX = containerWidth / 2;
    const centerY = containerHeight / 2;
    // Use larger radius for more spacing - users can pan to navigate
    const radius = Math.min(containerWidth, containerHeight) * 0.48;

    // Offset center slightly away from the selected day's corner position
    const offsetX = selectedDayPosition === "left" ? 80 : -80;
    const offsetY = 50; // Push down to avoid Day node in top corner

    const positions: NodePosition[] = [];

    // Spread certifications avoiding the top area where Day node sits
    // This creates a horseshoe pattern avoiding the top
    const startAngle = selectedDayPosition === "left" ? -45 : -135;
    const spreadAngle = 280; // Use 280° of the circle (avoiding top area)
    const angleStep = spreadAngle / Math.max(1, certCount - 1);

    for (let i = 0; i < certCount; i++) {
      const angleDeg = certCount === 1 ? 90 : startAngle + i * angleStep;
      const angleRad = (angleDeg * Math.PI) / 180;

      positions.push({
        x: centerX + Math.cos(angleRad) * radius + offsetX,
        y: centerY + Math.sin(angleRad) * radius + offsetY,
        angle: angleDeg,
      });
    }

    return positions;
  }, [certCount, containerWidth, containerHeight, selectedDayPosition]);
}

/**
 * Calculate positions for objectives when a certification is selected
 * Uses larger radius for more spacing between nodes
 */
export function useObjectiveLayout(
  objectiveCount: number,
  containerWidth: number,
  containerHeight: number,
  certPosition: NodePosition
): NodePosition[] {
  return useMemo(() => {
    if (objectiveCount === 0) return [];

    // Use larger radius for more spacing - users can pan to navigate
    const radius = Math.min(containerWidth, containerHeight) * 0.45;
    const positions: NodePosition[] = [];

    // Spread objectives in a wide arc around the certification
    // More objectives = wider spread, minimum 40° per objective
    const spreadAngle = Math.min(320, objectiveCount * 40);
    const startAngle = certPosition.angle - spreadAngle / 2;
    const angleStep = spreadAngle / Math.max(1, objectiveCount - 1);

    for (let i = 0; i < objectiveCount; i++) {
      const angleDeg =
        objectiveCount === 1 ? certPosition.angle : startAngle + i * angleStep;
      const angleRad = (angleDeg * Math.PI) / 180;

      // Vary the radius slightly for depth
      const radiusVariation = 0.92 + (i % 3) * 0.08;

      positions.push({
        x: certPosition.x + Math.cos(angleRad) * radius * radiusVariation,
        y: certPosition.y + Math.sin(angleRad) * radius * radiusVariation,
        angle: angleDeg,
      });
    }

    return positions;
  }, [objectiveCount, containerWidth, containerHeight, certPosition]);
}

/**
 * Get animation stagger delay for child elements
 */
export function getStaggerDelay(index: number, baseDelay: number = 0.05): number {
  return index * baseDelay;
}
