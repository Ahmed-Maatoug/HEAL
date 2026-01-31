"use client";

import { useMemo } from "react";
import { useGetCertificationSpecialtyWithSeriesQuery } from "@/api/certificationSeriesApi";
import {
  useGetBatchCertificationSeriesProgressQuery,
  createCertificationProgressMap,
  type QCMProgressData,
} from "@/api/progressApi";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { AccentBar } from "@/components/common/AccentBar";
import { useUser } from "@/contexts/UserContext";
import {
  Box,
  Typography,
  Grid2 as Grid,
  Card,
  CardContent,
  Chip,
  Alert,
  Button,
  LinearProgress,
  Tooltip,
} from "@mui/material";
import {
  Quiz,
  Timer,
  TrendingUp,
  PlayArrow,
  AutoAwesome,
  MenuBook,
  VerifiedUser,
} from "@mui/icons-material";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTheme } from "@mui/material/styles";

// Difficulty label and color mapping
function getDifficultyInfo(difficulty: string): {
  label: string;
  color: "success" | "warning" | "error";
} {
  switch (difficulty) {
    case "EASY":
      return { label: "Easy", color: "success" };
    case "MEDIUM":
      return { label: "Medium", color: "warning" };
    case "HARD":
      return { label: "Hard", color: "error" };
    default:
      return { label: "Medium", color: "warning" };
  }
}

// Official Series Card Component - Clean, Professional Design
function OfficialSeriesCard({
  id,
  name,
  slug,
  specialtySlug,
  description,
  estimatedTimeMinutes,
  questionCount,
  progress,
}: {
  id: number;
  name: string;
  slug: string;
  specialtySlug: string;
  description?: string;
  estimatedTimeMinutes: number;
  questionCount: number;
  progress?: QCMProgressData | null;
}) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        background:
          theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.02)"
            : "rgba(0, 0, 0, 0.01)",
        transition: "all 0.3s ease",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 2,
          borderColor: "text.secondary",
        },
      }}
    >
      <CardContent
        sx={{ p: 3, flex: 1, display: "flex", flexDirection: "column" }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <MenuBook sx={{ fontSize: 20, color: "text.secondary" }} />
            <Typography variant="h6" fontWeight={600} color="text.primary">
              {name}
            </Typography>
          </Box>
          <Chip
            icon={<VerifiedUser sx={{ fontSize: 16 }} />}
            label="Official"
            size="small"
            variant="outlined"
            sx={{
              fontWeight: 500,
              borderColor: "divider",
              color: "text.secondary",
            }}
          />
        </Box>

        {/* Description */}
        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2, flex: 1 }}
          >
            {description}
          </Typography>
        )}

        {/* Stats Row */}
        <Box sx={{ display: "flex", gap: 3, mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Quiz sx={{ fontSize: 18, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary">
              {questionCount} QCM
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Timer sx={{ fontSize: 18, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary">
              ~{estimatedTimeMinutes} min
            </Typography>
          </Box>
        </Box>

        {/* Progress */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Progress
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {progress?.correctAnswers ?? 0}/{questionCount}
              {progress?.bestScore !== undefined && (
                <Box component="span" sx={{ ml: 1, color: "success.main", fontWeight: 600 }}>
                  Best: {progress.bestScore.toFixed(0)}%
                </Box>
              )}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress?.completionPercentage ?? 0}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: "action.hover",
              "& .MuiLinearProgress-bar": {
                borderRadius: 3,
                bgcolor: (progress?.completionPercentage ?? 0) >= 50 ? "success.main" : "text.secondary",
              },
            }}
          />
        </Box>

        {/* Action Button */}
        <Button
          component={Link}
          href={`/series/certification/${specialtySlug}/${slug}`}
          variant="outlined"
          startIcon={<PlayArrow />}
          fullWidth
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            borderColor: "divider",
            color: "text.primary",
            "&:hover": {
              borderColor: "text.secondary",
              bgcolor: "action.hover",
            },
          }}
        >
          Start
        </Button>
      </CardContent>
    </Card>
  );
}

// AI-Generated Series Card Component - Flashy, Attractive Design
function AIGeneratedSeriesCard({
  id,
  name,
  slug,
  specialtySlug,
  description,
  estimatedTimeMinutes,
  difficulty,
  questionCount,
  progress,
}: {
  id: number;
  name: string;
  slug: string;
  specialtySlug: string;
  description?: string;
  estimatedTimeMinutes: number;
  difficulty: string;
  questionCount: number;
  progress?: QCMProgressData | null;
}) {
  const theme = useTheme();
  const difficultyInfo = getDifficultyInfo(difficulty);
  const isDark = theme.palette.mode === "dark";

  return (
    <Card
      sx={{
        border: 2,
        borderRadius: 3,
        borderColor: isDark
          ? "rgba(45, 212, 168, 0.3)"
          : "rgba(15, 157, 122, 0.3)",
        background: isDark
          ? "linear-gradient(135deg, rgba(45, 212, 168, 0.08), rgba(26, 157, 122, 0.04))"
          : "linear-gradient(135deg, rgba(15, 157, 122, 0.05), rgba(45, 212, 168, 0.08))",
        boxShadow: isDark
          ? "0 4px 20px rgba(45, 212, 168, 0.15)"
          : "0 4px 20px rgba(15, 157, 122, 0.1)",
        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: isDark
            ? "linear-gradient(135deg, transparent, rgba(45, 212, 168, 0.03))"
            : "linear-gradient(135deg, transparent, rgba(15, 157, 122, 0.03))",
          pointerEvents: "none",
        },
        "&:hover": {
          transform: "translateY(-8px) scale(1.02)",
          borderColor: isDark
            ? "rgba(45, 212, 168, 0.6)"
            : "rgba(15, 157, 122, 0.6)",
          boxShadow: isDark
            ? "0 12px 40px rgba(45, 212, 168, 0.3)"
            : "0 12px 40px rgba(15, 157, 122, 0.2)",
        },
      }}
    >
      <CardContent
        sx={{
          p: 3,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h6" fontWeight={700} color="text.primary">
              {name}
            </Typography>
            <Tooltip title="AI-generated questions" arrow>
              <AutoAwesome
                sx={{
                  fontSize: 20,
                  color: "primary.main",
                  animation: "pulse 2s ease-in-out infinite",
                  "@keyframes pulse": {
                    "0%, 100%": { opacity: 1 },
                    "50%": { opacity: 0.6 },
                  },
                }}
              />
            </Tooltip>
          </Box>
          <Chip
            label={difficultyInfo.label}
            color={difficultyInfo.color}
            size="small"
            sx={{
              fontWeight: 700,
              boxShadow: 1,
            }}
          />
        </Box>

        {/* Description */}
        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2, flex: 1 }}
          >
            {description}
          </Typography>
        )}

        {/* Stats Row */}
        <Box sx={{ display: "flex", gap: 3, mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Quiz sx={{ fontSize: 18, color: "primary.main" }} />
            <Typography variant="body2" color="text.primary" fontWeight={600}>
              {questionCount} QCM
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Timer sx={{ fontSize: 18, color: "primary.main" }} />
            <Typography variant="body2" color="text.primary" fontWeight={600}>
              ~{estimatedTimeMinutes} min
            </Typography>
          </Box>
        </Box>

        {/* Progress */}
        <Box sx={{ mb: 2 }}>
          <Box
            sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary">
              Progress
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {progress?.correctAnswers ?? 0}/{questionCount}
              {progress?.bestScore !== undefined && (
                <Box component="span" sx={{ ml: 1, color: "warning.main", fontWeight: 600 }}>
                  Best: {progress.bestScore.toFixed(0)}%
                </Box>
              )}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress?.completionPercentage ?? 0}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: "action.hover",
              "& .MuiLinearProgress-bar": {
                borderRadius: 3,
                background: isDark
                  ? "linear-gradient(90deg, #2dd4a8, #1a9d7a)"
                  : "linear-gradient(90deg, #0f9d7a, #2dd4a8)",
              },
            }}
          />
        </Box>

        {/* Action Button */}
        <Button
          component={Link}
          href={`/series/certification/${specialtySlug}/${slug}`}
          variant="contained"
          startIcon={<PlayArrow />}
          fullWidth
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 700,
            background: isDark
              ? "linear-gradient(90deg, #2dd4a8, #1a9d7a)"
              : "linear-gradient(90deg, #0f9d7a, #2dd4a8)",
            boxShadow: isDark
              ? "0 4px 12px rgba(45, 212, 168, 0.3)"
              : "0 4px 12px rgba(15, 157, 122, 0.3)",
            "&:hover": {
              background: isDark
                ? "linear-gradient(90deg, #25b892, #0d8a6b)"
                : "linear-gradient(90deg, #0d8a6b, #25b892)",
              boxShadow: isDark
                ? "0 6px 20px rgba(45, 212, 168, 0.4)"
                : "0 6px 20px rgba(15, 157, 122, 0.4)",
            },
          }}
        >
          Start
        </Button>
      </CardContent>
    </Card>
  );
}

export default function CertificationSpecialtyPage() {
  const params = useParams();
  const specialtySlug = params.specialtySlug as string;
  const theme = useTheme();
  const { isAuthenticated } = useUser();

  const {
    data: specialty,
    isLoading,
    error,
  } = useGetCertificationSpecialtyWithSeriesQuery(specialtySlug);

  // Collect all series IDs for batch progress fetch
  const allSeriesIds = useMemo(() => {
    const ids: string[] = [];
    // Official series IDs (mock IDs for now)
    ids.push("9001", "9002", "9003");
    // AI-generated series IDs
    if (specialty?.series) {
      specialty.series.forEach((s) => ids.push(String(s.id)));
    }
    return ids;
  }, [specialty?.series]);

  // Batch fetch progress for all series
  const { data: progressData } = useGetBatchCertificationSeriesProgressQuery(
    allSeriesIds,
    { skip: !isAuthenticated || allSeriesIds.length === 0 }
  );

  // Create progress lookup map
  const progressMap = useMemo(
    () => createCertificationProgressMap(progressData),
    [progressData]
  );

  // Mock official series data - temporarily using AI series slugs until backend is ready
  // This allows official series cards to redirect to existing AI-generated QCMs
  const aiSeriesSlugs = specialty?.series?.map((s) => s.slug) || [
    "serie-1-facile",
    "serie-2-moyen",
    "serie-3-difficile",
  ];

  const officialSeries = [
    {
      id: 9001,
      name: "Official Objectives - Part 1",
      slug: aiSeriesSlugs[0] || "serie-1-facile", // Redirect to Easy series
      description: "Comprehensive curriculum-aligned questions covering core concepts",
      questionCount: specialty?.series?.[0]?.questionCount || 25,
      estimatedTimeMinutes: specialty?.series?.[0]?.estimatedTimeMinutes || 35,
      type: "OFFICIAL" as const,
    },
    {
      id: 9002,
      name: "Official Objectives - Part 2",
      slug: aiSeriesSlugs[1] || "serie-2-moyen", // Redirect to Medium series
      description: "Advanced topics and clinical scenarios from official curriculum",
      questionCount: specialty?.series?.[1]?.questionCount || 30,
      estimatedTimeMinutes: specialty?.series?.[1]?.estimatedTimeMinutes || 45,
      type: "OFFICIAL" as const,
    },
    {
      id: 9003,
      name: "Official Objectives - Part 3",
      slug: aiSeriesSlugs[2] || "serie-3-difficile", // Redirect to Hard series
      description: "Practice exam with real-world clinical case studies",
      questionCount: specialty?.series?.[2]?.questionCount || 35,
      estimatedTimeMinutes: specialty?.series?.[2]?.estimatedTimeMinutes || 50,
      type: "OFFICIAL" as const,
    },
  ];

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading specialty..." />
      </Box>
    );
  }

  if (error || !specialty) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="error">
          Specialty not found. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with AccentBar */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Box>
            <Typography
              component={Link}
              href="/series/certification"
              variant="h4"
              fontWeight={700}
              sx={{
                textDecoration: "none",
                color: "inherit",
                "&:hover": { opacity: 0.8 },
              }}
            >
              Certification Series
            </Typography>
            <AccentBar mt={1} mb={0} maxWidth={220} />
          </Box>
          <Typography variant="h4" fontWeight={400} color="text.secondary">
            / {specialty.name}
          </Typography>
        </Box>

        {specialty.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {specialty.description}
          </Typography>
        )}
      </Box>

      {/* Stats Summary */}
      <Box sx={{ display: "flex", gap: 4, mb: 5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Quiz sx={{ color: "primary.main" }} />
          <Typography variant="body1">
            <strong>{(specialty.series?.length || 0) + officialSeries.length}</strong> series available
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TrendingUp sx={{ color: "success.main" }} />
          <Typography variant="body1">
            Progress:{" "}
            <strong>
              {progressData && progressData.length > 0
                ? Math.round(
                    progressData.reduce((sum, item) => sum + (item.progress?.completionPercentage ?? 0), 0) /
                      progressData.length
                  )
                : 0}
              %
            </strong>
          </Typography>
        </Box>
      </Box>

      {/* Official Objective Series Section */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" fontWeight={700} color="text.primary">
            Official Objective Series
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Practice with curriculum-aligned questions
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {officialSeries.map((series) => (
            <Grid key={series.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <OfficialSeriesCard
                id={series.id}
                name={series.name}
                slug={series.slug}
                specialtySlug={specialtySlug}
                description={series.description}
                estimatedTimeMinutes={series.estimatedTimeMinutes}
                questionCount={series.questionCount}
                progress={progressMap.get(String(series.id))}
              />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* AI-Generated Series Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <AutoAwesome
              sx={{
                color: "primary.main",
                fontSize: 24,
                animation: "pulse 2s ease-in-out infinite",
                "@keyframes pulse": {
                  "0%, 100%": { opacity: 1 },
                  "50%": { opacity: 0.6 },
                },
              }}
            />
            <Typography
              variant="h5"
              fontWeight={700}
              sx={{
                background:
                  theme.palette.mode === "dark"
                    ? "linear-gradient(90deg, #2dd4a8, #1a9d7a)"
                    : "linear-gradient(90deg, #0f9d7a, #2dd4a8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              AI-Generated Series
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Adaptive questions powered by artificial intelligence
          </Typography>
        </Box>

        {specialty.series && specialty.series.length > 0 ? (
          <Grid container spacing={3}>
            {specialty.series.map((series) => (
              <Grid key={series.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <AIGeneratedSeriesCard
                  id={series.id}
                  name={series.name}
                  slug={series.slug}
                  specialtySlug={specialtySlug}
                  description={series.description}
                  estimatedTimeMinutes={series.estimatedTimeMinutes}
                  difficulty={series.difficulty}
                  questionCount={series.questionCount}
                  progress={progressMap.get(String(series.id))}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Alert severity="info">
            No AI-generated series available for this specialty.
          </Alert>
        )}
      </Box>
    </Box>
  );
}
