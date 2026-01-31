"use client";

import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Skeleton,
  useTheme,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Theme,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import QuizIcon from "@mui/icons-material/Quiz";
import StyleIcon from "@mui/icons-material/Style";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { useCountUp } from "@/shared/hooks";

// Types for study planner data
interface DayActivity {
  date: string;
  dayName: string;
  dayNumber: number;
  questionsAnswered: number;
  flashcardsReviewed: number;
  notesCreated: number;
  studyMinutes: number;
  isToday?: boolean;
}

interface WeekSummary {
  weekNumber: number;
  startDate: string;
  endDate: string;
  totalQuestions: number;
  totalFlashcards: number;
  totalNotes: number;
  totalMinutes: number;
  avgDailyMinutes: number;
}

interface MonthSummary {
  month: string;
  year: number;
  totalQuestions: number;
  totalFlashcards: number;
  totalNotes: number;
  totalHours: number;
  activeDays: number;
}

export interface StudyPlannerStats {
  dailyActivities: DayActivity[];
  weeklySummary: WeekSummary[];
  monthlySummary: MonthSummary[];
}

interface AnalyticsStudyPlannerProps {
  stats: StudyPlannerStats;
  isLoading: boolean;
}

// Animated number component
function AnimatedNumber({ value }: { value: number }) {
  const animatedValue = useCountUp({ start: 0, end: value, duration: 1200 });
  return <>{animatedValue}</>;
}

// Activity intensity color based on value
// Activity intensity color based on value
function getActivityColor(value: number, maxValue: number, theme: Theme) {
  const intensity = maxValue > 0 ? value / maxValue : 0;
  const isDark = theme?.palette?.mode === "dark";

  if (intensity === 0)
    return isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
  if (intensity < 0.25) return isDark ? "#064e3b" : "#d1fae5";
  if (intensity < 0.5) return isDark ? "#047857" : "#6ee7b7";
  if (intensity < 0.75) return isDark ? "#059669" : "#34d399";
  return isDark ? "#10b981" : "#10b981";
}

// Generate mock data
const generateMockData = (): StudyPlannerStats => {
  const dailyActivities: DayActivity[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    dailyActivities.push({
      date: date.toISOString().split("T")[0],
      dayName: dayNames[date.getDay()],
      dayNumber: date.getDate(),
      questionsAnswered: Math.floor(Math.random() * 50) + 10,
      flashcardsReviewed: Math.floor(Math.random() * 80) + 20,
      notesCreated: Math.floor(Math.random() * 10) + 1,
      studyMinutes: Math.floor(Math.random() * 120) + 30,
      isToday: i === 0,
    });
  }

  const weeklySummary: WeekSummary[] = [
    {
      weekNumber: 1,
      startDate: "Jan 1",
      endDate: "Jan 7",
      totalQuestions: 245,
      totalFlashcards: 420,
      totalNotes: 28,
      totalMinutes: 840,
      avgDailyMinutes: 120,
    },
    {
      weekNumber: 2,
      startDate: "Jan 8",
      endDate: "Jan 14",
      totalQuestions: 312,
      totalFlashcards: 385,
      totalNotes: 35,
      totalMinutes: 920,
      avgDailyMinutes: 131,
    },
    {
      weekNumber: 3,
      startDate: "Jan 15",
      endDate: "Jan 21",
      totalQuestions: 198,
      totalFlashcards: 450,
      totalNotes: 22,
      totalMinutes: 680,
      avgDailyMinutes: 97,
    },
    {
      weekNumber: 4,
      startDate: "Jan 22",
      endDate: "Jan 28",
      totalQuestions: 287,
      totalFlashcards: 520,
      totalNotes: 41,
      totalMinutes: 1020,
      avgDailyMinutes: 146,
    },
  ];

  const monthlySummary: MonthSummary[] = [
    {
      month: "December",
      year: 2024,
      totalQuestions: 892,
      totalFlashcards: 1650,
      totalNotes: 95,
      totalHours: 52,
      activeDays: 25,
    },
    {
      month: "January",
      year: 2025,
      totalQuestions: 1042,
      totalFlashcards: 1775,
      totalNotes: 126,
      totalHours: 58,
      activeDays: 28,
    },
  ];

  return { dailyActivities, weeklySummary, monthlySummary };
};

export const MOCK_STUDY_PLANNER_STATS = generateMockData();

export function AnalyticsStudyPlanner({
  stats,
  isLoading,
}: AnalyticsStudyPlannerProps) {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("day");

  if (isLoading) {
    return (
      <Card
        sx={{
          backgroundColor: theme.palette.heal.surface,
          border: `1px solid ${theme.palette.heal.border}`,
          borderRadius: 3,
        }}
      >
        <CardContent>
          <Skeleton variant="text" width={200} sx={{ mb: 2 }} />
          <Skeleton variant="rectangular" height={200} />
        </CardContent>
      </Card>
    );
  }

  const maxQuestions = Math.max(
    ...stats.dailyActivities.map((d) => d.questionsAnswered),
    1
  );

  return (
    <Card
      sx={{
        backgroundColor: theme.palette.heal.surface,
        border: `1px solid ${theme.palette.heal.border}`,
        borderRadius: 3,
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: theme.palette.heal.primary,
          boxShadow: theme.palette.heal.glowMd,
          transform: "translateY(-4px)",
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 3,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CalendarMonthIcon sx={{ color: theme.palette.heal.primary }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary }}
            >
              Study Planner Summary
            </Typography>
          </Box>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(_, value) => value && setViewMode(value)}
            size="small"
            sx={{
              "& .MuiToggleButton-root": {
                px: 2,
                py: 0.5,
                fontSize: "0.75rem",
                textTransform: "none",
                borderColor: theme.palette.heal.border,
                color: theme.palette.heal.textSecondary,
                "&.Mui-selected": {
                  backgroundColor: theme.palette.heal.primary,
                  color: "#fff",
                  "&:hover": { backgroundColor: theme.palette.heal.primary },
                },
              },
            }}
          >
            <ToggleButton value="day">Daily</ToggleButton>
            <ToggleButton value="week">Weekly</ToggleButton>
            <ToggleButton value="month">Monthly</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Daily View */}
        {viewMode === "day" && (
          <Box>
            {/* Calendar Grid */}
            <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
              {stats.dailyActivities.map((day) => (
                <Box
                  key={day.date}
                  sx={{
                    flex: 1,
                    textAlign: "center",
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: getActivityColor(
                      day.questionsAnswered,
                      maxQuestions,
                      theme
                    ),
                    border: day.isToday
                      ? `2px solid ${theme.palette.heal.primary}`
                      : "none",
                    transition: "all 0.2s ease",
                    cursor: "pointer",
                    "&:hover": {
                      transform: "scale(1.05)",
                      boxShadow: theme.palette.heal.glowSm,
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      color: theme.palette.heal.textMuted,
                      display: "block",
                    }}
                  >
                    {day.dayName}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: theme.palette.heal.textPrimary,
                    }}
                  >
                    {day.dayNumber}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: theme.palette.heal.textSecondary }}
                  >
                    {day.studyMinutes}m
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Today's Summary */}
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: theme.palette.heal.textPrimary,
                mb: 2,
              }}
            >
              Today&apos;s Activity
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 1.5,
              }}
            >
              {[
                {
                  icon: <QuizIcon sx={{ fontSize: 16 }} />,
                  label: "Questions",
                  value:
                    stats.dailyActivities[stats.dailyActivities.length - 1]
                      ?.questionsAnswered || 0,
                  color: "#3b82f6",
                },
                {
                  icon: <StyleIcon sx={{ fontSize: 16 }} />,
                  label: "Flashcards",
                  value:
                    stats.dailyActivities[stats.dailyActivities.length - 1]
                      ?.flashcardsReviewed || 0,
                  color: "#8b5cf6",
                },
                {
                  icon: <MenuBookIcon sx={{ fontSize: 16 }} />,
                  label: "Notes",
                  value:
                    stats.dailyActivities[stats.dailyActivities.length - 1]
                      ?.notesCreated || 0,
                  color: "#f59e0b",
                },
                {
                  icon: <CheckCircleIcon sx={{ fontSize: 16 }} />,
                  label: "Minutes",
                  value:
                    stats.dailyActivities[stats.dailyActivities.length - 1]
                      ?.studyMinutes || 0,
                  color: "#22c55e",
                },
              ].map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: theme.palette.heal.bgTertiary,
                    border: `1px solid ${item.color}20`,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    <Box sx={{ color: item.color }}>{item.icon}</Box>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.heal.textMuted }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: item.color }}
                  >
                    <AnimatedNumber value={item.value} />
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Weekly View */}
        {viewMode === "week" && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {stats.weeklySummary.map((week) => (
              <Box
                key={week.weekNumber}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: theme.palette.heal.bgTertiary,
                  border: `1px solid ${theme.palette.heal.border}`,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1.5,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      color: theme.palette.heal.textPrimary,
                    }}
                  >
                    Week {week.weekNumber}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: theme.palette.heal.textMuted }}
                  >
                    {week.startDate} - {week.endDate}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                  <Chip
                    label={`${week.totalQuestions} questions`}
                    size="small"
                    sx={{ backgroundColor: "#3b82f620", color: "#3b82f6" }}
                  />
                  <Chip
                    label={`${week.totalFlashcards} flashcards`}
                    size="small"
                    sx={{ backgroundColor: "#8b5cf620", color: "#8b5cf6" }}
                  />
                  <Chip
                    label={`${week.totalNotes} notes`}
                    size="small"
                    sx={{ backgroundColor: "#f59e0b20", color: "#f59e0b" }}
                  />
                  <Chip
                    label={`${Math.round(week.totalMinutes / 60)}h study`}
                    size="small"
                    sx={{ backgroundColor: "#22c55e20", color: "#22c55e" }}
                  />
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {/* Monthly View */}
        {viewMode === "month" && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {stats.monthlySummary.map((month) => (
              <Box
                key={`${month.month}-${month.year}`}
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  backgroundColor: theme.palette.heal.bgTertiary,
                  border: `1px solid ${theme.palette.heal.border}`,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: theme.palette.heal.textPrimary,
                    mb: 2,
                  }}
                >
                  {month.month} {month.year}
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    gap: 1,
                  }}
                >
                  <Box sx={{ textAlign: "center" }}>
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 700, color: "#3b82f6" }}
                    >
                      {month.totalQuestions}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.heal.textMuted }}
                    >
                      Questions
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 700, color: "#8b5cf6" }}
                    >
                      {month.totalFlashcards}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.heal.textMuted }}
                    >
                      Flashcards
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 700, color: "#f59e0b" }}
                    >
                      {month.totalNotes}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.heal.textMuted }}
                    >
                      Notes
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 700, color: "#22c55e" }}
                    >
                      {month.totalHours}h
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.heal.textMuted }}
                    >
                      Study Time
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 700,
                        color: theme.palette.heal.primary,
                      }}
                    >
                      {month.activeDays}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.heal.textMuted }}
                    >
                      Active Days
                    </Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {/* Legend */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            mt: 3,
            pt: 2,
            borderTop: `1px solid ${theme.palette.heal.border}`,
            justifyContent: "center",
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: theme.palette.heal.textMuted }}
          >
            Activity level:
          </Typography>
          {["Low", "Medium", "High", "Excellent"].map((level, idx) => (
            <Box
              key={level}
              sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: 1,
                  backgroundColor: getActivityColor((idx + 1) * 25, 100, theme),
                }}
              />
              <Typography
                variant="caption"
                sx={{ color: theme.palette.heal.textMuted }}
              >
                {level}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

export default AnalyticsStudyPlanner;
