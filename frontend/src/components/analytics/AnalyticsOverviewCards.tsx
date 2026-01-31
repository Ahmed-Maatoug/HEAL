"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Skeleton,
  useTheme,
} from "@mui/material";
import PercentIcon from "@mui/icons-material/Percent";
import StyleIcon from "@mui/icons-material/Style";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ScheduleIcon from "@mui/icons-material/Schedule";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import type { AnalyticsOverview, DailyProgress } from "@/types/analytics";
import { useCountUp } from "@/shared/hooks";

// Animated percentage component (e.g., 68.3%)
function AnimatedPercent({ value }: { value: number }) {
  const animatedValue = useCountUp({
    start: 0,
    end: value,
    duration: 1200,
    decimals: value % 1 !== 0 ? 1 : 0,
  });
  return <>{animatedValue}%</>;
}

// Animated score component (e.g., 17.2/20)
function AnimatedScore({ value }: { value: number }) {
  const animatedValue = useCountUp({
    start: 0,
    end: value,
    duration: 1200,
    decimals: value % 1 !== 0 ? 1 : 0,
  });
  return <>{animatedValue}/20</>;
}

// Generic animated value component (e.g., 850)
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
    duration: 1500,
    decimals: 0,
  });
  return (
    <>
      {animatedValue}
      {suffix}
    </>
  );
}

interface FlashcardStats {
  new: number;
  learning: number;
  review: number;
  mastered: number;
}

interface AnalyticsOverviewCardsProps {
  overview: AnalyticsOverview | undefined;
  dailyProgress: DailyProgress[];
  isLoading: boolean;
  currentCategory?: string;
  flashcardStats?: FlashcardStats;
}

interface DayCardProps {
  day: number;
  average: number | null;
}

function DayCard({ day, average }: DayCardProps) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        flex: 1,
        minWidth: 150,
        backgroundColor: theme.palette.heal.surface,
        border: `1px solid ${theme.palette.heal.border}`,
        borderRadius: 3,
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: theme.palette.heal.glowMd,
          borderColor: theme.palette.heal.primary,
          border: `1px solid ${theme.palette.heal.primary}`,
        },
      }}
    >
      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <Typography
            variant="body2"
            sx={{ color: theme.palette.heal.textSecondary, fontWeight: 500 }}
          >
            Day {day}
          </Typography>
        </Box>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color:
              average !== null
                ? theme.palette.heal.textPrimary
                : theme.palette.heal.textMuted,
          }}
        >
          {average !== null ? (
            <AnimatedScore key={average} value={average} />
          ) : (
            "n/a"
          )}
        </Typography>
      </CardContent>
    </Card>
  );
}

interface MetricCardProps {
  label: string;
  value: number | undefined;
  icon: React.ReactNode;
  color: string;
  currentCategory: string;
  suffix?: string;
}

function MetricCard({
  label,
  value,
  icon,
  color,
  currentCategory,
  suffix = "",
}: MetricCardProps) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        flex: 1,
        minWidth: 150,
        backgroundColor: theme.palette.heal.surface,
        border: `1px solid ${theme.palette.heal.border}`,
        borderRadius: 3,
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: theme.palette.heal.glowMd,
          borderColor: theme.palette.heal.primary,
        },
      }}
    >
      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              backgroundColor: `${color}15`,
              color: color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: theme.palette.heal.textMuted,
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            {label}
          </Typography>
        </Box>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color:
              value !== undefined
                ? theme.palette.heal.textPrimary
                : theme.palette.heal.textMuted,
            mt: 1,
          }}
        >
          {value !== undefined ? (
            <AnimatedValue
              key={`${value}-${currentCategory}`}
              value={value}
              suffix={suffix}
            />
          ) : (
            "n/a"
          )}
        </Typography>
      </CardContent>
    </Card>
  );
}

export function AnalyticsOverviewCards({
  overview,
  dailyProgress,
  isLoading,
  currentCategory = "",
  flashcardStats,
}: AnalyticsOverviewCardsProps) {
  const theme = useTheme();

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
        {[1, 2, 3].map((i) => (
          <Card
            key={i}
            sx={{
              flex: 1,
              minWidth: 150,
              backgroundColor: theme.palette.heal.surface,
              borderRadius: 3,
            }}
          >
            <CardContent>
              <Skeleton variant="circular" width={32} height={32} />
              <Skeleton variant="text" width={60} sx={{ mt: 1 }} />
              <Skeleton variant="text" width={80} height={36} />
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  }

  // Explicitly find Day 1 and Day 2 data
  const day1Data = dailyProgress.find((d) => d.day === 1);
  const day2Data = dailyProgress.find((d) => d.day === 2);

  // Calculate study time
  const totalMinutes = overview?.totalTimeSpentMinutes || 0;
  const isHours = totalMinutes >= 60;
  const timeValue = isHours ? Math.round(totalMinutes / 60) : totalMinutes;
  const timeSuffix = isHours ? "h" : "m";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
      {/* Top Row: General Average, Day 1, Day 2 */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        {/* General Average Card */}
        <Card
          sx={{
            flex: 1,
            minWidth: 150,
            backgroundColor: theme.palette.heal.surface,
            border: `1px solid ${theme.palette.heal.border}`,
            borderRadius: 3,
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: theme.palette.heal.glowMd,
              borderColor: theme.palette.heal.primary,
            },
          }}
        >
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${theme.palette.heal.primary} 0%, ${theme.palette.heal.primaryDark} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <PercentIcon sx={{ color: "#fff", fontSize: 18 }} />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  sx={{ color: theme.palette.heal.textMuted, fontWeight: 500 }}
                >
                  General Average
                </Typography>
              </Box>
            </Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color:
                  overview?.generalAverage !== null
                    ? theme.palette.heal.textPrimary
                    : theme.palette.heal.textMuted,
                mt: 1,
              }}
            >
              {overview && overview.generalAverage !== null ? (
                <AnimatedPercent
                  key={`${overview.generalAverage}-${currentCategory}`}
                  value={overview.generalAverage}
                />
              ) : (
                "n/a"
              )}
            </Typography>
          </CardContent>
        </Card>

        {/* Day 1 Card */}
        <DayCard
          key={`day1-${day1Data?.average ?? "loading"}-${currentCategory}`}
          day={1}
          average={day1Data?.average ?? null}
        />

        {/* Day 2 Card */}
        <DayCard
          key={`day2-${day2Data?.average ?? "loading"}-${currentCategory}`}
          day={2}
          average={day2Data?.average ?? null}
        />
      </Box>

      {/* Bottom Row: Metrics (Flashcards, Notebooks, Study Time, or other combinations) */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        {/* FLASHCARDS (Courses Only) */}
        {currentCategory === "courses_qcm" && (
          <MetricCard
            label="Flashcards"
            value={overview?.totalFlashcards}
            icon={<StyleIcon sx={{ fontSize: 18 }} />}
            color="#eab308" // Yellow
            currentCategory={currentCategory}
          />
        )}

        {/* QUESTIONS (Non-Courses) */}
        {currentCategory !== "courses_qcm" && (
          <MetricCard
            label="Questions"
            value={overview?.answeredQuestions}
            icon={<FactCheckIcon sx={{ fontSize: 18 }} />}
            color="#10b981" // Green
            currentCategory={currentCategory}
          />
        )}

        {/* NOTEBOOKS (Courses Only) */}
        {currentCategory === "courses_qcm" && (
          <MetricCard
            label="Notebooks"
            value={overview?.totalNotebooks}
            icon={<MenuBookIcon sx={{ fontSize: 18 }} />}
            color="#f97316" // Orange
            currentCategory={currentCategory}
          />
        )}

        {/* BEST SCORE (Non-Courses) */}
        {currentCategory !== "courses_qcm" && (
          <MetricCard
            label="Best Score"
            value={overview?.bestScore ?? undefined}
            icon={<EmojiEventsIcon sx={{ fontSize: 18 }} />}
            color="#eab308" // Yellow
            currentCategory={currentCategory}
            suffix="%"
          />
        )}

        {/* STREAK (Non-Courses) */}
        {currentCategory !== "courses_qcm" && (
          <MetricCard
            label="Streak"
            value={overview?.streak}
            icon={<TrendingUpIcon sx={{ fontSize: 18 }} />}
            color="#f97316" // Orange
            currentCategory={currentCategory}
            suffix=" days"
          />
        )}

        {/* STUDY TIME (All) */}
        <MetricCard
          label="Study Time"
          value={timeValue}
          suffix={timeSuffix}
          icon={<ScheduleIcon sx={{ fontSize: 18 }} />}
          color="#8b5cf6" // Purple
          currentCategory={currentCategory}
        />
      </Box>
    </Box>
  );
}

export default AnalyticsOverviewCards;
