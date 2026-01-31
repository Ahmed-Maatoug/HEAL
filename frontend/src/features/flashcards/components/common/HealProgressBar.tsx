"use client";

import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import type { LinearProgressProps } from "@mui/material/LinearProgress";
import type { SxProps, Theme } from "@mui/material/styles";

export interface HealProgressBarProps extends LinearProgressProps {
  showLabel?: boolean;
  labelPosition?: "top" | "right";
  animated?: boolean;
  size?: "small" | "medium" | "large";
}

const sizeMap = {
  small: 4,
  medium: 8,
  large: 12,
};

export default function HealProgressBar({
  value = 0,
  showLabel = false,
  labelPosition = "right",
  animated = false,
  size = "medium",
  sx,
  ...props
}: HealProgressBarProps) {
  const baseStyles: SxProps<Theme> = {
    height: sizeMap[size],
    borderRadius: sizeMap[size] / 2,
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, 0.1)"
        : "rgba(15, 157, 122, 0.1)",
    "& .MuiLinearProgress-bar": {
      borderRadius: sizeMap[size] / 2,
      background: "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 100%)",
    },
  };

  const animatedStyles: SxProps<Theme> = animated
    ? {
        "& .MuiLinearProgress-bar": {
          borderRadius: sizeMap[size] / 2,
          background:
            "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 50%, #2dd4a8 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        },
        "@keyframes shimmer": {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      }
    : {};

  if (!showLabel) {
    return (
      <LinearProgress
        variant="determinate"
        value={value}
        sx={[baseStyles, animatedStyles, ...(Array.isArray(sx) ? sx : [sx])]}
        {...props}
      />
    );
  }

  if (labelPosition === "top") {
    return (
      <Box sx={{ width: "100%" }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            mb: 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: (theme) => theme.palette.heal.textTertiary }}
          >
            Progress
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: (theme) => theme.palette.heal.primary,
              fontWeight: 600,
            }}
          >
            {Math.round(value)}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={value}
          sx={[baseStyles, animatedStyles, ...(Array.isArray(sx) ? sx : [sx])]}
          {...props}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "100%" }}>
      <Box sx={{ flex: 1 }}>
        <LinearProgress
          variant="determinate"
          value={value}
          sx={[baseStyles, animatedStyles, ...(Array.isArray(sx) ? sx : [sx])]}
          {...props}
        />
      </Box>
      <Typography
        variant="caption"
        sx={{
          color: (theme) => theme.palette.heal.primary,
          fontWeight: 600,
          minWidth: 40,
        }}
      >
        {Math.round(value)}%
      </Typography>
    </Box>
  );
}
