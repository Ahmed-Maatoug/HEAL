"use client";

import { Box, useTheme } from "@mui/material";

interface AccentBarProps {
  maxWidth?: number | string;
  height?: number;
  mt?: number;
  mb?: number;
}

export function AccentBar({
  maxWidth = 200,
  height = 3,
  mt = 1.5,
  mb = 0,
}: AccentBarProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      sx={{
        mt,
        mb,
        height,
        borderRadius: height / 2,
        background: isDark
          ? `linear-gradient(90deg, ${theme.palette.heal.primary} 0%, ${theme.palette.heal.primaryDark} 50%, transparent 100%)`
          : `linear-gradient(90deg, ${theme.palette.heal.primary} 0%, ${theme.palette.heal.primaryHover} 50%, transparent 100%)`,
        maxWidth,
        willChange: "background",
        transform: "translateZ(0)",
      }}
    />
  );
}

export default AccentBar;
