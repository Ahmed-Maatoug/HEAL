"use client";

import { Box, Typography, Divider } from "@mui/material";
import type { ReactNode } from "react";
import { useFocusMode } from "@/contexts/FocusModeContext";

interface ContentSectionProps {
  id: string;
  title: string;
  level?: 0 | 1 | 2;
  children: ReactNode;
  showDivider?: boolean;
}

export function ContentSection({
  id,
  title,
  level = 0,
  children,
  showDivider = true,
}: ContentSectionProps) {
  const { isFullFocusMode } = useFocusMode();

  const variantMap = {
    0: "h4" as const,
    1: "h5" as const,
    2: "h6" as const,
  };

  const marginTopMap = {
    0: isFullFocusMode ? 10 : 7,
    1: isFullFocusMode ? 7 : 5,
    2: isFullFocusMode ? 5 : 4,
  };

  // Font size multipliers for variants
  const fontSizeFactor = isFullFocusMode ? 1.25 : 1.1;

  return (
    <Box
      id={id}
      component="section"
      sx={{
        mt: marginTopMap[level],
        scrollMarginTop: isFullFocusMode ? "24px" : "160px",
      }}
    >
      <Typography
        variant={variantMap[level]}
        fontWeight={level === 0 ? 800 : 700}
        color={level === 0 ? "primary.main" : "text.primary"}
        gutterBottom
        sx={{
          borderLeft: level === 0 ? "6px solid" : "none",
          borderColor: "primary.main",
          pl: level === 0 ? 3 : 0,
          letterSpacing: "-0.01em",
          // Use scaling logic
          fontSize: (theme) => {
             const base = theme.typography[variantMap[level]].fontSize;
             return `calc(${base} * ${fontSizeFactor})`;
          }
        }}
      >
        {title}
      </Typography>
      {level === 0 && showDivider && (
        <Divider sx={{ mb: 4, height: 2, bgcolor: "divider" }} />
      )}
      <Box sx={{ mt: isFullFocusMode ? 4 : 2.5 }}>{children}</Box>
    </Box>
  );
}
