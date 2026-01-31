"use client";

import { useState, useEffect } from "react";
import { Fab, useTheme, Zoom } from "@mui/material";
import { KeyboardArrowUp } from "@mui/icons-material";

/**
 * ScrollToTop Button Component
 * Displays a floating action button in the bottom-right corner that smoothly scrolls to the top of the page
 * Features:
 * - Only visible when user has scrolled down 300px
 * - Smooth easing animation with progressive slowdown
 * - Glassmorphism design matching the HEAL theme
 */
export default function ScrollToTop() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down 300px
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  // Custom easing function for smooth deceleration (ease-out cubic)
  const easeOutCubic = (t: number): number => {
    return 1 - Math.pow(1 - t, 3);
  };

  // Smooth scroll to top with progressive slowdown
  const scrollToTop = () => {
    const startPosition = window.scrollY;
    const duration = 600; // Total animation duration in ms - reduced for faster response
    const startTime = performance.now();

    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Apply easing function for smooth deceleration
      const easedProgress = easeOutCubic(progress);

      // Calculate position with easing applied
      const newPosition = startPosition * (1 - easedProgress);
      window.scrollTo(0, newPosition);

      // Continue animation if not finished
      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  };

  return (
    <Zoom in={isVisible} timeout={300}>
      <Fab
        onClick={scrollToTop}
        size="medium"
        aria-label="scroll to top"
        sx={{
          position: "fixed",
          bottom: 32,
          right: 32,
          zIndex: 1000,
          background: isDark
            ? "linear-gradient(135deg, rgba(45, 212, 168, 0.9), rgba(31, 184, 150, 0.95))"
            : "linear-gradient(135deg, rgba(15, 157, 122, 0.95), rgba(12, 125, 98, 0.97))",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid",
          borderColor: isDark
            ? "rgba(45, 212, 168, 0.3)"
            : "rgba(15, 157, 122, 0.25)",
          boxShadow: isDark
            ? "0 8px 32px rgba(45, 212, 168, 0.25), 0 4px 16px rgba(0, 0, 0, 0.3)"
            : "0 8px 32px rgba(15, 157, 122, 0.2), 0 4px 16px rgba(0, 0, 0, 0.15)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          "&:hover": {
            background: isDark
              ? "linear-gradient(135deg, rgba(53, 224, 184, 0.95), rgba(45, 212, 168, 1))"
              : "linear-gradient(135deg, rgba(18, 181, 141, 1), rgba(15, 157, 122, 1))",
            transform: "translateY(-4px) scale(1.05)",
            boxShadow: isDark
              ? "0 12px 48px rgba(45, 212, 168, 0.35), 0 6px 24px rgba(0, 0, 0, 0.4)"
              : "0 12px 48px rgba(15, 157, 122, 0.3), 0 6px 24px rgba(0, 0, 0, 0.2)",
          },
          "&:active": {
            transform: "translateY(-2px) scale(1.02)",
          },
        }}
      >
        <KeyboardArrowUp
          sx={{
            color: "#fff",
            fontSize: 28,
            filter: "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))",
          }}
        />
      </Fab>
    </Zoom>
  );
}
