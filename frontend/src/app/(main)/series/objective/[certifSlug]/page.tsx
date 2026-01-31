"use client";

import { useMemo, memo } from "react";
import { useGetExamsBySpecialtyQuery } from "@/api/assessmentApi";
import {
  useGetSpecialtiesQuery,
  useGetModulesBySpecialtyQuery,
} from "@/api/contentApi";
import {
  Box,
  Typography,
  Grid2 as Grid,
  Alert,
  Chip,
  alpha,
} from "@mui/material";
import {
  FolderOutlined,
  MenuBook,
  CheckCircle,
  TrendingUp,
  ArrowBack,
  AutoStories,
} from "@mui/icons-material";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  getCertificationColor,
  CERTIFICATION_COLOR_MAP,
} from "@/constants/certificationColors";
import { SpecialtyCardSkeleton } from "@/components/series/SpecialtyCard";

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
  if (CERTIFICATION_COLOR_MAP[title]) {
    return CERTIFICATION_COLOR_MAP[title];
  }
  const color = getCertificationColor(title);
  if (color !== "#6b7280") {
    return color;
  }
  const hash = title.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  const colors = [
    "#ef4444", "#f59e0b", "#22c55e", "#ec4899", "#8b5cf6", "#06b6d4",
    "#3b82f6", "#a855f7", "#14b8a6", "#dc2626", "#84cc16", "#0ea5e9",
    "#f97316", "#10b981", "#6366f1", "#eab308",
  ];
  return colors[Math.abs(hash) % colors.length];
}

// Objective card component styled like SpecialtyCard
interface ObjectiveCardProps {
  title: string;
  href: string;
  accentColor: string;
  seriesCount: number;
  completedCount?: number;
  totalQuestions?: number;
}

const ObjectiveCard = memo(function ObjectiveCard({
  title,
  href,
  accentColor,
  seriesCount,
  completedCount = 0,
  totalQuestions = 0,
}: ObjectiveCardProps) {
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
                  minHeight: "2.6em",
                }}
              >
                {title}
              </Typography>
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

// Module with exam count component
const ModuleWithExamCount = memo(function ModuleWithExamCount({
  module,
  certifSlug,
  exams,
  accentColor,
}: {
  module: { id: number; title: string };
  certifSlug: string;
  exams: { moduleId?: number | null; questionCount: number }[];
  accentColor: string;
}) {
  const moduleExams = useMemo(
    () => exams.filter((e) => e.moduleId === module.id),
    [exams, module.id]
  );
  const totalQuestions = useMemo(
    () => moduleExams.reduce((sum, e) => sum + (e.questionCount || 0), 0),
    [moduleExams]
  );

  return (
    <ObjectiveCard
      title={module.title}
      href={`/series/objective/${certifSlug}/${toSlug(module.title)}`}
      accentColor={accentColor}
      seriesCount={moduleExams.length}
      completedCount={0}
      totalQuestions={totalQuestions}
    />
  );
});

// Page header component
const PageHeader = memo(function PageHeader({
  specialtyTitle,
  accentColor,
  objectiveCount,
}: {
  specialtyTitle: string;
  accentColor: string;
  objectiveCount: number;
}) {
  return (
    <Box sx={{ mb: 5 }}>
      {/* Back link */}
      <Box
        component={Link}
        href="/series/objective"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          mb: 2,
          color: "text.secondary",
          textDecoration: "none",
          fontSize: "0.875rem",
          fontWeight: 500,
          transition: "color 0.2s ease",
          "&:hover": {
            color: accentColor,
          },
        }}
      >
        <ArrowBack sx={{ fontSize: 18 }} />
        Objective Series
      </Box>

      {/* Title with icon */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2.5,
            bgcolor: accentColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 4px 12px -2px ${alpha(accentColor, 0.4)}`,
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
              color: accentColor,
            }}
          >
            {specialtyTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Master each objective with targeted practice
          </Typography>
        </Box>
      </Box>

      {/* Stats banner */}
      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 2.5,
          bgcolor: alpha(accentColor, 0.05),
          border: "1px solid",
          borderColor: alpha(accentColor, 0.15),
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Chip
          label={`${objectiveCount} objectif${objectiveCount > 1 ? "s" : ""}`}
          size="small"
          sx={{
            bgcolor: alpha(accentColor, 0.1),
            color: accentColor,
            fontWeight: 700,
            fontSize: "0.8rem",
          }}
        />
        <Typography variant="body2" color="text.primary" fontWeight={500}>
          Complete all objectives to master this specialty
        </Typography>
      </Box>
    </Box>
  );
});

// Loading skeleton
const LoadingGrid = memo(function LoadingGrid() {
  return (
    <Box>
      {/* Header skeleton */}
      <Box sx={{ mb: 5 }}>
        <Box
          sx={{
            width: 120,
            height: 20,
            borderRadius: 1,
            bgcolor: "action.hover",
            mb: 2,
          }}
        />
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2.5,
              bgcolor: "action.hover",
              animation: "pulse 1.5s ease-in-out infinite",
              "@keyframes pulse": {
                "0%, 100%": { opacity: 1 },
                "50%": { opacity: 0.5 },
              },
            }}
          />
          <Box>
            <Box
              sx={{
                width: 200,
                height: 32,
                borderRadius: 1,
                bgcolor: "action.hover",
                mb: 1,
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
            <Box
              sx={{
                width: 150,
                height: 16,
                borderRadius: 1,
                bgcolor: "action.hover",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Cards skeleton */}
      <Grid container spacing={2.5}>
        {[...Array(8)].map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <SpecialtyCardSkeleton />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
});

export default function ObjectivesBySpecialtyPage() {
  const params = useParams();
  const certifSlug = params.certifSlug as string;

  const { data: specialties, isLoading: loadingSpecialties } =
    useGetSpecialtiesQuery();

  // Find specialty by matching slug to title
  const specialty = useMemo(
    () =>
      specialties?.find(
        (s) => toSlug(s.title) === certifSlug && s.code.endsWith("_ECN")
      ),
    [specialties, certifSlug]
  );

  // Get the specialty color
  const accentColor = useMemo(
    () => (specialty ? getSpecialtyColor(specialty.title) : "#6b7280"),
    [specialty]
  );

  const { data: modules, isLoading: loadingModules } =
    useGetModulesBySpecialtyQuery(specialty?.id || 0, {
      skip: !specialty,
    });

  const { data: specialtyExams, isLoading: loadingExams } =
    useGetExamsBySpecialtyQuery(specialty?.id || 0, { skip: !specialty });

  if (loadingSpecialties) {
    return <LoadingGrid />;
  }

  if (!specialty) {
    return (
      <Box>
        <Box
          component={Link}
          href="/series/objective"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            mb: 3,
            color: "text.secondary",
            textDecoration: "none",
            fontSize: "0.875rem",
            fontWeight: 500,
            "&:hover": { color: "primary.main" },
          }}
        >
          <ArrowBack sx={{ fontSize: 18 }} />
          Back to Objectives
        </Box>
        <Alert
          severity="error"
          sx={{
            borderRadius: 2,
            "& .MuiAlert-icon": { alignItems: "center" },
          }}
        >
          Specialty not found: {certifSlug}
        </Alert>
      </Box>
    );
  }

  if (loadingModules || loadingExams) {
    return <LoadingGrid />;
  }

  return (
    <Box>
      <PageHeader
        specialtyTitle={specialty.title}
        accentColor={accentColor}
        objectiveCount={modules?.length || 0}
      />

      {/* Objectives Grid */}
      <Grid container spacing={2.5}>
        {modules?.map((module) => (
          <Grid key={module.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <ModuleWithExamCount
              module={module}
              certifSlug={certifSlug}
              exams={specialtyExams || []}
              accentColor={accentColor}
            />
          </Grid>
        ))}
      </Grid>

      {/* Empty state */}
      {(!modules || modules.length === 0) && (
        <Box
          sx={{
            textAlign: "center",
            py: 8,
            px: 4,
            borderRadius: 3,
            bgcolor: alpha(accentColor, 0.05),
            border: "1px dashed",
            borderColor: alpha(accentColor, 0.2),
          }}
        >
          <AutoStories
            sx={{ fontSize: 48, color: alpha(accentColor, 0.4), mb: 2 }}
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
