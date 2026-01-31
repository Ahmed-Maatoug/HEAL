"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid2 as Grid,
  Skeleton,
  useTheme,
  Fade,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import QuizIcon from "@mui/icons-material/Quiz";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PsychologyIcon from "@mui/icons-material/Psychology";
import type { AnalyticsOverview, AnalyticsCategory } from "@/types/analytics";
import { useCountUp } from "@/shared/hooks";

interface FlashcardStats {
  new: number;
  learning: number;
  review: number;
  mastered: number;
}

interface AnalyticsQuickStatsProps {
  overview: AnalyticsOverview | undefined;
  isLoading: boolean;
  category?: AnalyticsCategory;
  flashcardStats?: FlashcardStats;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  bgColor?: string;
  isLoading?: boolean;
  numericValue?: number;
  suffix?: string;
}

// Component for animated number display
function AnimatedValue({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const animatedValue = useCountUp({
    start: 0,
    end: value,
    duration: 1200,
    decimals: value % 1 !== 0 ? 1 : 0, // Show decimal only if needed
  });

  return (
    <>
      {animatedValue}
      {suffix}
    </>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  bgColor,
  isLoading,
  numericValue,
  suffix,
}: StatCardProps) {
  const theme = useTheme();
  const iconBgColor = bgColor || `${color}20`;

  if (isLoading) {
    return (
      <Card
        sx={{
          backgroundColor: theme.palette.heal.surface,
          border: `1px solid ${theme.palette.heal.border}`,
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: 1.5 }}>
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
            <Skeleton variant="circular" width={32} height={32} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width={80} />
              <Skeleton variant="text" width={60} height={36} />
              <Skeleton variant="text" width={100} />
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        backgroundColor: theme.palette.heal.surface,
        border: `1px solid ${theme.palette.heal.border}`,
        borderRadius: 3,
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: theme.palette.heal.glowMd,
          borderColor: theme.palette.heal.primary,
        },
      }}
    >
      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              backgroundColor: iconBgColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: color,
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.heal.textMuted,
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {title}
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: theme.palette.heal.textPrimary,
                lineHeight: 1.2,
              }}
            >
              {numericValue !== undefined ? (
                <AnimatedValue value={numericValue} suffix={suffix} />
              ) : (
                value
              )}
            </Typography>
            {subtitle && (
              <Typography
                variant="caption"
                sx={{
                  color: theme.palette.heal.textSecondary,
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export function AnalyticsQuickStats({
  overview,
  isLoading,
  category,
  flashcardStats,
}: AnalyticsQuickStatsProps) {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === "dark";

  // Calculate values for animation
  const correctRate = overview?.answeredQuestions
    ? Math.round((overview.correctAnswers / overview.answeredQuestions) * 100)
    : 0;

  // Calculate retention rate from flashcard stats
  const retentionRate = flashcardStats
    ? Math.round(
        (flashcardStats.mastered /
          (flashcardStats.new +
            flashcardStats.learning +
            flashcardStats.review +
            flashcardStats.mastered)) *
          100
      )
    : undefined;

  // More distinct colors for light mode
  const stats = [
    // Retention Rate (first position - when flashcard stats available)
    ...(flashcardStats && retentionRate !== undefined
      ? [
          {
            title: "Retention Rate",
            value: `${retentionRate}%`,
            numericValue: retentionRate,
            suffix: "%",
            subtitle: `${flashcardStats.mastered} mastered`,
            icon: <PsychologyIcon />,
            color: isDarkMode ? "#22c55e" : "#16a34a", // Green
            bgColor: isDarkMode ? "#22c55e20" : "#dcfce7",
          },
        ]
      : []),
    {
      title: "Total Questions",
      value: overview?.totalQuestions || 0,
      numericValue: overview?.totalQuestions || 0,
      subtitle: `${overview?.answeredQuestions || 0} answered`,
      icon: <QuizIcon />,
      color: isDarkMode ? theme.palette.heal.primary : "#0ea5e9", // Cyan/Sky blue
      bgColor: isDarkMode ? `${theme.palette.heal.primary}20` : "#e0f2fe",
    },
    {
      title: "Correct Rate",
      value: `${correctRate}%`,
      numericValue: correctRate,
      suffix: "%",
      subtitle: `${overview?.correctAnswers || 0} correct answers`,
      icon: <TrendingUpIcon />,
      color: isDarkMode ? "#22c55e" : "#16a34a", // Green
      bgColor: isDarkMode ? "#22c55e20" : "#dcfce7",
    },
    {
      title: "Average Score",
      value:
        overview?.generalAverage !== null
          ? `${overview?.generalAverage?.toFixed(1)}%`
          : "N/A",
      numericValue: overview?.generalAverage || 0,
      suffix: "%",
      subtitle:
        overview?.bestScore !== null
          ? `Best: ${overview?.bestScore?.toFixed(0)}%`
          : undefined,
      icon: <SchoolIcon />,
      color: isDarkMode ? "#f59e0b" : "#d97706", // Orange/Amber
      bgColor: isDarkMode ? "#f59e0b20" : "#fef3c7",
    },
  ];

  // Filter stats based on category
  const visibleStats =
    category === "courses_qcm"
      ? [] // courses_qcm wanted only Study Time, which is gone. So show nothing.
      : stats;

  if (visibleStats.length === 0) {
    return null;
  }

  return (
    <Fade in={true} timeout={500}>
      <Grid container spacing={2}>
        {visibleStats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <StatCard {...stat} isLoading={isLoading} />
          </Grid>
        ))}
      </Grid>
    </Fade>
  );
}

export default AnalyticsQuickStats;
