"use client";

import { memo, useMemo } from "react";
import { useGetCertificationDaysWithSpecialtiesQuery } from "@/api/certificationSeriesApi";
import { Box, Typography, Grid2 as Grid, Alert, alpha } from "@mui/material";
import { School, AutoAwesome } from "@mui/icons-material";
import {
  getCertificationColor,
  CERTIFICATION_COLOR_MAP,
} from "@/constants/certificationColors";
import {
  SpecialtyCard,
  SpecialtyCardSkeleton,
  DaySectionHeader,
} from "@/components/series/SpecialtyCard";

// Get specialty color with fallback
function getSpecialtyColor(name: string): string {
  // Try direct lookup first
  if (CERTIFICATION_COLOR_MAP[name]) {
    return CERTIFICATION_COLOR_MAP[name];
  }
  // Try getCertificationColor function
  const color = getCertificationColor(name);
  if (color !== "#6b7280") {
    return color;
  }
  // Generate a consistent color from the name
  const hash = name.split("").reduce((acc, char) => {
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
            background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px -2px rgba(139, 92, 246, 0.4)",
          }}
        >
          <School sx={{ fontSize: 26, color: "#fff" }} />
        </Box>
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Certification Series
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Prepare for certification exams with our QCM series
          </Typography>
        </Box>
      </Box>

      {/* AI-generated disclaimer */}
      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 2.5,
          bgcolor: alpha("#0284c7", 0.05),
          border: "1px solid",
          borderColor: alpha("#0284c7", 0.15),
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <AutoAwesome sx={{ fontSize: 24, color: "#0284c7" }} />
        <Typography variant="body2" color="text.primary" fontWeight={500}>
          AI-generated questions aligned with official curriculum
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

export default function CertificationDashboardPage() {
  const {
    data: days,
    isLoading,
    error,
  } = useGetCertificationDaysWithSpecialtiesQuery();

  // Group specialties by day
  const { jour1Specialties, jour2Specialties } = useMemo(() => {
    if (!days) return { jour1Specialties: [], jour2Specialties: [] };

    const jour1 = days.find((d) => d.sequence === 1);
    const jour2 = days.find((d) => d.sequence === 2);

    return {
      jour1Specialties: jour1?.specialties || [],
      jour2Specialties: jour2?.specialties || [],
    };
  }, [days]);

  // Show skeleton grid while loading
  if (isLoading) {
    return <LoadingGrid />;
  }

  if (error || !days) {
    return (
      <Box>
        <PageHeader />
        <Alert
          severity="error"
          sx={{
            borderRadius: 2,
            "& .MuiAlert-icon": { alignItems: "center" },
          }}
        >
          Error loading certifications. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader />

      {/* Jour 1 Section */}
      {jour1Specialties.length > 0 && (
        <Box sx={{ mb: 5 }}>
          <DaySectionHeader day={1} specialtyCount={jour1Specialties.length} />
          <Grid container spacing={2.5}>
            {jour1Specialties.map((specialty) => (
              <Grid key={specialty.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <SpecialtyCard
                  title={specialty.name}
                  href={`/series/certification/${specialty.slug}`}
                  accentColor={getSpecialtyColor(specialty.name)}
                  seriesCount={3}
                  completedCount={0}
                  totalQuestions={0}
                  subtitle={specialty.description}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Jour 2 Section */}
      {jour2Specialties.length > 0 && (
        <Box sx={{ mb: 5 }}>
          <DaySectionHeader day={2} specialtyCount={jour2Specialties.length} />
          <Grid container spacing={2.5}>
            {jour2Specialties.map((specialty) => (
              <Grid key={specialty.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <SpecialtyCard
                  title={specialty.name}
                  href={`/series/certification/${specialty.slug}`}
                  accentColor={getSpecialtyColor(specialty.name)}
                  seriesCount={3}
                  completedCount={0}
                  totalQuestions={0}
                  subtitle={specialty.description}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Empty state */}
      {jour1Specialties.length === 0 && jour2Specialties.length === 0 && (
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
          <School sx={{ fontSize: 48, color: "text.disabled", mb: 2 }} />
          <Typography variant="h6" color="text.secondary" fontWeight={600}>
            No certifications available
          </Typography>
          <Typography variant="body2" color="text.disabled">
            Check back later for new content
          </Typography>
        </Box>
      )}
    </Box>
  );
}
