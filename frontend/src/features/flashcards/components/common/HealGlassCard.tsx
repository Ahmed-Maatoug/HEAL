"use client";

import { forwardRef } from "react";
import Box from "@mui/material/Box";
import type { BoxProps } from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

export interface HealGlassCardProps extends Omit<BoxProps, "ref"> {
  variant?: "default" | "interactive" | "subtle";
  glowOnHover?: boolean;
  noPadding?: boolean;
}

const HealGlassCard = forwardRef<HTMLDivElement, HealGlassCardProps>(
  (
    {
      children,
      variant = "default",
      glowOnHover = false,
      noPadding = false,
      sx,
      ...props
    },
    ref
  ) => {
    const baseStyles: SxProps<Theme> = {
      bgcolor: (theme) =>
        theme.palette.mode === "dark"
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(255, 255, 255, 0.9)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid",
      borderColor: (theme) =>
        theme.palette.mode === "dark"
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(15, 157, 122, 0.15)",
      borderRadius: 3,
      transition: "all 0.3s ease",
      p: noPadding ? 0 : 3,
    };

    const interactiveStyles: SxProps<Theme> =
      variant === "interactive"
        ? {
            cursor: "pointer",
            "&:hover": {
              borderColor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.2)"
                  : "rgba(15, 157, 122, 0.25)",
              transform: "translateY(-2px)",
              boxShadow: (theme) =>
                theme.palette.mode === "dark"
                  ? "0 0 20px rgba(45, 212, 168, 0.3)"
                  : "0 0 20px rgba(15, 157, 122, 0.2)",
            },
            "&:active": {
              transform: "translateY(0)",
            },
          }
        : {};

    const subtleStyles: SxProps<Theme> =
      variant === "subtle"
        ? {
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.05)"
                : "rgba(255, 255, 255, 0.7)",
            backdropFilter: "blur(10px)",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.05)"
                : "rgba(15, 157, 122, 0.1)",
          }
        : {};

    const glowStyles: SxProps<Theme> = glowOnHover
      ? {
          "&:hover": {
            boxShadow: (theme) =>
              theme.palette.mode === "dark"
                ? "0 0 20px rgba(45, 212, 168, 0.3)"
                : "0 0 20px rgba(15, 157, 122, 0.2)",
          },
        }
      : {};

    return (
      <Box
        ref={ref}
        sx={[
          baseStyles,
          interactiveStyles,
          subtleStyles,
          glowStyles,
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...props}
      >
        {children}
      </Box>
    );
  }
);

HealGlassCard.displayName = "HealGlassCard";

export default HealGlassCard;
