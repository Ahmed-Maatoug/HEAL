"use client";

import { use, useMemo } from "react";
import {
  Box,
  Card,
  Typography,
  Chip,
  LinearProgress,
} from "@mui/material";
import { School, EmojiEvents } from "@mui/icons-material";
import Link from "next/link";
import { useGetExamsQuery } from "@/api/assessmentApi";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { AccentBar } from "@/components/common/AccentBar";
import {
  useGetBatchExamProgressQuery,
  createExamProgressMap,
  type QCMProgressData,
  type ExamDay,
} from "@/api/progressApi";
import { useUser } from "@/contexts/UserContext";

// Faculties configuration
const FACULTIES = [
  { name: "F.M.Tunis", slug: "tunis" },
  { name: "F.M.Monastir", slug: "monastir" },
  { name: "F.M.Sousse", slug: "sousse" },
  { name: "F.M.Sfax", slug: "sfax" },
];

// Years available (newest first)
const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"];

// Number of faculty rows - used for calculating heights
const FACULTY_COUNT = FACULTIES.length;

// Parse day number from slug
function parseDayNumber(daySlug: string): number {
  const match = daySlug.match(/jour-(\d+)/);
  return match ? parseInt(match[1]) : 1;
}

// Parse day from exam title
function parseDayFromTitle(title: string): number {
  const lowerTitle = title.toLowerCase();
  if (
    lowerTitle.includes("jour 2") ||
    lowerTitle.includes("day 2") ||
    lowerTitle.includes("j2")
  ) {
    return 2;
  }
  return 1;
}

// Parse university from exam title
function parseUniversity(title: string): string | null {
  const match = title.match(/F\.M\.(Tunis|Monastir|Sousse|Sfax)/i);
  return match ? `F.M.${match[1]}` : null;
}

// Parse year from exam title
function parseYear(title: string): string | null {
  const match = title.match(/20\d{2}/);
  return match ? match[0] : null;
}

// Year box component with viewport-relative sizing and progress indicator
function YearBox({
  year,
  daySlug,
  facultySlug,
  questionCount,
  isAvailable,
  progress,
}: {
  year: string;
  daySlug: string;
  facultySlug: string;
  questionCount: number;
  isAvailable: boolean;
  progress?: QCMProgressData | null;
}) {
  const hasProgress = progress && progress.attemptCount > 0;
  const completionPct = progress?.completionPercentage ?? 0;
  const bestScore = progress?.bestScore;

  return (
    <Box sx={{ flex: 1, minWidth: { xs: 80, sm: 100, md: 110, lg: 120 }, display: "flex", flexDirection: "column", gap: 0.5 }}>
      <Card
        component={isAvailable ? Link : "div"}
        href={isAvailable ? `/exams/${daySlug}/${facultySlug}/${year}` : undefined}
        sx={{
          textDecoration: "none",
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: 2,
          borderColor: isAvailable
            ? hasProgress
              ? "success.main"
              : "primary.main"
            : "action.disabled",
          borderRadius: 2,
          transition: "all 0.2s ease",
          cursor: isAvailable ? "pointer" : "default",
          opacity: isAvailable ? 1 : 0.5,
          position: "relative",
          overflow: "visible",
          bgcolor: isAvailable ? "transparent" : "action.hover",
          "&:hover": isAvailable
            ? {
                transform: "translateY(-3px)",
                boxShadow: 4,
                bgcolor: hasProgress ? "success.light" : "primary.light",
                borderColor: hasProgress ? "success.dark" : "primary.dark",
              }
            : {},
        }}
      >
        {!isAvailable && (
          <Chip
            label="Bientôt"
            size="small"
            color="primary"
            sx={{
              position: "absolute",
              top: -10,
              right: -6,
              fontSize: { xs: "0.6rem", md: "0.7rem" },
              height: { xs: 20, md: 24 },
              fontWeight: 600,
              "& .MuiChip-label": { px: 0.75 },
            }}
          />
        )}
        <Typography
          variant="h6"
          fontWeight={700}
          color={isAvailable ? "text.primary" : "text.disabled"}
          sx={{
            fontSize: { xs: "0.9rem", sm: "1rem", md: "1.1rem", lg: "1.25rem" },
          }}
        >
          {year}
        </Typography>
      </Card>

      {/* Progress indicator below the box */}
      {isAvailable && (
        <Box sx={{ px: 0.5 }}>
          <LinearProgress
            variant="determinate"
            value={completionPct}
            sx={{
              height: 4,
              borderRadius: 2,
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(0, 0, 0, 0.08)",
              "& .MuiLinearProgress-bar": {
                bgcolor: completionPct >= 50 ? "success.main" : "warning.main",
                borderRadius: 2,
              },
            }}
          />
          {hasProgress && bestScore !== undefined && (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.25, mt: 0.25 }}>
              <EmojiEvents sx={{ fontSize: 10, color: "warning.main" }} />
              <Typography
                variant="caption"
                sx={{ fontSize: "0.65rem", fontWeight: 600, color: "text.secondary" }}
              >
                {bestScore.toFixed(0)}%
              </Typography>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}

// Faculty section with responsive viewport-based height
function FacultySection({
  faculty,
  daySlug,
  yearStats,
  progressMap,
}: {
  faculty: (typeof FACULTIES)[0];
  daySlug: string;
  yearStats: Record<string, { questionCount: number }>;
  progressMap: Map<string, QCMProgressData | null>;
}) {
  return (
    <Box
      sx={{
        // Each section takes equal share of available space
        flex: 1,
        minHeight: 0, // Critical: allows flex items to shrink below content size
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Faculty Header - compact and responsive */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 1, md: 1.5 },
          mb: { xs: 1, md: 1.5 },
          // Fixed header height that scales with viewport
          height: { xs: 28, sm: 32, md: 36 },
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: { xs: 28, sm: 32, md: 36 },
            height: { xs: 28, sm: 32, md: 36 },
            borderRadius: "50%",
            bgcolor: "primary.light",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <School sx={{ fontSize: { xs: 16, sm: 18, md: 20 }, color: "primary.main" }} />
        </Box>
        <Typography
          variant="h6"
          fontWeight={700}
          color="text.primary"
          sx={{
            fontSize: { xs: "0.9rem", sm: "1rem", md: "1.1rem", lg: "1.25rem" },
          }}
        >
          {faculty.name}
        </Typography>
      </Box>

      {/* Year Boxes Row - fills remaining height */}
      <Box
        sx={{
          display: "flex",
          gap: { xs: 1, sm: 1.5, md: 2 },
          flex: 1,
          minHeight: 0, // Critical for proper shrinking
        }}
      >
        {YEARS.map((year) => {
          const stats = yearStats[year];
          const isAvailable = stats && stats.questionCount > 0;
          const progressKey = `${faculty.name}-${year}`;
          const progress = progressMap.get(progressKey);

          return (
            <YearBox
              key={year}
              year={year}
              daySlug={daySlug}
              facultySlug={faculty.slug}
              questionCount={stats?.questionCount || 0}
              isAvailable={isAvailable || false}
              progress={progress}
            />
          );
        })}
      </Box>
    </Box>
  );
}

export default function DayFacultyPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const { day: daySlug } = use(params);
  const dayNumber = parseDayNumber(daySlug);
  const { data: exams, isLoading } = useGetExamsQuery();
  const { isAuthenticated } = useUser();

  // Prepare faculty-year pairs for batch progress query
  const facultyYearPairs = useMemo(() => {
    const pairs: { faculty: string; year: string }[] = [];
    FACULTIES.forEach((faculty) => {
      YEARS.forEach((year) => {
        pairs.push({ faculty: faculty.name, year });
      });
    });
    return pairs;
  }, []);

  // Convert day slug to ExamDay enum format
  const examDay: ExamDay = dayNumber === 2 ? "JOUR_2" : "JOUR_1";

  // Batch fetch progress for all faculty/year combinations
  const { data: progressData } = useGetBatchExamProgressQuery(
    { day: examDay, pairs: facultyYearPairs },
    { skip: !isAuthenticated }
  );

  // Create progress lookup map
  const progressMap = useMemo(
    () => createExamProgressMap(progressData),
    [progressData]
  );

  // Build stats by faculty and year for this day
  const facultyYearStats = exams?.reduce(
    (acc, exam) => {
      const examDay = parseDayFromTitle(exam.title);
      const university = parseUniversity(exam.title);
      const year = parseYear(exam.title);

      if (examDay === dayNumber && university && year) {
        const faculty = FACULTIES.find((f) => f.name === university);
        if (faculty) {
          if (!acc[faculty.slug]) {
            acc[faculty.slug] = {};
          }
          if (!acc[faculty.slug][year]) {
            acc[faculty.slug][year] = { questionCount: 0 };
          }
          acc[faculty.slug][year].questionCount += exam.questionCount || 0;
        }
      }
      return acc;
    },
    {} as Record<string, Record<string, { questionCount: number }>>
  );

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading exams..." />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        // Main container uses viewport height minus estimated header/navbar space
        // This ensures all content fits without scrolling
        height: "calc(100vh - 100px)", // Adjust for navbar + padding
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header with Navigation */}
      <Box sx={{ mb: { xs: 2, md: 3 }, flexShrink: 0 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Box>
            <Typography
              component={Link}
              href="/exams"
              variant="h4"
              fontWeight={700}
              sx={{
                textDecoration: "none",
                color: "inherit",
                fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem", lg: "2.125rem" },
                "&:hover": { opacity: 0.8 },
              }}
            >
              Examens
            </Typography>
            <AccentBar mt={1} mb={0} maxWidth={120} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={400}
            color="text.secondary"
            sx={{
              fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem", lg: "2.125rem" },
            }}
          >
            / Jour {dayNumber}
          </Typography>
        </Box>
      </Box>

      {/* Faculty Sections Container - takes remaining viewport height */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0, // Critical: allows container to shrink
          display: "flex",
          flexDirection: "column",
          // Gap between faculty sections scales with viewport
          gap: { xs: 1.5, sm: 2, md: 2.5, lg: 3 },
        }}
      >
        {FACULTIES.map((faculty) => (
          <FacultySection
            key={faculty.slug}
            faculty={faculty}
            daySlug={daySlug}
            yearStats={facultyYearStats?.[faculty.slug] || {}}
            progressMap={progressMap}
          />
        ))}
      </Box>
    </Box>
  );
}
