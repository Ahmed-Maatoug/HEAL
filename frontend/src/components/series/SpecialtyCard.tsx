"use client";

import { memo } from "react";
import { Box, Typography, alpha, Chip } from "@mui/material";
import {
  FolderOutlined,
  MenuBook,
  CheckCircle,
  TrendingUp,
} from "@mui/icons-material";
import Link from "next/link";

interface SpecialtyCardProps {
  title: string;
  href: string;
  accentColor: string;
  seriesCount: number;
  completedCount?: number;
  totalQuestions?: number;
  subtitle?: string;
}

/**
 * Professional specialty card for Certification and Objective series.
 * Features:
 * - Colored left accent bar for specialty identification
 * - Progress indicator with circular completion status
 * - Clean, modern design with hover effects
 * - Responsive layout
 */
export const SpecialtyCard = memo(function SpecialtyCard({
  title,
  href,
  accentColor,
  seriesCount,
  completedCount = 0,
  totalQuestions = 0,
  subtitle,
}: SpecialtyCardProps) {
  const progressPercent =
    totalQuestions > 0 ? Math.round((completedCount / totalQuestions) * 100) : 0;
  const isComplete = progressPercent === 100;

  return (
    <Box
      component={Link}
      href={href}
      sx={{
        display: "block",
        textDecoration: "none",
        height: "100%",
      }}
    >
      <Box
        sx={{
          position: "relative",
          height: "100%",
          bgcolor: "background.paper",
          borderRadius: 3,
          overflow: "hidden",
          border: "1px solid",
          borderColor: alpha(accentColor, 0.2),
          transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: `0 12px 24px -8px ${alpha(accentColor, 0.25)}`,
            borderColor: alpha(accentColor, 0.4),
            "& .accent-bar": {
              width: 6,
            },
            "& .card-icon": {
              transform: "scale(1.1)",
              color: accentColor,
            },
          },
        }}
      >
        {/* Colored accent bar */}
        <Box
          className="accent-bar"
          sx={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            bgcolor: accentColor,
            transition: "width 0.25s ease",
          }}
        />

        {/* Top gradient glow */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 60,
            background: `linear-gradient(180deg, ${alpha(accentColor, 0.06)} 0%, transparent 100%)`,
            pointerEvents: "none",
          }}
        />

        {/* Content */}
        <Box sx={{ p: 2.5, pl: 3 }}>
          {/* Header with icon and title */}
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, mb: 2 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: alpha(accentColor, 0.1),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <FolderOutlined
                className="card-icon"
                sx={{
                  fontSize: 24,
                  color: alpha(accentColor, 0.8),
                  transition: "all 0.25s ease",
                }}
              />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                color="text.primary"
                sx={{
                  lineHeight: 1.3,
                  mb: 0.5,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {title}
              </Typography>
              {subtitle && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ lineHeight: 1.4 }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Stats row */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              mb: 2,
            }}
          >
            {/* Series count chip */}
            <Chip
              icon={<MenuBook sx={{ fontSize: 16 }} />}
              label={`${seriesCount} série${seriesCount > 1 ? "s" : ""}`}
              size="small"
              sx={{
                bgcolor: alpha(accentColor, 0.08),
                color: "text.primary",
                fontWeight: 600,
                fontSize: "0.75rem",
                height: 28,
                "& .MuiChip-icon": {
                  color: accentColor,
                },
              }}
            />

            {/* Total questions */}
            {totalQuestions > 0 && (
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={500}
              >
                {totalQuestions.toLocaleString()} QCMs
              </Typography>
            )}
          </Box>

          {/* Progress section */}
          <Box sx={{ mt: "auto" }}>
            {/* Progress bar container */}
            <Box sx={{ position: "relative", mb: 1 }}>
              {/* Background track */}
              <Box
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: alpha(accentColor, 0.1),
                  overflow: "hidden",
                }}
              >
                {/* Progress fill */}
                <Box
                  sx={{
                    height: "100%",
                    width: `${progressPercent}%`,
                    borderRadius: 3,
                    bgcolor: isComplete ? "#10b981" : accentColor,
                    transition: "width 0.5s ease",
                    position: "relative",
                    "&::after": progressPercent > 0 ? {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: `linear-gradient(90deg, transparent, ${alpha("#fff", 0.3)}, transparent)`,
                      animation: "shimmer 2s infinite",
                    } : {},
                  }}
                />
              </Box>
            </Box>

            {/* Progress text */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {isComplete ? (
                  <CheckCircle sx={{ fontSize: 14, color: "#10b981" }} />
                ) : (
                  <TrendingUp sx={{ fontSize: 14, color: "text.secondary" }} />
                )}
                <Typography
                  variant="caption"
                  fontWeight={600}
                  color={isComplete ? "#10b981" : "text.secondary"}
                >
                  {completedCount} / {totalQuestions || "—"}
                </Typography>
              </Box>
              <Typography
                variant="caption"
                fontWeight={700}
                sx={{
                  color: isComplete ? "#10b981" : accentColor,
                }}
              >
                {progressPercent}%
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
});

// Skeleton loader for the card
export const SpecialtyCardSkeleton = memo(function SpecialtyCardSkeleton() {
  return (
    <Box
      sx={{
        height: "100%",
        bgcolor: "background.paper",
        borderRadius: 3,
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        position: "relative",
      }}
    >
      {/* Skeleton accent bar */}
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          bgcolor: "action.hover",
        }}
      />

      <Box sx={{ p: 2.5, pl: 3 }}>
        {/* Header skeleton */}
        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
              "@keyframes pulse": {
                "0%, 100%": { opacity: 1 },
                "50%": { opacity: 0.5 },
              },
            }}
          />
          <Box sx={{ flex: 1 }}>
            <Box
              sx={{
                height: 20,
                width: "80%",
                borderRadius: 1,
                bgcolor: "action.hover",
                mb: 1,
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
            <Box
              sx={{
                height: 14,
                width: "50%",
                borderRadius: 1,
                bgcolor: "action.hover",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
          </Box>
        </Box>

        {/* Stats skeleton */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Box
            sx={{
              height: 28,
              width: 80,
              borderRadius: 2,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <Box
            sx={{
              height: 16,
              width: 50,
              borderRadius: 1,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
        </Box>

        {/* Progress skeleton */}
        <Box
          sx={{
            height: 6,
            borderRadius: 3,
            bgcolor: "action.hover",
            mb: 1,
            animation: "pulse 1.5s ease-in-out infinite",
          }}
        />
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Box
            sx={{
              height: 14,
              width: 60,
              borderRadius: 1,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <Box
            sx={{
              height: 14,
              width: 30,
              borderRadius: 1,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
        </Box>
      </Box>
    </Box>
  );
});

// Section header component for Jour 1 / Jour 2
interface DaySectionHeaderProps {
  day: 1 | 2;
  specialtyCount: number;
}

export const DaySectionHeader = memo(function DaySectionHeader({
  day,
  specialtyCount,
}: DaySectionHeaderProps) {
  const dayColors = {
    1: { primary: "#10b981", light: "#d1fae5", gradient: "linear-gradient(135deg, #10b981, #059669)" },
    2: { primary: "#8b5cf6", light: "#ede9fe", gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)" },
  };

  const colors = dayColors[day];

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        mb: 3,
      }}
    >
      {/* Day badge */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          py: 0.75,
          borderRadius: 2,
          background: colors.gradient,
          boxShadow: `0 4px 12px -2px ${alpha(colors.primary, 0.4)}`,
        }}
      >
        <Typography
          variant="h6"
          fontWeight={800}
          sx={{ color: "#fff", letterSpacing: "-0.02em" }}
        >
          Jour {day}
        </Typography>
      </Box>

      {/* Specialty count */}
      <Chip
        label={`${specialtyCount} spécialité${specialtyCount > 1 ? "s" : ""}`}
        size="small"
        sx={{
          bgcolor: alpha(colors.primary, 0.1),
          color: colors.primary,
          fontWeight: 600,
          fontSize: "0.75rem",
        }}
      />

      {/* Decorative line */}
      <Box
        sx={{
          flex: 1,
          height: 2,
          borderRadius: 1,
          background: `linear-gradient(90deg, ${alpha(colors.primary, 0.3)}, transparent)`,
        }}
      />
    </Box>
  );
});

