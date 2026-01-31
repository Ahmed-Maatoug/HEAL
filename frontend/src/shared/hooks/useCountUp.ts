"use client";

import { useState, useEffect, useRef } from "react";

interface UseCountUpOptions {
  start?: number;
  end: number;
  duration?: number;
  delay?: number;
  decimals?: number;
  easing?: (t: number) => number;
}

// Easing function for smooth animation
const easeOutQuart = (t: number): number => 1 - Math.pow(1 - t, 4);

export function useCountUp({
  start = 0,
  end,
  duration = 1500,
  delay = 0,
  decimals = 0,
  easing = easeOutQuart,
}: UseCountUpOptions): number {
  const [value, setValue] = useState(start);
  const startTimeRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset when end value changes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(start);

    const timeout = setTimeout(() => {
      startTimeRef.current = null;

      const animate = (timestamp: number) => {
        if (startTimeRef.current === null) {
          startTimeRef.current = timestamp;
        }

        const elapsed = timestamp - startTimeRef.current;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easing(progress);
        const currentValue = start + (end - start) * easedProgress;

        setValue(Number(currentValue.toFixed(decimals)));

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [start, end, duration, delay, decimals, easing]);

  return value;
}

// Hook for animating progress bar values
export function useAnimatedProgress(
  targetValue: number,
  duration: number = 1200,
  delay: number = 0
): number {
  return useCountUp({
    start: 0,
    end: targetValue,
    duration,
    delay,
    decimals: 0,
  });
}

// Hook for animating progress bar values only when element becomes visible
export function useAnimatedProgressWhenVisible(
  targetValue: number,
  duration: number = 1200
): { value: number; ref: React.RefObject<HTMLDivElement | null> } {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const [value, setValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);

  // Intersection Observer to detect visibility
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [hasAnimated]);

  // Animation effect - runs when element becomes visible
  useEffect(() => {
    if (!isVisible || hasAnimated) return;

    setHasAnimated(true);
    setValue(0);
    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);
      const currentValue = targetValue * easedProgress;

      setValue(Math.round(currentValue));

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isVisible, hasAnimated, targetValue, duration]);

  // Reset animation when targetValue changes significantly (for re-animation on data change)
  useEffect(() => {
    if (hasAnimated) {
      setValue(targetValue);
    }
  }, [targetValue, hasAnimated]);

  return { value, ref };
}

export default useCountUp;
