"use client";

import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  useTheme,
  Skeleton,
} from "@mui/material";
import {
  QuestionAnswer as FileQuestion,
  Layers,
  PlayCircle,
  AccessTime as Clock,
  ArrowForward,
  PlayCircleOutline,
  Refresh,
} from "@mui/icons-material";
import { format, parseISO, startOfDay } from "date-fns";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useStudyPlannerStore,
  useTodaysTasks,
  useOverdueTasks,
} from "@/features/study-planner/store/studyPlannerStore";
import { resolveTaskRoute, getCtaMode } from "@/features/study-planner/utils/taskNavigation";
import type { Task, TaskType } from "@/features/study-planner/types";

const TaskIcon: React.FC<{ type: TaskType; sx?: object }> = ({ type, sx }) => {
  const icons: Record<string, React.ComponentType<{ sx?: object }>> = {
    questions: FileQuestion,
    flashcards: Layers,
    video: PlayCircle,
    "focus-time": Clock,
    custom: Clock,
  };
  const IconComponent = icons[type] || Clock;
  return <IconComponent sx={sx} />;
};

/**
 * Picks the single most relevant "next" task to surface on the dashboard.
 * Priority: in-progress > overdue > today scheduled > nearest future scheduled
 */
function pickNextTask(todayTasks: Task[], overdueTasks: Task[], allTasks: Task[]): Task | null {
  // 1. Any in-progress task (earliest first)
  const inProgress = todayTasks.filter((t) => t.status === "in-progress");
  if (inProgress.length) return inProgress[0];

  // 2. Any overdue task (most recent date first — closest to today)
  const sortedOverdue = [...overdueTasks].sort((a, b) => b.date.localeCompare(a.date));
  if (sortedOverdue.length) return sortedOverdue[0];

  // 3. Today's scheduled tasks
  const todayScheduled = todayTasks.filter((t) => t.status === "scheduled");
  if (todayScheduled.length) return todayScheduled[0];

  // 4. Nearest future scheduled task
  const today = format(startOfDay(new Date()), "yyyy-MM-dd");
  const futureScheduled = allTasks
    .filter((t) => t.date > today && (t.status === "scheduled" || t.status === "in-progress"))
    .sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
  if (futureScheduled.length) return futureScheduled[0];

  return null;
}

export const NextTaskWidget: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const router = useRouter();

  const tasks = useStudyPlannerStore((state) => state.tasks);
  const hasExistingPlan = useStudyPlannerStore((state) => state.hasExistingPlan);
  const todayTasks = useTodaysTasks();
  const overdueTasks = useOverdueTasks();

  const nextTask = React.useMemo(
    () => pickNextTask(todayTasks, overdueTasks, tasks),
    [todayTasks, overdueTasks, tasks]
  );

  // Don't render if no study plan exists or no actionable task
  if (!hasExistingPlan || !nextTask) return null;

  const route = resolveTaskRoute(nextTask);
  const ctaMode = getCtaMode(nextTask);
  const isOverdue = nextTask.status === "overdue" || ctaMode === "redo";
  const isToday = nextTask.date === format(startOfDay(new Date()), "yyyy-MM-dd");

  const CtaIcon = ctaMode === "redo" ? Refresh : PlayCircleOutline;

  const ctaLabel = ctaMode === "redo"
    ? "Redo this task"
    : isToday
      ? "Continue your task"
      : "Start your next task";

  const accentColor = isOverdue ? "#f59e0b" : "#2dd4a8";
  const accentBg = isOverdue ? "rgba(245,158,11,0.12)" : "rgba(45,212,168,0.12)";
  const accentBorder = isOverdue ? "rgba(245,158,11,0.3)" : "rgba(45,212,168,0.3)";
  const accentGlow = isOverdue ? "rgba(245,158,11,0.2)" : "rgba(45,212,168,0.2)";

  const handleNavigate = () => {
    if (route) router.push(route);
  };

  return (
    <Card
      sx={{
        bgcolor: isDark
          ? "rgba(13, 61, 45, 0.6)"
          : "rgba(240, 253, 244, 0.85)",
        backdropFilter: "blur(20px)",
        border: "1px solid",
        borderColor: isDark ? accentBorder : "rgba(15, 157, 122, 0.2)",
        borderRadius: 3,
        overflow: "hidden",
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: accentColor + "60",
          boxShadow: `0 8px 32px ${accentGlow}`,
        },
      }}
    >
      <CardContent sx={{ p: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "stretch",
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          {/* Left: Task Info */}
          <Box
            sx={{
              flex: 1,
              p: { xs: 2.5, sm: 3 },
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            {/* Header */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: accentBg,
                  border: `1px solid ${accentBorder}`,
                  display: "flex",
                  flexShrink: 0,
                }}
              >
                <TaskIcon type={nextTask.type} sx={{ fontSize: 22, color: accentColor }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  sx={{
                    color: isDark ? "#f1f5f9" : "text.primary",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {nextTask.title}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                  <Typography
                    variant="caption"
                    sx={{ color: isDark ? "#94a3b8" : "text.secondary" }}
                  >
                    {isToday ? "Today" : format(parseISO(nextTask.date), "MMM d")}
                    {" · "}{nextTask.time}
                    {" · "}{nextTask.estimatedMinutes} min
                  </Typography>
                  {isOverdue && (
                    <Chip
                      label="Overdue"
                      size="small"
                      sx={{
                        height: 18,
                        fontSize: 10,
                        fontWeight: 600,
                        bgcolor: "rgba(245,158,11,0.15)",
                        color: "#f59e0b",
                        border: "1px solid rgba(245,158,11,0.3)",
                      }}
                    />
                  )}
                </Box>
              </Box>
            </Box>

            {/* CTA Row */}
            <Box
              onClick={route ? handleNavigate : undefined}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                p: 2,
                borderRadius: 2,
                bgcolor: accentBg,
                border: `1px solid ${accentBorder}`,
                cursor: route ? "pointer" : "default",
                transition: "all 0.2s ease",
                "&:hover": route
                  ? {
                      transform: "scale(1.015)",
                      boxShadow: `0 4px 16px ${accentGlow}`,
                    }
                  : {},
              }}
            >
              <CtaIcon sx={{ fontSize: 24, color: accentColor, flexShrink: 0 }} />
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ flex: 1, color: accentColor }}
              >
                {ctaLabel}
              </Typography>
              {route && (
                <IconButton
                  size="small"
                  onClick={handleNavigate}
                  sx={{
                    bgcolor: accentColor,
                    color: "#fff",
                    width: 32,
                    height: 32,
                    "&:hover": {
                      bgcolor: isDark ? accentColor : accentColor + "cc",
                      boxShadow: `0 0 12px ${accentGlow}`,
                    },
                  }}
                >
                  <ArrowForward sx={{ fontSize: 16 }} />
                </IconButton>
              )}
            </Box>
          </Box>

          {/* Right: View in Planner link */}
          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              px: 2,
              borderLeft: "1px solid",
              borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              minWidth: 100,
            }}
          >
            <Typography
              component={Link}
              href="/study-planner"
              variant="caption"
              sx={{
                color: isDark ? "#64748b" : "text.disabled",
                textDecoration: "none",
                fontWeight: 600,
                whiteSpace: "nowrap",
                transition: "color 0.2s",
                "&:hover": {
                  color: accentColor,
                },
              }}
            >
              View in Planner →
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
