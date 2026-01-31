/**
 * HEAL Design System - Reusable Style Constants
 * These style objects can be spread into MUI sx props for consistent styling
 */

import type { SxProps, Theme } from "@mui/material/styles";

// ============================================
// Glass Morphism Styles
// ============================================

export const glassCard: SxProps<Theme> = {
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
};

export const glassCardHover: SxProps<Theme> = {
  ...glassCard,
  "&:hover": {
    borderColor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, 0.2)"
        : "rgba(15, 157, 122, 0.25)",
    boxShadow: (theme) =>
      theme.palette.mode === "dark"
        ? "0 0 20px rgba(45, 212, 168, 0.3)"
        : "0 0 20px rgba(15, 157, 122, 0.2)",
    transform: "translateY(-2px)",
  },
};

export const glassCardInteractive: SxProps<Theme> = {
  ...glassCardHover,
  cursor: "pointer",
  "&:active": {
    transform: "translateY(0)",
  },
};

export const glassSurface: SxProps<Theme> = {
  bgcolor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(255, 255, 255, 0.05)"
      : "rgba(255, 255, 255, 0.7)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
  border: "1px solid",
  borderColor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(255, 255, 255, 0.05)"
      : "rgba(15, 157, 122, 0.1)",
  borderRadius: 2,
};

// ============================================
// Button Styles
// ============================================

export const primaryButton: SxProps<Theme> = {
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
};

export const secondaryButton: SxProps<Theme> = {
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
};

export const ghostButton: SxProps<Theme> = {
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

export const iconButton: SxProps<Theme> = {
  color: (theme) => theme.palette.heal.icon,
  transition: "all 0.3s ease",
  "&:hover": {
    color: (theme) => theme.palette.heal.iconHover,
    bgcolor: (theme) => theme.palette.heal.surface,
  },
};

export const iconButtonActive: SxProps<Theme> = {
  color: (theme) => theme.palette.heal.primary,
  bgcolor: (theme) => theme.palette.heal.primarySubtle,
  "&:hover": {
    color: (theme) => theme.palette.heal.primaryHover,
    bgcolor: (theme) => theme.palette.heal.primarySubtle,
  },
};

// ============================================
// Input Styles
// ============================================

export const glassInput: SxProps<Theme> = {
  "& .MuiOutlinedInput-root": {
    bgcolor: (theme) => theme.palette.heal.surface,
    backdropFilter: "blur(10px)",
    borderRadius: 2,
    transition: "all 0.3s ease",
    "& fieldset": {
      borderColor: (theme) => theme.palette.heal.border,
      transition: "all 0.3s ease",
    },
    "&:hover fieldset": {
      borderColor: (theme) => theme.palette.heal.borderHover,
    },
    "&.Mui-focused fieldset": {
      borderColor: (theme) => theme.palette.heal.primary,
      borderWidth: 2,
    },
    "&.Mui-focused": {
      boxShadow: (theme) => theme.palette.heal.glowSm,
    },
  },
  "& .MuiInputLabel-root": {
    color: (theme) => theme.palette.heal.textMuted,
    "&.Mui-focused": {
      color: (theme) => theme.palette.heal.primary,
    },
  },
  "& .MuiInputBase-input": {
    color: (theme) => theme.palette.heal.textPrimary,
  },
};

export const searchInput: SxProps<Theme> = {
  ...glassInput,
  "& .MuiOutlinedInput-root": {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, 0.05)"
        : "rgba(255, 255, 255, 0.9)",
    borderRadius: 3,
  },
};

// ============================================
// Chip/Badge Styles
// ============================================

export const statusChipMastered: SxProps<Theme> = {
  bgcolor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(34, 197, 94, 0.2)"
      : "rgba(34, 197, 94, 0.15)",
  color: "#22c55e",
  fontWeight: 600,
  borderRadius: 2,
  border: "1px solid rgba(34, 197, 94, 0.3)",
};

export const statusChipUnmastered: SxProps<Theme> = {
  bgcolor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(239, 68, 68, 0.2)"
      : "rgba(239, 68, 68, 0.15)",
  color: "#ef4444",
  fontWeight: 600,
  borderRadius: 2,
  border: "1px solid rgba(239, 68, 68, 0.3)",
};

export const statusChipDue: SxProps<Theme> = {
  bgcolor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(245, 158, 11, 0.2)"
      : "rgba(245, 158, 11, 0.15)",
  color: "#f59e0b",
  fontWeight: 600,
  borderRadius: 2,
  border: "1px solid rgba(245, 158, 11, 0.3)",
};

export const statusChipNew: SxProps<Theme> = {
  bgcolor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(59, 130, 246, 0.2)"
      : "rgba(59, 130, 246, 0.15)",
  color: "#3b82f6",
  fontWeight: 600,
  borderRadius: 2,
  border: "1px solid rgba(59, 130, 246, 0.3)",
};

export const countBadge: SxProps<Theme> = {
  bgcolor: (theme) => theme.palette.heal.primary,
  color: "#0a2a1f",
  fontWeight: 700,
  minWidth: 24,
  height: 24,
  borderRadius: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "0.75rem",
};

// ============================================
// Progress Bar Styles
// ============================================

export const progressBar: SxProps<Theme> = {
  height: 8,
  borderRadius: 4,
  bgcolor: (theme) =>
    theme.palette.mode === "dark"
      ? "rgba(255, 255, 255, 0.1)"
      : "rgba(15, 157, 122, 0.1)",
  "& .MuiLinearProgress-bar": {
    borderRadius: 4,
    background: "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 100%)",
  },
};

export const progressBarAnimated: SxProps<Theme> = {
  ...progressBar,
  "& .MuiLinearProgress-bar": {
    borderRadius: 4,
    background: "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 50%, #2dd4a8 100%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 2s infinite linear",
  },
  "@keyframes shimmer": {
    "0%": { backgroundPosition: "200% 0" },
    "100%": { backgroundPosition: "-200% 0" },
  },
};

// ============================================
// Card Styles
// ============================================

export const deckCard: SxProps<Theme> = {
  ...glassCardInteractive,
  p: 3,
  height: "100%",
  display: "flex",
  flexDirection: "column",
  gap: 2,
};

export const statsCard: SxProps<Theme> = {
  ...glassCard,
  p: 2.5,
  display: "flex",
  alignItems: "center",
  gap: 2,
};

export const flipCard: SxProps<Theme> = {
  perspective: "1000px",
  width: "100%",
  height: 400,
  cursor: "pointer",
};

export const flipCardInner: SxProps<Theme> = {
  position: "relative",
  width: "100%",
  height: "100%",
  transition: "transform 0.6s",
  transformStyle: "preserve-3d",
};

export const flipCardFace: SxProps<Theme> = {
  ...glassCard,
  position: "absolute",
  width: "100%",
  height: "100%",
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  p: 4,
};

// ============================================
// Dialog Styles
// ============================================

export const glassDialog: SxProps<Theme> = {
  "& .MuiDialog-paper": {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(13, 61, 45, 0.95)"
        : "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid",
    borderColor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, 0.1)"
        : "rgba(15, 157, 122, 0.15)",
    borderRadius: 3,
  },
  "& .MuiBackdrop-root": {
    bgcolor: "rgba(0, 0, 0, 0.6)",
    backdropFilter: "blur(4px)",
  },
};

// ============================================
// Tab Styles
// ============================================

export const healTabs: SxProps<Theme> = {
  minHeight: 48,
  "& .MuiTabs-indicator": {
    height: 3,
    borderRadius: "3px 3px 0 0",
    background: "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 100%)",
  },
  "& .MuiTab-root": {
    textTransform: "none",
    fontWeight: 600,
    fontSize: "0.95rem",
    minHeight: 48,
    color: (theme) => theme.palette.heal.textMuted,
    transition: "all 0.3s ease",
    "&:hover": {
      color: (theme) => theme.palette.heal.textSecondary,
      bgcolor: (theme) => theme.palette.heal.surfaceSubtle,
    },
    "&.Mui-selected": {
      color: (theme) => theme.palette.heal.primary,
    },
  },
};

// ============================================
// Layout Styles
// ============================================

export const pageContainer: SxProps<Theme> = {
  minHeight: "100vh",
  background: (theme) => theme.palette.heal.bgGradient,
  p: { xs: 2, sm: 3, md: 4 },
};

export const pageHeader: SxProps<Theme> = {
  display: "flex",
  flexDirection: { xs: "column", md: "row" },
  justifyContent: "space-between",
  alignItems: { xs: "flex-start", md: "center" },
  gap: 2,
  mb: 4,
};

export const sectionTitle: SxProps<Theme> = {
  fontSize: { xs: "1.75rem", md: "2.25rem" },
  fontWeight: 700,
  color: (theme) => theme.palette.heal.textPrimary,
  letterSpacing: "-0.02em",
};

export const sectionSubtitle: SxProps<Theme> = {
  fontSize: "1rem",
  color: (theme) => theme.palette.heal.textTertiary,
  mt: 0.5,
};

// ============================================
// Study Mode Styles
// ============================================

export const ratingButton: SxProps<Theme> = {
  flex: 1,
  py: 2,
  borderRadius: 2,
  fontWeight: 600,
  textTransform: "none",
  transition: "all 0.3s ease",
};

export const ratingButtonAgain: SxProps<Theme> = {
  ...ratingButton,
  bgcolor: "rgba(239, 68, 68, 0.15)",
  color: "#ef4444",
  border: "1px solid rgba(239, 68, 68, 0.3)",
  "&:hover": {
    bgcolor: "rgba(239, 68, 68, 0.25)",
    boxShadow: "0 0 15px rgba(239, 68, 68, 0.3)",
  },
};

export const ratingButtonHard: SxProps<Theme> = {
  ...ratingButton,
  bgcolor: "rgba(245, 158, 11, 0.15)",
  color: "#f59e0b",
  border: "1px solid rgba(245, 158, 11, 0.3)",
  "&:hover": {
    bgcolor: "rgba(245, 158, 11, 0.25)",
    boxShadow: "0 0 15px rgba(245, 158, 11, 0.3)",
  },
};

export const ratingButtonGood: SxProps<Theme> = {
  ...ratingButton,
  bgcolor: "rgba(59, 130, 246, 0.15)",
  color: "#3b82f6",
  border: "1px solid rgba(59, 130, 246, 0.3)",
  "&:hover": {
    bgcolor: "rgba(59, 130, 246, 0.25)",
    boxShadow: "0 0 15px rgba(59, 130, 246, 0.3)",
  },
};

export const ratingButtonEasy: SxProps<Theme> = {
  ...ratingButton,
  bgcolor: "rgba(34, 197, 94, 0.15)",
  color: "#22c55e",
  border: "1px solid rgba(34, 197, 94, 0.3)",
  "&:hover": {
    bgcolor: "rgba(34, 197, 94, 0.25)",
    boxShadow: "0 0 15px rgba(34, 197, 94, 0.3)",
  },
};

// ============================================
// Utility Styles
// ============================================

export const textGradient: SxProps<Theme> = {
  background: "linear-gradient(135deg, #2dd4a8 0%, #1fa88a 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

export const glowOnHover: SxProps<Theme> = {
  transition: "all 0.3s ease",
  "&:hover": {
    boxShadow: (theme) => theme.palette.heal.glowMd,
  },
};

export const fadeIn: SxProps<Theme> = {
  animation: "fadeIn 0.3s ease-out",
  "@keyframes fadeIn": {
    from: { opacity: 0, transform: "translateY(10px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
};

export const slideUp: SxProps<Theme> = {
  animation: "slideUp 0.4s ease-out",
  "@keyframes slideUp": {
    from: { opacity: 0, transform: "translateY(20px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
};
