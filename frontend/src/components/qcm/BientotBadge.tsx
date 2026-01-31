"use client";

import { Box, Typography, Chip, Tooltip, alpha } from "@mui/material";
import { Schedule, Lock } from "@mui/icons-material";

interface BientotBadgeProps {
  variant?: "chip" | "overlay" | "corner";
  size?: "small" | "medium" | "large";
  showIcon?: boolean;
  tooltipText?: string;
}

/**
 * BientotBadge - "Coming Soon" badge component for content that isn't ready yet
 *
 * Variants:
 * - chip: Standalone chip badge
 * - overlay: Full overlay for cards
 * - corner: Corner ribbon style
 */
export function BientotBadge({
  variant = "chip",
  size = "medium",
  showIcon = true,
  tooltipText = "Contenu en cours de préparation",
}: BientotBadgeProps) {
  // Chip variant - simple badge
  if (variant === "chip") {
    return (
      <Tooltip title={tooltipText} arrow>
        <Chip
          icon={showIcon ? <Schedule sx={{ fontSize: size === "small" ? 14 : 18 }} /> : undefined}
          label="Bientôt"
          size={size === "large" ? "medium" : "small"}
          sx={{
            bgcolor: (theme) => alpha(theme.palette.warning.main, 0.15),
            color: "warning.dark",
            fontWeight: 600,
            fontSize: size === "small" ? "0.65rem" : size === "large" ? "0.85rem" : "0.75rem",
            height: size === "small" ? 22 : size === "large" ? 32 : 26,
            "& .MuiChip-icon": {
              color: "warning.main",
            },
          }}
        />
      </Tooltip>
    );
  }

  // Overlay variant - covers the entire card
  if (variant === "overlay") {
    return (
      <Tooltip title={tooltipText} arrow>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: (theme) => alpha(theme.palette.background.paper, 0.85),
            backdropFilter: "blur(2px)",
            borderRadius: "inherit",
            zIndex: 10,
            cursor: "not-allowed",
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.9),
            },
          }}
        >
          <Lock
            sx={{
              fontSize: size === "small" ? 24 : size === "large" ? 40 : 32,
              color: "warning.main",
              mb: 1,
            }}
          />
          <Typography
            variant={size === "small" ? "caption" : size === "large" ? "h6" : "body2"}
            fontWeight={700}
            color="warning.dark"
          >
            Bientôt disponible
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 0.5, display: { xs: "none", sm: "block" } }}
          >
            Contenu en préparation
          </Typography>
        </Box>
      </Tooltip>
    );
  }

  // Corner variant - ribbon style in corner
  if (variant === "corner") {
    return (
      <Tooltip title={tooltipText} arrow placement="top-start">
        <Box
          sx={{
            position: "absolute",
            top: 0,
            right: 0,
            overflow: "hidden",
            width: size === "small" ? 60 : size === "large" ? 100 : 80,
            height: size === "small" ? 60 : size === "large" ? 100 : 80,
            zIndex: 10,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: size === "small" ? 10 : size === "large" ? 18 : 14,
              right: size === "small" ? -22 : size === "large" ? -30 : -26,
              transform: "rotate(45deg)",
              bgcolor: "warning.main",
              color: "warning.contrastText",
              py: 0.25,
              px: size === "small" ? 3 : size === "large" ? 5 : 4,
              boxShadow: 2,
            }}
          >
            <Typography
              variant="caption"
              fontWeight={700}
              sx={{
                fontSize: size === "small" ? "0.6rem" : size === "large" ? "0.8rem" : "0.7rem",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Bientôt
            </Typography>
          </Box>
        </Box>
      </Tooltip>
    );
  }

  return null;
}

/**
 * Helper component - Wraps content and applies "Coming Soon" styling
 */
interface ComingSoonWrapperProps {
  isComingSoon: boolean;
  children: React.ReactNode;
  badgeVariant?: "chip" | "overlay" | "corner";
  onClick?: () => void;
  disableInteraction?: boolean;
}

export function ComingSoonWrapper({
  isComingSoon,
  children,
  badgeVariant = "overlay",
  onClick,
  disableInteraction = true,
}: ComingSoonWrapperProps) {
  if (!isComingSoon) {
    return <>{children}</>;
  }

  return (
    <Box
      onClick={disableInteraction ? undefined : onClick}
      sx={{
        position: "relative",
        // Greyscale filter for coming soon content
        filter: badgeVariant === "overlay" ? "none" : "grayscale(40%)",
        opacity: badgeVariant === "overlay" ? 1 : 0.8,
        cursor: disableInteraction ? "not-allowed" : "pointer",
        "& > a": {
          pointerEvents: disableInteraction ? "none" : "auto",
        },
      }}
    >
      {children}
      <BientotBadge variant={badgeVariant} />
    </Box>
  );
}

export default BientotBadge;
