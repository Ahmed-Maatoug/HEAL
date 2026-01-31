"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  useTheme,
  Portal,
} from "@mui/material";
import { useScrollLock } from "@/shared/hooks";
import {
  Close,
  ArrowBack,
  ArrowForward,
  CheckCircle,
  AutoAwesome,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import CelebrationExplosion from "./CelebrationExplosion";
import { getAccessToken } from "@/lib/apollo/client";

// Check if onboarding is completed for the current user (via API)
async function checkOnboardingCompleted(): Promise<boolean> {
  const token = getAccessToken();
  if (!token) return true; // No token means not logged in, don't show tour

  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: `
            query Me {
              me {
                onboardingCompletedAt
              }
            }
          `,
        }),
      }
    );

    const result = await response.json();
    // If onboardingCompletedAt is set, onboarding is completed
    return !!result.data?.me?.onboardingCompletedAt;
  } catch {
    return true; // On error, assume completed to not block the user
  }
}

// Mark onboarding as completed (via API)
async function markOnboardingCompleted(): Promise<boolean> {
  const token = getAccessToken();
  if (!token) return false;

  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: `
            mutation CompleteOnboarding($input: OnboardingInput!) {
              completeOnboarding(input: $input) {
                id
                onboardingCompletedAt
              }
            }
          `,
          variables: {
            input: {},
          },
        }),
      }
    );

    const result = await response.json();
    return !result.errors;
  } catch {
    return false;
  }
}

export interface TourStep {
  target: string; // CSS selector for the target element, or "center" for modal
  title: string;
  content: string;
  placement?: "top" | "bottom" | "left" | "right" | "center";
  spotlightPadding?: number;
  icon?: React.ComponentType<{ sx?: object }>;
  // Custom fixed tooltip position (bypasses all relative positioning)
  // Use percentage strings like "50%" or pixel values like 200
  customTooltipPosition?: {
    top?: string | number;
    left?: string | number;
    right?: string | number;
    bottom?: string | number;
  };
}

interface GuidedTourProps {
  steps: TourStep[];
  tourId: string;
  onComplete?: () => void;
  onSkip?: () => void;
  autoStart?: boolean;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

const ANIMATION_DURATION = 0.4;
const SPRING_CONFIG = { type: "spring" as const, stiffness: 300, damping: 30 };
const TOOLTIP_WIDTH = 420;
const TOOLTIP_HEIGHT_ESTIMATE = 360; // Increased from 280 for accurate boundary calculations
const TOOLTIP_WIDTH_CENTER = 560;
const VIEWPORT_PADDING = 32; // Increased from 20 for more breathing room
const TOOLTIP_OFFSET = 24; // Gap between spotlight and tooltip (increased from 16px)
const TOUR_Z_INDEX_BASE = 99990; // High z-index to appear above all MUI components

export default function GuidedTour({
  steps,
  tourId,
  onComplete,
  onSkip,
  autoStart = true,
}: GuidedTourProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(
    null
  );
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [isAnimating, setIsAnimating] = useState(false);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [showCelebration, setShowCelebration] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Lock scroll when tour is open
  useScrollLock(isOpen);

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;
  const isCenterStep =
    step?.placement === "center" || step?.target === "center";

  // Amber/orange color for spotlight border (more professional in dark mode)
  const spotlightColor = "#f59e0b";

  // Check if tour was already completed (via API, per-user)
  useEffect(() => {
    if (!autoStart) return;

    let isMounted = true;
    let checkInterval: NodeJS.Timeout | null = null;

    const startTourCheck = async () => {
      // Check if profile setup is pending first
      const profileSetupPending = localStorage.getItem("profile_setup_pending");

      if (profileSetupPending) {
        // Poll for when profile setup is complete
        checkInterval = setInterval(async () => {
          const stillPending = localStorage.getItem("profile_setup_pending");
          if (!stillPending && isMounted) {
            if (checkInterval) clearInterval(checkInterval);
            // Check API after profile setup
            const completed = await checkOnboardingCompleted();
            if (!completed && isMounted) {
              setTimeout(() => setIsOpen(true), 500);
            }
          }
        }, 500);
        return;
      }

      // No profile setup pending, check API for onboarding status
      const completed = await checkOnboardingCompleted();
      if (!completed && isMounted) {
        const timer = setTimeout(() => setIsOpen(true), 800);
        return () => clearTimeout(timer);
      }
    };

    startTourCheck();

    return () => {
      isMounted = false;
      if (checkInterval) clearInterval(checkInterval);
    };
  }, [autoStart]);

  // Track viewport dimensions for reliable centering
  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    // Initial measurement with slight delay for DOM readiness
    const timer = setTimeout(updateViewport, 50);
    window.addEventListener("resize", updateViewport);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  // Constrain position within viewport bounds WITH collision detection
  const constrainToViewport = useCallback(
    (
      position: { top: number; left: number },
      placement: string,
      targetRect?: DOMRect
    ): { top: number; left: number } => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      let { top, left } = position;

      const tooltipWidth = isCenterStep ? TOOLTIP_WIDTH_CENTER : TOOLTIP_WIDTH;

      // Horizontal constraints with collision detection
      if (placement === "top" || placement === "bottom") {
        // Tooltip is centered horizontally, check if it overflows
        const halfWidth = tooltipWidth / 2;
        // Use larger padding for better visibility and prevent truncation
        const horizontalPadding = VIEWPORT_PADDING + 20;

        if (left - halfWidth < horizontalPadding) {
          left = halfWidth + horizontalPadding;
        }
        if (left + halfWidth > viewportWidth - horizontalPadding) {
          left = viewportWidth - halfWidth - horizontalPadding;
        }
      } else if (placement === "left") {
        // Tooltip extends to the left (transform: -100%, so right edge is at 'left')
        // CRITICAL: Ensure tooltip right edge doesn't overlap with spotlight (including glow)
        // Account for: spotlightPadding (12px) + glow effect (~60px) + visual gap
        const minGap = 150; // Extra large gap to completely avoid collision with the target element

        // Calculate the maximum allowed 'left' value to prevent overlap
        // The tooltip's right edge is at 'left', so it should be less than target.left - minGap
        const maxLeftToAvoidOverlap = targetRect
          ? targetRect.left - minGap
          : viewportWidth;

        // Calculate minimum 'left' value to keep tooltip on screen
        // The tooltip's left edge is at 'left - tooltipWidth', should be >= VIEWPORT_PADDING
        const minLeftToStayOnScreen = tooltipWidth + VIEWPORT_PADDING;

        // Priority: NEVER overlap with target, even if it means going off-screen
        if (left > maxLeftToAvoidOverlap) {
          left = maxLeftToAvoidOverlap;
        }

        // Only apply on-screen constraint if it doesn't cause overlap
        if (left < minLeftToStayOnScreen && minLeftToStayOnScreen <= maxLeftToAvoidOverlap) {
          left = minLeftToStayOnScreen;
        }
      } else if (placement === "right") {
        // Tooltip extends to the right (transform: 0%, so left edge is at 'left')
        const minGap = 24;

        // Calculate minimum 'left' value to prevent overlap
        // The tooltip's left edge is at 'left', should be >= target.right + minGap
        const minLeftToAvoidOverlap = targetRect
          ? targetRect.right + minGap
          : 0;

        // Calculate maximum 'left' value to keep tooltip on screen
        const maxLeftToStayOnScreen = viewportWidth - tooltipWidth - VIEWPORT_PADDING;

        // Priority: NEVER overlap with target
        if (left < minLeftToAvoidOverlap) {
          left = minLeftToAvoidOverlap;
        }

        // Only apply on-screen constraint if it doesn't cause overlap
        if (left > maxLeftToStayOnScreen && maxLeftToStayOnScreen >= minLeftToAvoidOverlap) {
          left = maxLeftToStayOnScreen;
        }
      }

      // Vertical constraints WITH collision detection
      // Use extra large gap to clear spotlight glow effect and ensure clear separation
      const verticalGlowGap = 120;

      if (placement === "top") {
        // Tooltip extends upward (transform: -100% means bottom edge at 'top')
        // For top placement, prioritize staying above the target element
        // Only constrain if absolutely necessary to prevent off-screen positioning
        if (top - TOOLTIP_HEIGHT_ESTIMATE < VIEWPORT_PADDING) {
          const constrainedTop = TOOLTIP_HEIGHT_ESTIMATE + VIEWPORT_PADDING;

          // Check if constrained position would overlap with spotlight (including glow)
          // Use larger gap to ensure complete separation
          if (
            targetRect &&
            constrainedTop > targetRect.top - verticalGlowGap
          ) {
            // Still try to keep it above if possible by using a more aggressive top position
            const aggressiveTop = targetRect.top - TOOLTIP_HEIGHT_ESTIMATE - verticalGlowGap;

            // Only switch to bottom if aggressive top positioning would go completely off-screen
            if (aggressiveTop < VIEWPORT_PADDING) {
              // Last resort - switch to bottom placement with large gap
              top = targetRect.bottom + verticalGlowGap;
            } else {
              // Use aggressive top positioning to keep tooltip above target
              top = aggressiveTop;
            }
          } else {
            top = constrainedTop;
          }
        }
      } else if (placement === "bottom") {
        // Tooltip extends downward
        if (top + TOOLTIP_HEIGHT_ESTIMATE > viewportHeight - VIEWPORT_PADDING) {
          const constrainedTop =
            viewportHeight - TOOLTIP_HEIGHT_ESTIMATE - VIEWPORT_PADDING;

          // CRITICAL: Check if constrained position would overlap with spotlight (including glow)
          if (targetRect && constrainedTop < targetRect.bottom + verticalGlowGap) {
            // Tooltip would cover the highlighted element - switch to TOP placement with large gap
            top = targetRect.top - TOOLTIP_HEIGHT_ESTIMATE - verticalGlowGap;

            // Verify top placement won't go off-screen
            if (top < VIEWPORT_PADDING) {
              // Not enough space above or below - center it vertically on screen
              top = viewportHeight / 2 - TOOLTIP_HEIGHT_ESTIMATE / 2;
            }
          } else {
            top = constrainedTop;
          }
        }
      } else if (placement === "left" || placement === "right") {
        // Tooltip is vertically centered
        const halfHeight = TOOLTIP_HEIGHT_ESTIMATE / 2;
        if (top - halfHeight < VIEWPORT_PADDING) {
          top = halfHeight + VIEWPORT_PADDING;
        }
        if (top + halfHeight > viewportHeight - VIEWPORT_PADDING) {
          top = viewportHeight - halfHeight - VIEWPORT_PADDING;
        }
      }

      return { top, left };
    },
    [isCenterStep]
  );

  // Calculate spotlight position
  const updateTargetPosition = useCallback(() => {
    if (!isOpen || !step) return;

    if (isCenterStep) {
      // Center modal - no spotlight needed
      // Use special flag value to indicate centering (handled by CSS)
      setSpotlightRect(null);
      setTooltipPosition({ top: -1, left: -1 }); // Flag for CSS centering
      return;
    }

    const target = document.querySelector(step.target);
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const padding = step.spotlightPadding ?? 12;

    // Constrain spotlight to viewport bounds to prevent border clipping
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const borderMargin = 4; // Minimum margin from viewport edges to ensure border visibility

    const constrainedTop = Math.max(borderMargin, rect.top - padding);
    const constrainedLeft = Math.max(borderMargin, rect.left - padding);
    const constrainedBottom = Math.min(viewportHeight - borderMargin, rect.bottom + padding);
    const constrainedRight = Math.min(viewportWidth - borderMargin, rect.right + padding);

    setSpotlightRect({
      top: constrainedTop,
      left: constrainedLeft,
      width: constrainedRight - constrainedLeft,
      height: constrainedBottom - constrainedTop,
      right: constrainedRight,
      bottom: constrainedBottom,
    });

    // Calculate tooltip position with increased offset for better visibility
    const placement = step.placement || "bottom";
    let top = 0;
    let left = 0;

    // Extra gap to clear spotlight glow effect (glow is ~60px)
    const GLOW_CLEARANCE = 60;
    // Extra large gap for top placement to ensure tooltip appears well above the target
    const TOP_PLACEMENT_CLEARANCE = 100;
    // Extra large gap for left placement to avoid collision with the target
    const LEFT_PLACEMENT_CLEARANCE = 120;

    switch (placement) {
      case "top":
        // Position tooltip well above the spotlight with extra clearance to avoid collision
        top = rect.top - padding - TOOLTIP_OFFSET - TOP_PLACEMENT_CLEARANCE;
        // Center on target, but will be constrained by viewport bounds to prevent truncation
        left = rect.left + rect.width / 2;
        break;
      case "bottom":
        // Position tooltip well below the spotlight (including glow)
        top = rect.bottom + padding + TOOLTIP_OFFSET + GLOW_CLEARANCE;
        // Center on target, but will be constrained by viewport bounds to prevent truncation
        left = rect.left + rect.width / 2;
        break;
      case "left":
        top = rect.top + rect.height / 2;
        // Extra large offset for left placement to completely avoid collision
        left = rect.left - padding - TOOLTIP_OFFSET - LEFT_PLACEMENT_CLEARANCE;
        break;
      case "right":
        top = rect.top + rect.height / 2;
        // Extra offset for right placement to clear spotlight glow effect
        left = rect.right + padding + TOOLTIP_OFFSET + GLOW_CLEARANCE;
        break;
    }

    // Check if step has custom fixed position (bypasses all relative positioning)
    if (step.customTooltipPosition) {
      const custom = step.customTooltipPosition;
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      // Convert percentage strings to pixels
      const parsePosition = (val: string | number | undefined, total: number): number | null => {
        if (val === undefined) return null;
        if (typeof val === "number") return val;
        if (val.endsWith("%")) return (parseFloat(val) / 100) * total;
        return parseFloat(val);
      };

      let customTop = parsePosition(custom.top, viewportH);
      let customLeft = parsePosition(custom.left, viewportW);

      // Handle right/bottom as alternatives
      if (customLeft === null && custom.right !== undefined) {
        const rightVal = parsePosition(custom.right, viewportW);
        if (rightVal !== null) customLeft = viewportW - rightVal - TOOLTIP_WIDTH;
      }
      if (customTop === null && custom.bottom !== undefined) {
        const bottomVal = parsePosition(custom.bottom, viewportH);
        if (bottomVal !== null) customTop = viewportH - bottomVal - TOOLTIP_HEIGHT_ESTIMATE;
      }

      setTooltipPosition({
        top: customTop ?? viewportH / 2,
        left: customLeft ?? viewportW / 2,
      });
      return;
    }

    // Apply viewport constraints WITH collision detection (pass targetRect)
    const constrainedPosition = constrainToViewport(
      { top, left },
      placement,
      rect
    );
    setTooltipPosition(constrainedPosition);
  }, [isOpen, step, isCenterStep, constrainToViewport, viewport]);

  // Custom easing function for smooth, polished scroll animation
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Animated smooth scroll with custom easing for "wow" effect
  const animatedScrollTo = useCallback(
    (targetY: number, duration: number = 600): Promise<void> => {
      return new Promise((resolve) => {
        const startY = window.scrollY;
        const distance = targetY - startY;

        // Skip if distance is negligible
        if (Math.abs(distance) < 10) {
          resolve();
          return;
        }

        const startTime = performance.now();

        const animateScroll = (currentTime: number) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easedProgress = easeInOutCubic(progress);

          window.scrollTo(0, startY + distance * easedProgress);

          if (progress < 1) {
            requestAnimationFrame(animateScroll);
          } else {
            resolve();
          }
        };

        requestAnimationFrame(animateScroll);
      });
    },
    []
  );

  // Smart scroll that ensures both target and tooltip are visible with smooth easing
  const scrollToTarget = useCallback(async () => {
    if (!step || isCenterStep) return;

    const target = document.querySelector(step.target);
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const placement = step.placement || "bottom";
    const viewportHeight = window.innerHeight;

    // Calculate required space based on placement
    let requiredTopSpace = 100; // Header offset
    let requiredBottomSpace = 100;

    if (placement === "bottom") {
      requiredBottomSpace = TOOLTIP_HEIGHT_ESTIMATE + 40;
    } else if (placement === "top") {
      requiredTopSpace = TOOLTIP_HEIGHT_ESTIMATE + 40;
    }

    // Check if element and tooltip would fit in viewport
    const elementTop = rect.top;
    const elementBottom = rect.bottom;
    const hasSpaceAbove = elementTop >= requiredTopSpace;
    const hasSpaceBelow =
      elementBottom <= viewportHeight - requiredBottomSpace;

    if (!hasSpaceAbove || !hasSpaceBelow) {
      // Need to scroll - calculate optimal scroll position
      const currentScroll = window.scrollY;

      let targetScrollTop: number;

      if (placement === "bottom") {
        // Put element near top with space for tooltip below
        targetScrollTop = currentScroll + elementTop - requiredTopSpace - 20;
      } else if (placement === "top") {
        // Put element near bottom with space for tooltip above
        targetScrollTop =
          currentScroll +
          elementBottom -
          viewportHeight +
          requiredBottomSpace +
          20;
      } else {
        // For left/right, center vertically
        targetScrollTop =
          currentScroll +
          (elementTop + elementBottom) / 2 -
          viewportHeight / 2;
      }

      // Use custom animated scroll with easing for polished effect
      // Longer duration for larger scrolls creates a more dramatic "wow" effect
      const scrollDistance = Math.abs(targetScrollTop - currentScroll);
      const scrollDuration = Math.min(800, Math.max(400, scrollDistance * 0.8));

      await animatedScrollTo(Math.max(0, targetScrollTop), scrollDuration);

      // Update position after scroll completes
      requestAnimationFrame(updateTargetPosition);
    }
  }, [step, isCenterStep, updateTargetPosition, animatedScrollTo]);

  // Update position on step change
  useEffect(() => {
    if (!isOpen) return;

    setIsAnimating(true);
    scrollToTarget();

    const frameId = requestAnimationFrame(() => {
      updateTargetPosition();
      setTimeout(() => setIsAnimating(false), ANIMATION_DURATION * 1000);
    });

    return () => cancelAnimationFrame(frameId);
  }, [isOpen, currentStep, updateTargetPosition, scrollToTarget]);

  // Handle resize and scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleUpdate = () => {
      requestAnimationFrame(updateTargetPosition);
    };

    window.addEventListener("resize", handleUpdate);
    window.addEventListener("scroll", handleUpdate, true);

    // ResizeObserver for target element changes
    let observer: ResizeObserver | null = null;
    if (step && !isCenterStep) {
      const target = document.querySelector(step.target);
      if (target) {
        observer = new ResizeObserver(handleUpdate);
        observer.observe(target);
      }
    }

    return () => {
      window.removeEventListener("resize", handleUpdate);
      window.removeEventListener("scroll", handleUpdate, true);
      observer?.disconnect();
    };
  }, [isOpen, step, isCenterStep, updateTargetPosition]);

  // Measure actual tooltip height and re-position if significantly different from estimate
  useEffect(() => {
    if (!tooltipRef.current || !isOpen) return;

    const actualHeight = tooltipRef.current.offsetHeight;
    // Re-constrain if actual height differs significantly from estimate
    if (Math.abs(actualHeight - TOOLTIP_HEIGHT_ESTIMATE) > 50) {
      requestAnimationFrame(updateTargetPosition);
    }
  }, [currentStep, isOpen, updateTargetPosition]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      } else if (e.key === "Enter" || e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft" && currentStep > 0) {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentStep]);

  const handleNext = () => {
    if (isAnimating) return;
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (isAnimating) return;
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    // Mark onboarding as complete in the database (per-user)
    await markOnboardingCompleted();
    // Trigger celebration explosion before closing!
    setShowCelebration(true);
    setIsOpen(false);
    setCurrentStep(0);
  };

  // Handle celebration completion
  const handleCelebrationComplete = () => {
    setShowCelebration(false);
    onComplete?.();
  };

  const handleSkip = async () => {
    // Mark onboarding as complete in the database (per-user) - skip also counts as complete
    await markOnboardingCompleted();
    setIsOpen(false);
    setCurrentStep(0);
    onSkip?.();
  };

  // Generate clip-path polygon for spotlight cutout
  const getClipPath = () => {
    if (!spotlightRect) return "none";

    const { top, left, right, bottom } = spotlightRect;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const r = 12; // border radius

    return `polygon(
      0 0, ${w}px 0, ${w}px ${h}px, 0 ${h}px, 0 0,
      ${left + r}px ${top}px,
      ${left}px ${top + r}px,
      ${left}px ${bottom - r}px,
      ${left + r}px ${bottom}px,
      ${right - r}px ${bottom}px,
      ${right}px ${bottom - r}px,
      ${right}px ${top + r}px,
      ${right - r}px ${top}px,
      ${left + r}px ${top}px
    )`;
  };

  // Get tooltip transform based on placement
  const getTooltipTransform = () => {
    if (isCenterStep) return "translate(-50%, -50%)";

    switch (step?.placement) {
      case "top":
        return "translate(-50%, -100%)";
      case "bottom":
        return "translate(-50%, 0)";
      case "left":
        return "translate(-100%, -50%)";
      case "right":
        return "translate(0, -50%)";
      default:
        return "translate(-50%, 0)";
    }
  };

  // Show celebration even when tour is closed
  if (!isOpen && !showCelebration) return null;

  // If only showing celebration (tour closed), render just the celebration
  if (!isOpen && showCelebration) {
    return (
      <CelebrationExplosion
        isActive={showCelebration}
        onComplete={handleCelebrationComplete}
      />
    );
  }

  if (!step) return null;

  const StepIcon = step.icon || AutoAwesome;
  const primaryColor = theme.palette.primary.main;

  return (
    <Portal>
      {/* Animated dark overlay with spotlight cutout */}
      <AnimatePresence>
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: TOUR_Z_INDEX_BASE,
            pointerEvents: "auto",
          }}
          onClick={handleSkip}
        >
          {/* Dark overlay with animated clip-path cutout */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              clipPath: isCenterStep ? "none" : getClipPath(),
            }}
            transition={{
              opacity: { duration: 0.3 },
              clipPath: {
                duration: ANIMATION_DURATION,
                ease: [0.4, 0, 0.2, 1],
              },
            }}
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.82)",
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Animated spotlight border - Amber/Orange with pulsing glow effect */}
      <AnimatePresence>
        {spotlightRect && !isCenterStep && (
          <>
            {/* Outer pulsing glow ring for "wow" effect */}
            <motion.div
              key="spotlight-glow"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.02, 1],
                top: spotlightRect.top - 4,
                left: spotlightRect.left - 4,
                width: spotlightRect.width + 8,
                height: spotlightRect.height + 8,
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                top: SPRING_CONFIG,
                left: SPRING_CONFIG,
                width: SPRING_CONFIG,
                height: SPRING_CONFIG,
              }}
              style={{
                position: "fixed",
                borderRadius: 16,
                background: `linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.05))`,
                boxShadow: `0 0 60px rgba(245, 158, 11, 0.3)`,
                pointerEvents: "none",
                zIndex: TOUR_Z_INDEX_BASE + 1,
              }}
            />
            {/* Main spotlight border */}
            <motion.div
              key="spotlight-border"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{
                opacity: 1,
                scale: 1,
                top: spotlightRect.top,
                left: spotlightRect.left,
                width: spotlightRect.width,
                height: spotlightRect.height,
              }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={SPRING_CONFIG}
              style={{
                position: "fixed",
                border: `2px solid ${spotlightColor}`,
                borderRadius: 12,
                boxShadow: `
                  0 0 0 4px rgba(245, 158, 11, 0.25),
                  0 0 40px rgba(245, 158, 11, 0.4),
                  0 8px 32px rgba(0, 0, 0, 0.5),
                  inset 0 0 20px rgba(245, 158, 11, 0.08)
                `,
                pointerEvents: "none",
                zIndex: TOUR_Z_INDEX_BASE + 2,
                overflow: "visible",
              }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Glassmorphism tooltip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`tooltip-${currentStep}`}
          ref={tooltipRef}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            // For center steps, use inset positioning for true centering
            ...(isCenterStep
              ? {
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  margin: "auto",
                  width: "fit-content",
                  height: "fit-content",
                }
              : {
                  top: tooltipPosition.top,
                  left: tooltipPosition.left,
                  transform: getTooltipTransform(),
                }),
            zIndex: TOUR_Z_INDEX_BASE + 3,
            maxWidth: isCenterStep ? 560 : 420,
            minWidth: isCenterStep ? 480 : 350,
            borderRadius: isCenterStep ? 24 : 20,
            overflow: "hidden",
            background: isDark
              ? "linear-gradient(145deg, rgba(13, 61, 45, 0.95), rgba(18, 75, 55, 0.98))"
              : "linear-gradient(145deg, rgba(255, 255, 255, 0.97), rgba(245, 250, 248, 0.99))",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid",
            borderColor: isDark
              ? "rgba(45, 212, 168, 0.25)"
              : "rgba(15, 157, 122, 0.18)",
            boxShadow: isDark
              ? `
                0 32px 64px -16px rgba(0, 0, 0, 0.7),
                0 0 0 1px rgba(45, 212, 168, 0.08) inset,
                0 1px 0 rgba(255, 255, 255, 0.05) inset
              `
              : `
                0 32px 64px -16px rgba(0, 0, 0, 0.2),
                0 0 0 1px rgba(15, 157, 122, 0.08) inset
              `,
          }}
        >
          {/* Animated step progress dots */}
          <Box
            sx={{
              display: "flex",
              gap: 0.75,
              px: isCenterStep ? 4 : 3,
              pt: isCenterStep ? 3.5 : 2.5,
              pb: 1,
            }}
          >
            {steps.map((_, index) => (
              <motion.div
                key={index}
                animate={{
                  width: index === currentStep ? 28 : 8,
                  backgroundColor:
                    index <= currentStep
                      ? primaryColor
                      : isDark
                        ? "rgba(255, 255, 255, 0.2)"
                        : "rgba(0, 0, 0, 0.12)",
                }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                style={{
                  height: 8,
                  borderRadius: 4,
                }}
              />
            ))}
          </Box>

          {/* Header with icon */}
          <Box
            sx={{
              display: "flex",
              alignItems: isCenterStep ? "center" : "flex-start",
              flexDirection: isCenterStep ? "column" : "row",
              gap: isCenterStep ? 2.5 : 2,
              px: isCenterStep ? 4 : 3,
              pt: isCenterStep ? 2 : 1.5,
              pb: 0,
              textAlign: isCenterStep ? "center" : "left",
            }}
          >
            <Box
              sx={{
                width: isCenterStep ? 72 : 48,
                height: isCenterStep ? 72 : 48,
                borderRadius: isCenterStep ? 4 : 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isDark
                  ? "rgba(45, 212, 168, 0.15)"
                  : "rgba(15, 157, 122, 0.12)",
                border: "1px solid",
                borderColor: isDark
                  ? "rgba(45, 212, 168, 0.25)"
                  : "rgba(15, 157, 122, 0.2)",
                flexShrink: 0,
              }}
            >
              <StepIcon
                sx={{ color: primaryColor, fontSize: isCenterStep ? 36 : 24 }}
              />
            </Box>
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: isCenterStep ? "center" : "flex-start",
              }}
            >
              {!isCenterStep && (
                <Typography
                  variant="caption"
                  sx={{
                    color: isDark
                      ? "rgba(255, 255, 255, 0.5)"
                      : "rgba(0, 0, 0, 0.45)",
                    fontWeight: 500,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    fontSize: "0.7rem",
                  }}
                >
                  Step {currentStep + 1} of {steps.length}
                </Typography>
              )}
              <Typography
                variant={isCenterStep ? "h4" : "h6"}
                sx={{
                  fontWeight: isCenterStep ? 800 : 700,
                  color: isDark ? "#fff" : "#0f172a",
                  lineHeight: 1.2,
                  mt: isCenterStep ? 0 : 0.25,
                  letterSpacing: isCenterStep ? "-0.02em" : 0,
                }}
              >
                {step.title}
              </Typography>
            </Box>
            {!isCenterStep && (
              <IconButton
                size="small"
                onClick={handleSkip}
                sx={{
                  color: isDark
                    ? "rgba(255, 255, 255, 0.5)"
                    : "rgba(0, 0, 0, 0.4)",
                  "&:hover": {
                    color: isDark
                      ? "rgba(255, 255, 255, 0.8)"
                      : "rgba(0, 0, 0, 0.7)",
                    bgcolor: isDark
                      ? "rgba(255, 255, 255, 0.08)"
                      : "rgba(0, 0, 0, 0.06)",
                  },
                  mt: -0.5,
                  mr: -1,
                }}
              >
                <Close fontSize="small" />
              </IconButton>
            )}
          </Box>

          {/* Content */}
          <Box
            sx={{
              px: isCenterStep ? 4 : 3,
              py: isCenterStep ? 2.5 : 2,
              textAlign: isCenterStep ? "center" : "left",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: isDark
                  ? "rgba(255, 255, 255, 0.75)"
                  : "rgba(0, 0, 0, 0.65)",
                lineHeight: 1.7,
                fontSize: isCenterStep ? "1rem" : "0.9rem",
              }}
            >
              {step.content}
            </Typography>
          </Box>

          {/* Actions */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: isCenterStep ? "center" : "space-between",
              gap: isCenterStep ? 2 : 0,
              px: isCenterStep ? 4 : 3,
              py: isCenterStep ? 3 : 2,
              borderTop: "1px solid",
              borderColor: isDark
                ? "rgba(255, 255, 255, 0.08)"
                : "rgba(0, 0, 0, 0.06)",
              bgcolor: isDark ? "rgba(0, 0, 0, 0.15)" : "rgba(0, 0, 0, 0.02)",
            }}
          >
            {!isCenterStep && (
              <Button
                size="small"
                onClick={handleSkip}
                sx={{
                  color: isDark
                    ? "rgba(255, 255, 255, 0.6)"
                    : "rgba(0, 0, 0, 0.5)",
                  fontWeight: 500,
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(255, 255, 255, 0.08)"
                      : "rgba(0, 0, 0, 0.06)",
                  },
                }}
              >
                Skip Tour
              </Button>
            )}
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                flexDirection: isCenterStep ? "column" : "row",
                width: isCenterStep ? "100%" : "auto",
                maxWidth: isCenterStep ? 280 : "none",
              }}
            >
              {currentStep > 0 && (
                <Button
                  size={isCenterStep ? "large" : "small"}
                  variant="outlined"
                  onClick={handlePrev}
                  startIcon={<ArrowBack sx={{ fontSize: 18 }} />}
                  disabled={isAnimating}
                  fullWidth={isCenterStep}
                  sx={{
                    borderColor: isDark
                      ? "rgba(255, 255, 255, 0.2)"
                      : "rgba(0, 0, 0, 0.15)",
                    color: isDark
                      ? "rgba(255, 255, 255, 0.8)"
                      : "rgba(0, 0, 0, 0.7)",
                    fontWeight: 500,
                    "&:hover": {
                      borderColor: isDark
                        ? "rgba(255, 255, 255, 0.35)"
                        : "rgba(0, 0, 0, 0.25)",
                      bgcolor: isDark
                        ? "rgba(255, 255, 255, 0.05)"
                        : "rgba(0, 0, 0, 0.04)",
                    },
                  }}
                >
                  Back
                </Button>
              )}
              <Button
                size={isCenterStep ? "large" : "small"}
                variant="contained"
                onClick={handleNext}
                disabled={isAnimating}
                fullWidth={isCenterStep}
                endIcon={
                  isLastStep ? (
                    <CheckCircle sx={{ fontSize: 18 }} />
                  ) : (
                    <ArrowForward sx={{ fontSize: 18 }} />
                  )
                }
                sx={{
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${isDark ? "#1fb896" : "#0f9d7a"} 100%)`,
                  fontWeight: 600,
                  px: isCenterStep ? 4 : 2.5,
                  py: isCenterStep ? 1.5 : undefined,
                  fontSize: isCenterStep ? "1rem" : undefined,
                  boxShadow: `0 4px 14px ${primaryColor}40`,
                  "&:hover": {
                    background: `linear-gradient(135deg, ${isDark ? "#35e0b8" : "#12b58d"} 0%, ${primaryColor} 100%)`,
                    boxShadow: `0 6px 20px ${primaryColor}50`,
                  },
                  "&:disabled": {
                    opacity: 0.7,
                  },
                }}
              >
                {isFirstStep
                  ? "Let's Go!"
                  : isLastStep
                    ? "Get Started"
                    : "Next"}
              </Button>
              {isCenterStep && !isLastStep && (
                <Button
                  size="small"
                  onClick={handleSkip}
                  sx={{
                    color: isDark
                      ? "rgba(255, 255, 255, 0.5)"
                      : "rgba(0, 0, 0, 0.4)",
                    fontWeight: 500,
                    mt: 1,
                    "&:hover": {
                      bgcolor: "transparent",
                      color: isDark
                        ? "rgba(255, 255, 255, 0.7)"
                        : "rgba(0, 0, 0, 0.6)",
                    },
                  }}
                >
                  Skip Tour
                </Button>
              )}
            </Box>
          </Box>
        </motion.div>
      </AnimatePresence>
    </Portal>
  );
}

// Hook to manually control tours
export function useTour(_tourId: string) {
  // Note: resetTour is not supported when using API-based onboarding tracking
  // The onboarding status is stored per-user in the database
  const resetTour = () => {
    console.warn("resetTour is not supported with API-based onboarding tracking");
  };

  const isTourCompleted = async (): Promise<boolean> => {
    if (typeof window === "undefined") return false;
    return await checkOnboardingCompleted();
  };

  const completeTour = async (): Promise<void> => {
    await markOnboardingCompleted();
  };

  return { resetTour, isTourCompleted, completeTour };
}
