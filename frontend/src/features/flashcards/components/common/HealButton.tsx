"use client";

import { forwardRef } from "react";
import Button from "@mui/material/Button";
import type { ButtonProps } from "@mui/material/Button";
import type { SxProps, Theme } from "@mui/material/styles";

export interface HealButtonProps extends ButtonProps {
  healVariant?: "primary" | "secondary" | "ghost" | "danger";
}

const HealButton = forwardRef<HTMLButtonElement, HealButtonProps>(
  ({ children, healVariant = "primary", sx, ...props }, ref) => {
    const primaryStyles: SxProps<Theme> = {
      background: "linear-gradient(135deg, #2dd4a8 0%, #1fa88a 100%)",
      color: "#0a2a1f",
      fontWeight: 600,
      borderRadius: 2,
      px: 3,
      py: 1.5,
      textTransform: "none",
      position: "relative",
      overflow: "hidden",
      transition: "all 0.3s ease",
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        left: "-100%",
        width: "100%",
        height: "100%",
        background:
          "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)",
        transition: "left 0.5s ease",
      },
      "&:hover": {
        background: "linear-gradient(135deg, #25b892 0%, #1a9d7a 100%)",
        boxShadow: "0 0 20px rgba(45, 212, 168, 0.4)",
        "&::before": {
          left: "100%",
        },
      },
      "&:active": {
        transform: "scale(0.98)",
      },
      "&:disabled": {
        background: "rgba(255, 255, 255, 0.1)",
        color: "rgba(255, 255, 255, 0.3)",
      },
    };

    const secondaryStyles: SxProps<Theme> = {
      bgcolor: "transparent",
      color: (theme) => theme.palette.heal.primary,
      fontWeight: 600,
      borderRadius: 2,
      px: 3,
      py: 1.5,
      textTransform: "none",
      border: "1px solid",
      borderColor: (theme) => theme.palette.heal.primary,
      transition: "all 0.3s ease",
      "&:hover": {
        bgcolor: (theme) => theme.palette.heal.primarySubtle,
        borderColor: (theme) => theme.palette.heal.primaryHover,
      },
      "&:disabled": {
        borderColor: "rgba(255, 255, 255, 0.2)",
        color: "rgba(255, 255, 255, 0.3)",
      },
    };

    const ghostStyles: SxProps<Theme> = {
      bgcolor: "transparent",
      color: (theme) => theme.palette.heal.textSecondary,
      fontWeight: 500,
      borderRadius: 2,
      px: 2,
      py: 1,
      textTransform: "none",
      transition: "all 0.3s ease",
      "&:hover": {
        bgcolor: (theme) => theme.palette.heal.surface,
        color: (theme) => theme.palette.heal.textPrimary,
      },
    };

    const dangerStyles: SxProps<Theme> = {
      bgcolor: "rgba(239, 68, 68, 0.15)",
      color: "#ef4444",
      fontWeight: 600,
      borderRadius: 2,
      px: 3,
      py: 1.5,
      textTransform: "none",
      border: "1px solid rgba(239, 68, 68, 0.3)",
      transition: "all 0.3s ease",
      "&:hover": {
        bgcolor: "rgba(239, 68, 68, 0.25)",
        boxShadow: "0 0 15px rgba(239, 68, 68, 0.3)",
      },
    };

    const variantStyles: Record<string, SxProps<Theme>> = {
      primary: primaryStyles,
      secondary: secondaryStyles,
      ghost: ghostStyles,
      danger: dangerStyles,
    };

    return (
      <Button
        ref={ref}
        sx={[variantStyles[healVariant], ...(Array.isArray(sx) ? sx : [sx])]}
        {...props}
      >
        {children}
      </Button>
    );
  }
);

HealButton.displayName = "HealButton";

export default HealButton;
