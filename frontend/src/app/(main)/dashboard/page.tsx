"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid2 as Grid,
  LinearProgress,
  Chip,
  Button,
  IconButton,
  useTheme,
  Skeleton,
  Typography,
} from "@mui/material";
import { AccentBar } from "@/components/common";
import {
  School,
  Quiz,
  TrendingUp,
  Schedule,
  ArrowForward,
  PlayCircle,
  CheckCircle,
  EmojiEvents,
  Cancel,
  AccessTime,
} from "@mui/icons-material";
import Link from "next/link";
import { GuidedTour } from "@/components/onboarding";
import { dashboardTourSteps } from "@/components/onboarding/tours/dashboardTour";
import UpdatesFeed from "@/components/dashboard/UpdatesFeed";
import { NextTaskWidget } from "@/components/dashboard/NextTaskWidget";
import { CERTIFICATION_COLOR_MAP } from "@/constants/certificationColors";
import {
  useGetDashboardStatsQuery,
  useGetRecentCoursesQuery,
  useGetRecentActivityQuery,
} from "@/api/dashboardApi";
import { useUser } from "@/contexts/UserContext";
import { useAppSelector } from "@/store/hooks";
import { useHealer } from "@/contexts/HealerContext";

// Fallback colors for courses
const COURSE_COLORS = [
  "#2dd4a8", // Primary HEAL green
  "#3b82f6", // Blue
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#8b5cf6", // Purple
];

// Stats card configuration
const statsCardConfig = [
  {
    key: "coursesInProgress",
    title: "Courses in Progress",
    icon: School,
    color: "#2dd4a8",
    bgColor: "rgba(45, 212, 168, 0.15)",
    lightColor: "#0f9d7a",
    lightBgColor: "rgba(15, 157, 122, 0.12)",
    formatValue: (v: number) => String(v),
    formatSubtitle: () => "active learning",
  },
  {
    key: "questionsCompleted",
    title: "Questions Completed",
    icon: Quiz,
    color: "#22c55e",
    bgColor: "rgba(34, 197, 94, 0.15)",
    lightColor: "#16a34a",
    lightBgColor: "rgba(34, 197, 94, 0.12)",
    formatValue: (v: number) => String(v),
    formatSubtitle: (stats: {
      questionsCompleted: number;
      totalQuestions: number;
    }) =>
      stats.totalQuestions > 0
        ? `${Math.round((stats.questionsCompleted / stats.totalQuestions) * 100)}% of total`
        : "keep going!",
  },
  {
    key: "studyStreak",
    title: "Study Streak",
    icon: TrendingUp,
    color: "#f59e0b",
    bgColor: "rgba(245, 158, 11, 0.15)",
    lightColor: "#d97706",
    lightBgColor: "rgba(245, 158, 11, 0.12)",
    formatValue: (v: number) => String(v),
    formatSubtitle: () => "days in a row",
  },
  {
    key: "totalStudyTimeMinutes",
    title: "Time This Week",
    icon: Schedule,
    color: "#8b5cf6",
    bgColor: "rgba(139, 92, 246, 0.15)",
    lightColor: "#7c3aed",
    lightBgColor: "rgba(139, 92, 246, 0.12)",
    formatValue: (v: number) => {
      const hours = Math.floor(v / 60);
      const mins = v % 60;
      return hours > 0 ? `${hours}.${Math.round(mins / 6)}h` : `${mins}m`;
    },
    formatSubtitle: () => "total study time",
  },
];

// Icon map for activity types
const activityIconMap: Record<string, typeof CheckCircle> = {
  CheckCircle,
  XCircle: Cancel,
  Clock: AccessTime,
};

export default function DashboardPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [userName, setUserName] = useState("");
  const [isFirstLogin, setIsFirstLogin] = useState(false);

  // Get user ID from context
  const { userId, isLoading: userLoading } = useUser();

  // Healer AI chat trigger
  const { triggerFirstTimeOpen } = useHealer();

  // Fetch dashboard data using RTK Query hooks
  const { data: stats, isLoading: statsLoading } = useGetDashboardStatsQuery(
    userId ? { studentId: userId } : undefined,
    { skip: !userId }
  );

  const { data: recentCourses, isLoading: coursesLoading } =
    useGetRecentCoursesQuery(
      userId ? { studentId: userId, limit: 3 } : undefined,
      { skip: !userId }
    );

  const { data: recentActivity, isLoading: activityLoading } =
    useGetRecentActivityQuery(
      userId ? { studentId: userId, limit: 5 } : undefined,
      { skip: !userId }
    );

  // Get user from Redux store
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    if (user) {
      const firstName = user.firstName || user.email?.split("@")[0] || "there";
      setUserName(firstName);

      // Check if user was created recently (within last 5 minutes)
      if (user.createdAt) {
        const createdAt = new Date(user.createdAt);
        const now = new Date();
        const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
        setIsFirstLogin(diffMinutes < 5);
      }
    }
  }, [user]);

  const getGreeting = () => {
    if (isFirstLogin) {
      return {
        title: `Welcome to HEAL, ${userName}!`,
        subtitle:
          "Your journey to medical excellence starts here. Let's get you started with your first course!",
      };
    }

    const hour = new Date().getHours();
    let timeGreeting = "Welcome back";
    if (hour < 12) timeGreeting = "Good morning";
    else if (hour < 17) timeGreeting = "Good afternoon";
    else timeGreeting = "Good evening";

    return {
      title: `${timeGreeting}, ${userName}!`,
      subtitle:
        "Continue your medical education journey. You're making great progress!",
    };
  };

  const greeting = getGreeting();

  // Default stats for loading state
  const defaultStats = {
    coursesInProgress: 0,
    questionsCompleted: 0,
    totalQuestions: 0,
    studyStreak: 0,
    totalStudyTimeMinutes: 0,
    averageScore: 0,
    examsCompleted: 0,
  };

  const displayStats = stats || defaultStats;
  const isDataLoading = userLoading || statsLoading;

  return (
    <Box>
      {/* Guided Tour - triggers Healer AI chat on completion */}
      <GuidedTour
        steps={dashboardTourSteps}
        tourId="dashboard"
        onComplete={() => {
          // Scroll to the top of the dashboard page smoothly
          window.scrollTo({ top: 0, behavior: "smooth" });
          // Small delay to let the celebration animation finish
          setTimeout(() => {
            triggerFirstTimeOpen();
          }, 500);
        }}
      />

      {/* Header with Dynamic Greeting */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" fontWeight={700}>
          {greeting.title}
        </Typography>
        <AccentBar mt={1} mb={1.5} />
        <Typography variant="body1" color="text.secondary">
          {greeting.subtitle}
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }} data-tour="dashboard-stats">
        {statsCardConfig.map((stat, index) => {
          const Icon = stat.icon;
          const cardColor = isDark ? stat.color : stat.lightColor;
          const cardBgColor = isDark ? stat.bgColor : stat.lightBgColor;
          const value = displayStats[
            stat.key as keyof typeof displayStats
          ] as number;

          return (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card
                sx={{
                  height: "100%",
                  transition: "all 0.3s ease",
                  bgcolor: isDark
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(20px)",
                  border: "1px solid",
                  borderColor: isDark
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(15, 157, 122, 0.15)",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    borderColor: `${cardColor}50`,
                    boxShadow: `0 8px 25px ${cardColor}20`,
                  },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ color: theme.palette.heal.textMuted, mb: 0.5 }}
                      >
                        {stat.title}
                      </Typography>
                      {isDataLoading ? (
                        <Skeleton width={60} height={45} />
                      ) : (
                        <Typography
                          variant="h3"
                          fontWeight={700}
                          sx={{
                            mb: 0.5,
                            background: `linear-gradient(135deg, ${cardColor} 0%, ${isDark ? stat.color : stat.lightColor}90 100%)`,
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                          }}
                        >
                          {stat.formatValue(value)}
                        </Typography>
                      )}
                      <Typography
                        variant="caption"
                        sx={{ color: theme.palette.heal.textMuted }}
                      >
                        {stat.formatSubtitle(displayStats)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        bgcolor: cardBgColor,
                        width: 48,
                        height: 48,
                        borderRadius: 2.5,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid",
                        borderColor: `${cardColor}30`,
                      }}
                    >
                      <Icon sx={{ color: cardColor, fontSize: 24 }} />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Next Task from Study Planner */}
      <Box sx={{ mb: 3 }}>
        <NextTaskWidget />
      </Box>

      {/* Main Content Grid - Continue Learning + Updates Feed */}
      <Grid container spacing={3}>
        {/* Continue Learning Section */}
        <Grid size={{ xs: 12, md: 8 }} data-tour="continue-learning">
          <Card
            sx={{
              height: "100%",
              bgcolor: isDark
                ? "rgba(255, 255, 255, 0.05)"
                : "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(20px)",
              border: "1px solid",
              borderColor: isDark
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(15, 157, 122, 0.15)",
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 3,
                }}
              >
                <Typography variant="h6" fontWeight={600}>
                  Continue Learning
                </Typography>
                <Button
                  component={Link}
                  href="/courses"
                  endIcon={<ArrowForward />}
                  sx={{
                    color: theme.palette.heal.primary,
                    "&:hover": {
                      bgcolor: theme.palette.heal.primarySubtle,
                    },
                  }}
                >
                  View All
                </Button>
              </Box>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {coursesLoading ? (
                  // Loading skeletons
                  Array.from({ length: 2 }).map((_, index) => (
                    <Skeleton
                      key={index}
                      variant="rectangular"
                      height={100}
                      sx={{ borderRadius: 3 }}
                    />
                  ))
                ) : recentCourses && recentCourses.length > 0 ? (
                  recentCourses.map((course, index) => {
                    const courseColor =
                      CERTIFICATION_COLOR_MAP[course.title] ||
                      course.color ||
                      COURSE_COLORS[index % COURSE_COLORS.length];
                    return (
                      <Box
                        key={course.id}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          border: "1px solid",
                          borderColor: theme.palette.heal.border,
                          bgcolor: isDark
                            ? "rgba(255, 255, 255, 0.03)"
                            : "rgba(255, 255, 255, 0.5)",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            bgcolor: isDark
                              ? "rgba(255, 255, 255, 0.06)"
                              : "rgba(255, 255, 255, 0.8)",
                            borderColor: `${courseColor}50`,
                            transform: "translateX(4px)",
                          },
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            mb: 1.5,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Box
                              sx={{
                                background: `linear-gradient(135deg, ${courseColor} 0%, ${courseColor}CC 100%)`,
                                width: 44,
                                height: 44,
                                borderRadius: 2.5,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: `0 4px 15px ${courseColor}40`,
                              }}
                            >
                              <School sx={{ color: "#fff", fontSize: 22 }} />
                            </Box>
                            <Box>
                              <Typography variant="subtitle1" fontWeight={600}>
                                {course.title}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{ color: theme.palette.heal.textMuted }}
                              >
                                {course.completedChapters}/
                                {course.totalChapters} chapters
                                {course.lastAccessedAt && (
                                  <>
                                    {" "}
                                    &bull; Last accessed{" "}
                                    {new Date(
                                      course.lastAccessedAt
                                    ).toLocaleDateString()}
                                  </>
                                )}
                              </Typography>
                            </Box>
                          </Box>
                          <IconButton
                            component={Link}
                            href={`/courses/${course.id}`}
                            sx={{
                              background: `linear-gradient(135deg, ${courseColor} 0%, ${courseColor}CC 100%)`,
                              color: "#fff",
                              width: 40,
                              height: 40,
                              transition: "all 0.3s ease",
                              "&:hover": {
                                boxShadow: `0 0 20px ${courseColor}60`,
                                transform: "scale(1.05)",
                              },
                            }}
                          >
                            <PlayCircle fontSize="small" />
                          </IconButton>
                        </Box>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 2 }}
                        >
                          <LinearProgress
                            variant="determinate"
                            value={course.progress}
                            sx={{
                              flex: 1,
                              height: 6,
                              borderRadius: 3,
                              bgcolor: isDark
                                ? "rgba(255, 255, 255, 0.1)"
                                : `${courseColor}15`,
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 3,
                                background: `linear-gradient(90deg, ${courseColor} 0%, ${courseColor}CC 100%)`,
                              },
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              minWidth: 40,
                              color: theme.palette.heal.textMuted,
                              fontWeight: 500,
                            }}
                          >
                            {course.progress}%
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })
                ) : (
                  // Empty state
                  <Box
                    sx={{
                      p: 4,
                      textAlign: "center",
                      borderRadius: 3,
                      border: "1px dashed",
                      borderColor: theme.palette.heal.border,
                    }}
                  >
                    <School
                      sx={{
                        fontSize: 48,
                        color: theme.palette.heal.textMuted,
                        mb: 2,
                      }}
                    />
                    <Typography variant="body1" color="text.secondary">
                      No courses in progress yet.
                    </Typography>
                    <Button
                      component={Link}
                      href="/courses"
                      variant="outlined"
                      sx={{ mt: 2 }}
                    >
                      Browse Courses
                    </Button>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Updates Feed Section */}
        <Grid size={{ xs: 12, md: 4 }}>
          <UpdatesFeed />
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }} data-tour="quick-actions">
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Button
              component={Link}
              href="/exams"
              fullWidth
              variant="outlined"
              startIcon={<Quiz />}
              sx={{
                py: 2,
                justifyContent: "flex-start",
                borderColor: theme.palette.heal.border,
                color: theme.palette.heal.textSecondary,
                bgcolor: isDark
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(255, 255, 255, 0.5)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: theme.palette.heal.primary,
                  bgcolor: theme.palette.heal.primarySubtle,
                  color: theme.palette.heal.primary,
                  transform: "translateY(-2px)",
                },
              }}
            >
              Start Practice Exam
            </Button>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Button
              component={Link}
              href="/flashcards"
              fullWidth
              variant="outlined"
              startIcon={<School />}
              sx={{
                py: 2,
                justifyContent: "flex-start",
                borderColor: theme.palette.heal.border,
                color: theme.palette.heal.textSecondary,
                bgcolor: isDark
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(255, 255, 255, 0.5)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: theme.palette.heal.primary,
                  bgcolor: theme.palette.heal.primarySubtle,
                  color: theme.palette.heal.primary,
                  transform: "translateY(-2px)",
                },
              }}
            >
              Review Flashcards
            </Button>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Button
              component={Link}
              href="/courses"
              fullWidth
              variant="outlined"
              startIcon={<PlayCircle />}
              sx={{
                py: 2,
                justifyContent: "flex-start",
                borderColor: theme.palette.heal.border,
                color: theme.palette.heal.textSecondary,
                bgcolor: isDark
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(255, 255, 255, 0.5)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: theme.palette.heal.primary,
                  bgcolor: theme.palette.heal.primarySubtle,
                  color: theme.palette.heal.primary,
                  transform: "translateY(-2px)",
                },
              }}
            >
              Browse Courses
            </Button>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Button
              component={Link}
              href="/analytics"
              fullWidth
              variant="outlined"
              startIcon={<TrendingUp />}
              sx={{
                py: 2,
                justifyContent: "flex-start",
                borderColor: theme.palette.heal.border,
                color: theme.palette.heal.textSecondary,
                bgcolor: isDark
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(255, 255, 255, 0.5)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: theme.palette.heal.primary,
                  bgcolor: theme.palette.heal.primarySubtle,
                  color: theme.palette.heal.primary,
                  transform: "translateY(-2px)",
                },
              }}
            >
              View Analytics
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Recent Activity */}
      <Box sx={{ mt: 4 }} data-tour="recent-activity">
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Recent Activity
        </Typography>
        <Card
          sx={{
            bgcolor: isDark
              ? "rgba(255, 255, 255, 0.05)"
              : "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(20px)",
            border: "1px solid",
            borderColor: isDark
              ? "rgba(255, 255, 255, 0.1)"
              : "rgba(15, 157, 122, 0.15)",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              {activityLoading ? (
                // Loading skeletons
                Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton
                    key={index}
                    variant="rectangular"
                    height={60}
                    sx={{ borderRadius: 2 }}
                  />
                ))
              ) : recentActivity && recentActivity.length > 0 ? (
                recentActivity.map((activity) => {
                  const Icon = activityIconMap[activity.icon] || CheckCircle;
                  return (
                    <Box
                      key={activity.id}
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 2,
                        p: 1.5,
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&:hover": {
                          bgcolor: isDark
                            ? "rgba(255, 255, 255, 0.03)"
                            : "rgba(255, 255, 255, 0.5)",
                        },
                      }}
                    >
                      <Box
                        sx={{
                          bgcolor: `${activity.color}20`,
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1px solid",
                          borderColor: `${activity.color}30`,
                        }}
                      >
                        <Icon sx={{ color: activity.color, fontSize: 20 }} />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={500}>
                          {activity.title}
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mt: 0.5,
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ color: theme.palette.heal.textMuted }}
                          >
                            {new Date(activity.timestamp).toLocaleString()}
                          </Typography>
                          {activity.score !== undefined &&
                            activity.maxScore && (
                              <Chip
                                label={`${Math.round((activity.score / activity.maxScore) * 100)}%`}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: "0.7rem",
                                  bgcolor: isDark
                                    ? "rgba(34, 197, 94, 0.2)"
                                    : "rgba(34, 197, 94, 0.15)",
                                  color: "#22c55e",
                                  fontWeight: 600,
                                  border: "1px solid rgba(34, 197, 94, 0.3)",
                                }}
                              />
                            )}
                        </Box>
                      </Box>
                    </Box>
                  );
                })
              ) : (
                // Empty state
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <EmojiEvents
                    sx={{
                      fontSize: 48,
                      color: theme.palette.heal.textMuted,
                      mb: 2,
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    No recent activity yet. Start learning to see your progress
                    here!
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
