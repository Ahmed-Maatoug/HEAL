"use client";

import { Box, Typography, alpha } from "@mui/material";

interface ComingSoonBadgeProps {
  /** Badge size variant */
  size?: "small" | "medium";
  /** Whether sidebar is collapsed - shows dot indicator */
  collapsed?: boolean;
}

/**
 * ComingSoonBadge - Flashy pulsing badge for upcoming features
 *
 * Shows "Soon!" text when expanded, or a pulsing red dot when collapsed.
 * Uses CSS animations for GPU-accelerated performance.
 */
export function ComingSoonBadge({
  size = "small",
  collapsed = false,
}: ComingSoonBadgeProps) {
  // Collapsed state: Show pulsing dot indicator
  if (collapsed) {
    return (
      <Box
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          width: 8,
          height: 8,
          borderRadius: "50%",
          bgcolor: "#ef4444",
          animation: "healComingSoonDot 2s ease-in-out infinite",
          boxShadow: "0 0 6px rgba(239, 68, 68, 0.7)",
          zIndex: 1,
        }}
      />
    );
  }

  // Expanded state: Full badge with text
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        ml: 0.75,
        px: size === "small" ? 0.75 : 1,
        py: 0.25,
        borderRadius: "9999px",
        bgcolor: (theme) =>
          theme.palette.mode === "dark"
            ? alpha("#ef4444", 0.2)
            : alpha("#ef4444", 0.15),
        border: "1px solid",
        borderColor: (theme) =>
          theme.palette.mode === "dark"
            ? alpha("#ef4444", 0.5)
            : alpha("#ef4444", 0.4),
        animation: "healComingSoonPulse 2s ease-in-out infinite",
        flexShrink: 0,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontSize: size === "small" ? "0.55rem" : "0.6rem",
          fontWeight: 700,
          color: "#ef4444",
          textTransform: "uppercase",
          letterSpacing: "0.03em",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        Soon!
      </Typography>
    </Box>
  );
}

export default ComingSoonBadge;
