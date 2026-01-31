"use client";

import { memo, useMemo } from "react";
import { useGetSpecialtiesQuery } from "@/api/contentApi";
import { useGetQuestionCountsBySpecialtyQuery } from "@/api/assessmentApi";
import { Box, Typography, Grid2 as Grid, alpha } from "@mui/material";
import { AutoStories, EmojiEvents } from "@mui/icons-material";
import { getDayLabel } from "@/constants/certif-themes";
import {
  getCertificationColor,
  CERTIFICATION_COLOR_MAP,
} from "@/constants/certificationColors";
import {
  SpecialtyCard,
  SpecialtyCardSkeleton,
  DaySectionHeader,
} from "@/components/series/SpecialtyCard";

/**
 * PERFORMANCE FIX: Removed N+1 query problem.
 * Now we use a single aggregated SQL query that returns counts.
 */

// Helper to create URL-friendly slug
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Get specialty color with fallback
function getSpecialtyColor(title: string): string {
  // Try direct lookup first
  if (CERTIFICATION_COLOR_MAP[title]) {
    return CERTIFICATION_COLOR_MAP[title];
  }
  // Try getCertificationColor function
  const color = getCertificationColor(title);
  if (color !== "#6b7280") {
    return color;
  }
  // Generate a consistent color from the title
  const hash = title.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  const colors = [
    "#ef4444",
    "#f59e0b",
    "#22c55e",
    "#ec4899",
    "#8b5cf6",
    "#06b6d4",
    "#3b82f6",
    "#a855f7",
    "#14b8a6",
    "#dc2626",
    "#84cc16",
    "#0ea5e9",
    "#f97316",
    "#10b981",
    "#6366f1",
    "#eab308",
  ];
  return colors[Math.abs(hash) % colors.length];
}

// Page header component
const PageHeader = memo(function PageHeader() {
  return (
    <Box sx={{ mb: 5 }}>
      {/* Title with icon */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2.5,
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px -2px rgba(16, 185, 129, 0.4)",
          }}
        >
          <AutoStories sx={{ fontSize: 26, color: "#fff" }} />
        </Box>
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Objective Series
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Master each objective with targeted practice questions
          </Typography>
        </Box>
      </Box>

      {/* Stats banner */}
      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 2.5,
          bgcolor: alpha("#10b981", 0.05),
          border: "1px solid",
          borderColor: alpha("#10b981", 0.15),
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <EmojiEvents sx={{ fontSize: 24, color: "#10b981" }} />
        <Typography variant="body2" color="text.primary" fontWeight={500}>
          Practice with official objective-aligned QCMs to build your knowledge
          systematically
        </Typography>
      </Box>
    </Box>
  );
});

// Loading skeleton grid
const LoadingGrid = memo(function LoadingGrid() {
  return (
    <Box>
      <PageHeader />

      {/* Jour 1 Skeleton */}
      <Box sx={{ mb: 5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 3,
          }}
        >
          <Box
            sx={{
              width: 90,
              height: 36,
              borderRadius: 2,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
              "@keyframes pulse": {
                "0%, 100%": { opacity: 1 },
                "50%": { opacity: 0.5 },
              },
            }}
          />
          <Box
            sx={{
              flex: 1,
              height: 2,
              borderRadius: 1,
              bgcolor: "action.hover",
            }}
          />
        </Box>
        <Grid container spacing={2.5}>
          {[...Array(8)].map((_, i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <SpecialtyCardSkeleton />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Jour 2 Skeleton */}
      <Box sx={{ mb: 5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 3,
          }}
        >
          <Box
            sx={{
              width: 90,
              height: 36,
              borderRadius: 2,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <Box
            sx={{
              flex: 1,
              height: 2,
              borderRadius: 1,
              bgcolor: "action.hover",
            }}
          />
        </Box>
        <Grid container spacing={2.5}>
          {[...Array(8)].map((_, i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <SpecialtyCardSkeleton />
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
});

export default function ObjectiveSeriesPage() {
  const { data: specialties, isLoading: loadingSpecialties } =
    useGetSpecialtiesQuery();
  const { data: questionCounts, isLoading: loadingCounts } =
    useGetQuestionCountsBySpecialtyQuery();

  // Memoize computations
  const { grouped, questionCountMap } = useMemo(() => {
    if (!specialties)
      return {
        grouped: { jour1: [], jour2: [], other: [] },
        questionCountMap: new Map<number, number>(),
      };

    const ecnSpecialties = specialties;

    // Convert pre-aggregated counts array to Map
    const qcMap = new Map<number, number>();
    if (questionCounts) {
      for (const item of questionCounts) {
        qcMap.set(item.specialtyId, item.totalQuestions);
      }
    }

    // Group by Day
    const groupedResult = ecnSpecialties.reduce(
      (acc, s) => {
        const day = getDayLabel(s.description || "");
        const dayKey =
          day === "Day 1" ? "jour1" : day === "Day 2" ? "jour2" : "other";
        if (!acc[dayKey]) acc[dayKey] = [];
        acc[dayKey].push(s);
        return acc;
      },
      { jour1: [], jour2: [], other: [] } as {
        jour1: typeof ecnSpecialties;
        jour2: typeof ecnSpecialties;
        other: typeof ecnSpecialties;
      }
    );

    return { grouped: groupedResult, questionCountMap: qcMap };
  }, [specialties, questionCounts]);

  if (loadingSpecialties || loadingCounts) {
    return <LoadingGrid />;
  }

  return (
    <Box>
      <PageHeader />

      {/* Jour 1 Section */}
      {grouped.jour1 && grouped.jour1.length > 0 && (
        <Box sx={{ mb: 5 }}>
          <DaySectionHeader day={1} specialtyCount={grouped.jour1.length} />
          <Grid container spacing={2.5}>
            {grouped.jour1.map((specialty) => (
              <Grid key={specialty.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <SpecialtyCard
                  title={specialty.title}
                  href={`/series/objective/${toSlug(specialty.title)}`}
                  accentColor={getSpecialtyColor(specialty.title)}
                  seriesCount={specialty.resourceCount || 0}
                  completedCount={0}
                  totalQuestions={questionCountMap.get(specialty.id) || 0}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Jour 2 Section */}
      {grouped.jour2 && grouped.jour2.length > 0 && (
        <Box sx={{ mb: 5 }}>
          <DaySectionHeader day={2} specialtyCount={grouped.jour2.length} />
          <Grid container spacing={2.5}>
            {grouped.jour2.map((specialty) => (
              <Grid key={specialty.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <SpecialtyCard
                  title={specialty.title}
                  href={`/series/objective/${toSlug(specialty.title)}`}
                  accentColor={getSpecialtyColor(specialty.title)}
                  seriesCount={specialty.resourceCount || 0}
                  completedCount={0}
                  totalQuestions={questionCountMap.get(specialty.id) || 0}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Other Section (if any) */}
      {grouped.other && grouped.other.length > 0 && (
        <Box sx={{ mb: 5 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              mb: 3,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              color="text.secondary"
              sx={{ letterSpacing: "-0.01em" }}
            >
              Autres
            </Typography>
            <Box
              sx={{
                flex: 1,
                height: 2,
                borderRadius: 1,
                background: `linear-gradient(90deg, ${alpha("#6b7280", 0.3)}, transparent)`,
              }}
            />
          </Box>
          <Grid container spacing={2.5}>
            {grouped.other.map((specialty) => (
              <Grid key={specialty.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <SpecialtyCard
                  title={specialty.title}
                  href={`/series/objective/${toSlug(specialty.title)}`}
                  accentColor={getSpecialtyColor(specialty.title)}
                  seriesCount={specialty.resourceCount || 0}
                  completedCount={0}
                  totalQuestions={questionCountMap.get(specialty.id) || 0}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Empty state */}
      {grouped.jour1.length === 0 &&
        grouped.jour2.length === 0 &&
        grouped.other.length === 0 && (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              px: 4,
              borderRadius: 3,
              bgcolor: alpha("#6b7280", 0.05),
              border: "1px dashed",
              borderColor: "divider",
            }}
          >
            <AutoStories
              sx={{ fontSize: 48, color: "text.disabled", mb: 2 }}
            />
            <Typography variant="h6" color="text.secondary" fontWeight={600}>
              No objectives available
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Check back later for new content
            </Typography>
          </Box>
        )}
    </Box>
  );
}
