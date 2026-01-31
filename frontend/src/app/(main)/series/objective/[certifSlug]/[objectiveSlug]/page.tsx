"use client";

import { useMemo, memo } from "react";
import { useGetExamsByModuleQuery } from "@/api/assessmentApi";
import {
  useGetSpecialtiesQuery,
  useGetModulesBySpecialtyQuery,
} from "@/api/contentApi";
import {
  useGetBatchObjectiveProgressQuery,
  createObjectiveProgressMap,
  type QCMProgressData,
} from "@/api/progressApi";
import { useUser } from "@/contexts/UserContext";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  LinearProgress,
  Tooltip,
} from "@mui/material";
import { Description, Quiz, Schedule } from "@mui/icons-material";
import { BientotBadge } from "@/components/qcm";
import Link from "next/link";
import { useParams } from "next/navigation";

// All faculties to display
const ALL_FACULTIES = ["F.M.Tunis", "F.M.Sousse", "F.M.Monastir", "F.M.Sfax"];

// All years to display (2026 to 2020)
const ALL_YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"];

// Helper to create URL-friendly slug
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Parse faculty from exam title (e.g., "Ischémie... - F.M.Tunis 2025 - 0")
function parseFaculty(title: string): string {
  const match = title.match(/F\.M\.[A-Za-z]+/);
  return match ? match[0] : "F.M.Tunis"; // Default to F.M.Tunis for official series
}

// Parse year from exam title
function parseYear(title: string): string {
  const match = title.match(/20\d{2}/);
  if (match) return match[0];
  // Default S49/Dr. official series to 2024
  if (title.startsWith("S49") || title.includes("Dr.")) return "2024";
  return "";
}

// Convert faculty name to URL slug
function facultyToSlug(faculty: string): string {
  const mapping: Record<string, string> = {
    "F.M.Tunis": "fmt",
    "F.M.Sousse": "fms",
    "F.M.Monastir": "fmm",
    "F.M.Sfax": "fmsfax",
  };
  return mapping[faculty] || "fmt";
}

// Year card component - memoized to prevent unnecessary re-renders
const YearCard = memo(function YearCard({
  year,
  total,
  href,
  disabled,
  progressData,
}: {
  year: string;
  total: number;
  href: string;
  disabled?: boolean;
  progressData?: QCMProgressData | null;
}) {
  const hasProgress = progressData && progressData.attemptCount > 0;
  const completionPct = progressData?.completionPercentage ?? 0;
  const bestScore = progressData?.bestScore;

  if (disabled) {
    return (
      <Tooltip title="Content in preparation" arrow>
        <Card
          sx={{
            flex: 1,
            minWidth: 0,
            border: 1,
            borderColor: "divider",
            borderRadius: 2,
            position: "relative",
            overflow: "hidden",
            cursor: "not-allowed",
            filter: "grayscale(30%)",
            transition: "all 0.2s ease",
            "&:hover": {
              filter: "grayscale(20%)",
            },
          }}
        >
          {/* Coming Soon Badge */}
          <Box
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              zIndex: 1,
            }}
          >
            <BientotBadge variant="chip" size="small" />
          </Box>

          <CardContent sx={{ p: 2, textAlign: "center", opacity: 0.7 }}>
            <Description sx={{ fontSize: 32, color: "text.disabled", mb: 1 }} />
            <Typography variant="h5" fontWeight={700} color="text.disabled">
              {year}
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.5,
                mt: 2,
                mb: 1,
              }}
            >
              <Schedule sx={{ fontSize: 16, color: "warning.main" }} />
              <Typography
                variant="caption"
                color="warning.main"
                fontWeight={600}
              >
                Coming soon
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={0}
              sx={{
                height: 4,
                borderRadius: 2,
                bgcolor: "action.disabledBackground",
              }}
            />
          </CardContent>
        </Card>
      </Tooltip>
    );
  }

  return (
    <Card
      component={Link}
      href={href}
      sx={{
        textDecoration: "none",
        flex: 1,
        minWidth: 0,
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        transition: "all 0.2s ease",
        "&:hover": {
          borderColor: "primary.main",
          transform: "translateY(-2px)",
          boxShadow: 2,
        },
      }}
    >
      <CardContent sx={{ p: 2, textAlign: "center" }}>
        <Description sx={{ fontSize: 32, color: "text.secondary", mb: 1 }} />
        <Typography variant="h5" fontWeight={700} color="text.primary">
          {year}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.5,
            mt: 2,
            mb: 1,
          }}
        >
          <Quiz sx={{ fontSize: 16, color: hasProgress ? "success.main" : "text.secondary" }} />
          <Typography variant="body2" color={hasProgress ? "success.main" : "text.secondary"}>
            {progressData?.correctAnswers ?? 0} / {total}
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={completionPct}
          sx={{
            height: 4,
            borderRadius: 2,
            bgcolor: "action.hover",
            "& .MuiLinearProgress-bar": {
              borderRadius: 2,
              bgcolor: completionPct >= 50 ? "success.main" : "warning.main",
            },
          }}
        />

        {/* Best score indicator */}
        {hasProgress && bestScore !== undefined && (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5, mt: 0.5 }}>
            <Typography variant="caption" sx={{ fontSize: "0.7rem", fontWeight: 600, color: "warning.main" }}>
              Best: {bestScore.toFixed(0)}%
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
});

// Faculty row component with full-width grid - memoized
const FacultyRow = memo(function FacultyRow({
  faculty,
  examsByYear,
  certifSlug,
  objectiveSlug,
  progressMap,
}: {
  faculty: string;
  examsByYear: Record<string, Array<{ id: number; questionCount: number }>>;
  certifSlug: string;
  objectiveSlug: string;
  progressMap: Map<string, QCMProgressData | null>;
}) {
  const facultySlug = facultyToSlug(faculty);

  return (
    <Box sx={{ mb: 4 }}>
      <Typography
        variant="h6"
        fontWeight={700}
        color="primary.main"
        sx={{ mb: 2 }}
      >
        {faculty}
      </Typography>

      {/* Full-width grid container */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          width: "100%",
        }}
      >
        {ALL_YEARS.map((year) => {
          const yearExams = examsByYear[year] || [];
          const hasExams = yearExams.length > 0;
          const totalQuestions = yearExams.reduce(
            (sum, e) => sum + (e.questionCount || 0),
            0
          );
          const progressKey = `${faculty}-${year}`;

          return (
            <YearCard
              key={year}
              year={year}
              total={totalQuestions}
              href={`/series/objective/${certifSlug}/${objectiveSlug}/${facultySlug}/${year}`}
              disabled={!hasExams}
              progressData={progressMap.get(progressKey)}
            />
          );
        })}
      </Box>
    </Box>
  );
});

export default function ObjectivePage() {
  const params = useParams();
  const certifSlug = params.certifSlug as string;
  const objectiveSlug = params.objectiveSlug as string;
  const { isAuthenticated } = useUser();

  const { data: specialties, isLoading: loadingSpecialties } =
    useGetSpecialtiesQuery();

  // Find specialty by slug - memoized
  const specialty = useMemo(
    () =>
      specialties?.find(
        (s) => toSlug(s.title) === certifSlug && s.code.endsWith("_ECN")
      ),
    [specialties, certifSlug]
  );

  const { data: modules, isLoading: loadingModules } =
    useGetModulesBySpecialtyQuery(specialty?.id || 0, {
      skip: !specialty,
    });

  // Find module by slug - memoized
  const objectiveModule = useMemo(
    () => modules?.find((m) => toSlug(m.title) === objectiveSlug),
    [modules, objectiveSlug]
  );

  // Only fetch exams for this specific module (much faster than fetching all exams)
  const { data: moduleExams, isLoading: loadingExams } =
    useGetExamsByModuleQuery(objectiveModule?.id || 0, {
      skip: !objectiveModule,
    });

  // Memoize exam grouping to prevent recalculation on every render
  const examsByFacultyAndYear = useMemo(() => {
    if (!moduleExams) return null;

    // Group exams by faculty and year
    const grouped: Record<string, Record<string, typeof moduleExams>> = {};

    // Initialize all faculties with empty year records
    ALL_FACULTIES.forEach((faculty) => {
      grouped[faculty] = {};
      ALL_YEARS.forEach((year) => {
        grouped[faculty][year] = [];
      });
    });

    // Populate with actual exams
    moduleExams.forEach((exam) => {
      const faculty = parseFaculty(exam.title);
      const year = parseYear(exam.title);

      if (grouped[faculty] && year) {
        if (!grouped[faculty][year]) {
          grouped[faculty][year] = [];
        }
        grouped[faculty][year].push(exam);
      }
    });

    return grouped;
  }, [moduleExams]);

  // Prepare faculty-year pairs for batch progress query
  const facultyYearPairs = useMemo(() => {
    const pairs: { faculty: string; year: string }[] = [];
    ALL_FACULTIES.forEach((faculty) => {
      ALL_YEARS.forEach((year) => {
        pairs.push({ faculty, year });
      });
    });
    return pairs;
  }, []);

  // Batch fetch progress for all faculty/year combinations
  const { data: progressData } = useGetBatchObjectiveProgressQuery(
    { moduleId: String(objectiveModule?.id || 0), pairs: facultyYearPairs },
    { skip: !isAuthenticated || !objectiveModule }
  );

  // Create progress lookup map
  const progressMap = useMemo(
    () => createObjectiveProgressMap(progressData),
    [progressData]
  );

  if (loadingSpecialties) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading..." />
      </Box>
    );
  }

  if (!specialty) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Certificate not found: {certifSlug}
      </Alert>
    );
  }

  if (loadingModules) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading objectives..." />
      </Box>
    );
  }

  if (!objectiveModule) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Objective not found: {objectiveSlug}
      </Alert>
    );
  }

  if (loadingExams) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading exams..." />
      </Box>
    );
  }

  if (!examsByFacultyAndYear) {
    return (
      <Alert severity="info" sx={{ mt: 4 }}>
        No exams available for this objective.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header with breadcrumb */}
      <Box sx={{ mb: 4 }}>
        <Typography
          component={Link}
          href="/series/objective"
          variant="h4"
          fontWeight={700}
          sx={(theme) => ({
            display: "inline-block",
            borderBottom: 3,
            borderImage:
              theme.palette.mode === "dark"
                ? "linear-gradient(90deg, #2dd4a8, #1a9d7a) 1"
                : "linear-gradient(90deg, #0f9d7a, #0d8a6b) 1",
            pb: 0.5,
            textDecoration: "none",
            color: "inherit",
            "&:hover": { opacity: 0.8 },
          })}
        >
          Objective Series
        </Typography>
        <Typography
          component="span"
          variant="h4"
          fontWeight={400}
          color="text.secondary"
          sx={{ ml: 1 }}
        >
          /{" "}
          <Link
            href={`/series/objective/${certifSlug}`}
            style={{ color: "inherit", textDecoration: "none" }}
          >
            <Box component="span" sx={{ "&:hover": { opacity: 0.7 }, transition: "opacity 0.2s" }}>
              {specialty.title}
            </Box>
          </Link>{" "}
          / {objectiveModule.title}
        </Typography>
      </Box>

      {/* Faculty rows - always show all 4 faculties */}
      {ALL_FACULTIES.map((faculty) => (
        <FacultyRow
          key={faculty}
          faculty={faculty}
          examsByYear={examsByFacultyAndYear[faculty]}
          certifSlug={certifSlug}
          objectiveSlug={objectiveSlug}
          progressMap={progressMap}
        />
      ))}
    </Box>
  );
}
