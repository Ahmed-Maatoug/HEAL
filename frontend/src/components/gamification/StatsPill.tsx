"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Typography,
  Tooltip,
  Skeleton,
  useTheme,
} from "@mui/material";
import { Star, EmojiEvents } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import {
  useGetUserRankAndStarsQuery,
  formatStars,
} from "@/api/gamificationApi";
import FestivalBurst from "./FestivalBurst";

interface StatsPillProps {
  onClick?: () => void;
}

export default function StatsPill({ onClick }: StatsPillProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const { data, isLoading, isError } = useGetUserRankAndStarsQuery();

  // Animation state
  const [isAnimating, setIsAnimating] = useState(false);
  const [starDelta, setStarDelta] = useState(0);
  const [showFestival, setShowFestival] = useState(false);
  const prevStarsRef = useRef<number | null>(null);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Detect star changes for animation
  useEffect(() => {
    if (data?.totalStars !== undefined && prevStarsRef.current !== null) {
      const delta = data.totalStars - prevStarsRef.current;
      if (delta > 0) {
        setStarDelta(delta);
        setIsAnimating(true);
        setShowFestival(true);

        // Clear previous timeout
        if (animationTimeoutRef.current) {
          clearTimeout(animationTimeoutRef.current);
        }

        // Reset animation after duration
        animationTimeoutRef.current = setTimeout(() => {
          setIsAnimating(false);
          setShowFestival(false);
        }, 2000);
      }
    }
    prevStarsRef.current = data?.totalStars ?? null;

    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [data?.totalStars]);

  // Listen for star award events from WebSocket
  const handleStarEvent = useCallback((event: CustomEvent) => {
    const { amount } = event.detail;
    if (amount > 0) {
      setStarDelta(amount);
      setIsAnimating(true);
      setShowFestival(true);

      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }

      animationTimeoutRef.current = setTimeout(() => {
        setIsAnimating(false);
        setShowFestival(false);
      }, 2000);
    }
  }, []);

  useEffect(() => {
    window.addEventListener(
      "star-awarded" as keyof WindowEventMap,
      handleStarEvent as EventListener
    );
    return () => {
      window.removeEventListener(
        "star-awarded" as keyof WindowEventMap,
        handleStarEvent as EventListener
      );
    };
  }, [handleStarEvent]);

  if (isLoading) {
    return (
      <Skeleton
        variant="rounded"
        width={90}
        height={32}
        sx={{ borderRadius: 3 }}
      />
    );
  }

  if (isError || !data) {
    return null;
  }

  const totalStars = data.totalStars ?? 0;
  const formattedStars = formatStars(totalStars);

  // Prioritize faculty monthly rank (top 20), then national monthly rank (top 50)
  const facultyRank = data.facultyMonthlyRank;
  const nationalRank = data.nationalMonthlyRank;
  const showFacultyRank = facultyRank && facultyRank <= 20;
  const showNationalRank = !showFacultyRank && nationalRank && nationalRank <= 50;

  return (
    <>
      {/* Festival Animation Overlay */}
      <FestivalBurst isActive={showFestival} />

      <Tooltip title="View Leaderboard" arrow>
        <Box
          component={motion.div}
          onClick={onClick}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            px: 1.5,
            py: 0.5,
            borderRadius: 3,
            cursor: "pointer",
            bgcolor: isDark
              ? "rgba(45, 212, 168, 0.08)"
              : "rgba(15, 157, 122, 0.06)",
            border: "1px solid",
            borderColor: isDark
              ? "rgba(45, 212, 168, 0.15)"
              : "rgba(15, 157, 122, 0.12)",
            transition: "all 0.2s ease",
            position: "relative",
            overflow: "visible",
            "&:hover": {
              bgcolor: isDark
                ? "rgba(45, 212, 168, 0.12)"
                : "rgba(15, 157, 122, 0.1)",
              borderColor: isDark
                ? "rgba(45, 212, 168, 0.25)"
                : "rgba(15, 157, 122, 0.2)",
            },
            "@media print": {
              display: "none",
            },
          }}
        >
          {/* Star icon with micro-animation */}
          <Box
            component={motion.div}
            animate={
              isAnimating
                ? {
                    scale: [1, 1.4, 1],
                    rotate: [0, 15, -15, 0],
                  }
                : {}
            }
            transition={{ duration: 0.5 }}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Star
              sx={{
                fontSize: 18,
                color: isDark ? "#fbbf24" : "#f59e0b",
                filter: isAnimating
                  ? "drop-shadow(0 0 8px #fbbf24)"
                  : "drop-shadow(0 0 2px rgba(251, 191, 36, 0.3))",
                transition: "filter 0.3s ease",
              }}
            />
          </Box>

          {/* Star count */}
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              color: "text.primary",
              minWidth: 28,
              fontSize: "0.85rem",
              lineHeight: 1,
            }}
          >
            {formattedStars}
          </Typography>

          {/* Faculty rank badge (if in top 20) */}
          {showFacultyRank && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.25,
                px: 0.75,
                py: 0.25,
                borderRadius: 1.5,
                bgcolor: isDark
                  ? "rgba(59, 130, 246, 0.15)"
                  : "rgba(59, 130, 246, 0.1)",
              }}
            >
              <EmojiEvents
                sx={{
                  fontSize: 12,
                  color: "#3b82f6",
                }}
              />
              <Typography
                variant="caption"
                fontWeight={700}
                sx={{
                  color: "#3b82f6",
                  fontSize: "0.7rem",
                  lineHeight: 1,
                }}
              >
                #{facultyRank}
              </Typography>
            </Box>
          )}

          {/* National rank badge (if in top 50 and not in faculty top 20) */}
          {showNationalRank && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.25,
                px: 0.75,
                py: 0.25,
                borderRadius: 1.5,
                bgcolor: isDark
                  ? "rgba(239, 68, 68, 0.15)"
                  : "rgba(239, 68, 68, 0.1)",
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  lineHeight: 1,
                }}
              >
                🌍
              </Typography>
              <Typography
                variant="caption"
                fontWeight={700}
                sx={{
                  color: "#ef4444",
                  fontSize: "0.7rem",
                  lineHeight: 1,
                }}
              >
                #{nationalRank}
              </Typography>
            </Box>
          )}

          {/* Floating +stars animation */}
          <AnimatePresence>
            {isAnimating && starDelta > 0 && (
              <Box
                component={motion.div}
                initial={{ opacity: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 1, y: -25, scale: 1 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                sx={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  pointerEvents: "none",
                  zIndex: 10,
                }}
              >
                <Typography
                  variant="caption"
                  fontWeight={700}
                  sx={{
                    color: "#10b981",
                    textShadow: "0 2px 4px rgba(16, 185, 129, 0.4)",
                    fontSize: "0.75rem",
                  }}
                >
                  +{starDelta}
                </Typography>
              </Box>
            )}
          </AnimatePresence>
        </Box>
      </Tooltip>
    </>
  );
}
