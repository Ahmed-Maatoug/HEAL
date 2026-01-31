"use client";

import React, { useMemo } from "react";
import { format, isToday, startOfDay, isBefore, isSameDay } from "date-fns";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  useTheme,
} from "@mui/material";
import {
  Add as Plus,
  WbSunny as Sun,
  Coffee,
  GpsFixed as Target,
} from "@mui/icons-material";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { TaskCard } from "./TaskCard";
import { formatTime } from "../../utils";
import type { Task } from "../../types";

export const DayView: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const { dashboard, tasks, openTaskModal } = useStudyPlannerStore();

  const dateStr = format(dashboard.currentDate, "yyyy-MM-dd");

  // Apply filters
  let dayTasks = tasks.filter((task) => task.date === dateStr);

  // Apply search filter
  if (dashboard.searchQuery) {
    const query = dashboard.searchQuery.toLowerCase();
    dayTasks = dayTasks.filter((task) =>
      task.title.toLowerCase().includes(query)
    );
  }

  // Apply status filter
  if (dashboard.statusFilter !== "all") {
    dayTasks = dayTasks.filter(
      (task) => task.status === dashboard.statusFilter
    );
  }

  // Apply type filter
  if (dashboard.typeFilter !== "all") {
    dayTasks = dayTasks.filter((task) => task.type === dashboard.typeFilter);
  }

  dayTasks = dayTasks.sort((a, b) => a.order - b.order);

  const completedTasks = dayTasks.filter((task) => task.status === "completed");
  const pendingTasks = dayTasks.filter((task) => task.status !== "completed");

  // Calculate the "up next" task - the next upcoming task that hasn't started yet
  const upNextTaskId = useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    // Helper to convert time string to minutes
    const getTimeInMinutes = (timeStr: string) => {
      if (!timeStr) return 540; // Default to 9 AM
      const [hours, minutes] = timeStr.split(":").map(Number);
      return hours * 60 + (minutes || 0);
    };

    // Find all tasks that are:
    // 1. Not completed or skipped
    // 2. Today or in the future
    // 3. If today, start time >= current time
    const upcomingTasks = tasks
      .filter((task) => {
        if (task.status === "completed" || task.status === "skipped") return false;

        const taskDate = startOfDay(new Date(task.date));

        // Past date
        if (isBefore(taskDate, today)) return false;

        // Today but past time
        if (isSameDay(taskDate, today)) {
          const taskMinutes = getTimeInMinutes(task.time);
          if (taskMinutes < currentMinutes) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Sort by date first, then by time
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) return dateCompare;
        return getTimeInMinutes(a.time) - getTimeInMinutes(b.time);
      });

    return upcomingTasks.length > 0 ? upcomingTasks[0].id : null;
  }, [tasks]);

  const totalMinutes = dayTasks.reduce(
    (sum, task) => sum + task.estimatedMinutes,
    0
  );
  const completedMinutes = completedTasks.reduce(
    (sum, task) => sum + (task.actualMinutes || task.estimatedMinutes),
    0
  );

  const progressPercent =
    dayTasks.length > 0
      ? Math.round((completedTasks.length / dayTasks.length) * 100)
      : 0;

  const handleAddTask = () => {
    openTaskModal("create", {
      type: "questions",
      date: dateStr,
      mode: "tutor",
      questionCount: 40,
      subjects: [],
      systems: [],
    });
  };

  return (
    <Box
      sx={{
        display: "flex",
        gap: 0,
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
      }}
    >
      {/* Main Content */}
      <Box
        sx={{ flex: 1, display: "flex", flexDirection: "column", px: 3, py: 2 }}
      >
        {/* Day Summary Card */}
        <Card sx={{ mb: 3, borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 3,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: isToday(dashboard.currentDate)
                      ? isDark
                        ? "#2dd4a8"
                        : "#0056D2"
                      : isDark
                        ? "rgba(255,255,255,0.1)"
                        : "grey.100",
                    color: isToday(dashboard.currentDate)
                      ? "white"
                      : "text.secondary",
                  }}
                >
                  <Sun />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {isToday(dashboard.currentDate)
                      ? "Today"
                      : format(dashboard.currentDate, "EEEE")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {format(dashboard.currentDate, "MMMM d, yyyy")}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 4 }}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h5" fontWeight={700}>
                    {dayTasks.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total Tasks
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{ color: "success.main" }}
                  >
                    {completedTasks.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Completed
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{ color: isDark ? "#2dd4a8" : "#0056D2" }}
                  >
                    {formatTime(totalMinutes)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Study Time
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Progress Bar */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Daily Progress
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {progressPercent}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={progressPercent}
                sx={{ height: 10, borderRadius: 5 }}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Tasks List */}
        <Box
          sx={{
            flex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              Today&apos;s Tasks
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<Plus />}
              onClick={handleAddTask}
              sx={{
                textTransform: "none",
                bgcolor: isDark ? "#2dd4a8" : "#0f9d7a",
                "&:hover": { bgcolor: isDark ? "#1fa88a" : "#0d8a6b" },
              }}
            >
              Add Task
            </Button>
          </Box>

          <Box sx={{ flex: 1, overflow: "auto" }}>
            {dayTasks.length === 0 ? (
              <Card
                sx={{
                  border: 2,
                  borderStyle: "dashed",
                  borderColor: "divider",
                  bgcolor: isDark ? "rgba(255,255,255,0.02)" : "grey.50",
                }}
              >
                <CardContent sx={{ p: 4, textAlign: "center" }}>
                  <Coffee
                    sx={{ fontSize: 48, color: "text.disabled", mb: 2 }}
                  />
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ mb: 1 }}
                  >
                    No tasks for today
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Take a break or add some tasks to get started
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<Plus />}
                    onClick={handleAddTask}
                  >
                    Add Your First Task
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {dayTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    draggable
                    isUpNext={task.id === upNextTaskId}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {/* Sidebar Stats */}
      <Box
        sx={{ width: 320, display: "flex", flexDirection: "column", gap: 2 }}
      >
        {/* Quick Stats */}
        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={600}
              sx={{ mb: 2, display: "block" }}
            >
              Today&apos;s Goals
            </Typography>
            {dayTasks.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {/* Questions Goal */}
                {dayTasks.some((t) => t.type === "questions") && (
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Questions
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {dayTasks
                          .filter((t) => t.type === "questions")
                          .reduce(
                            (sum, t) =>
                              sum +
                              (t.type === "questions"
                                ? t.metadata.questionCount
                                : 0),
                            0
                          )}{" "}
                        Qs
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={
                        (dayTasks.filter(
                          (t) =>
                            t.type === "questions" && t.status === "completed"
                        ).length /
                          dayTasks.filter((t) => t.type === "questions")
                            .length) *
                        100
                      }
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        bgcolor: "rgba(147, 51, 234, 0.1)",
                        "& .MuiLinearProgress-bar": { bgcolor: "#8b5cf6" },
                      }}
                    />
                  </Box>
                )}

                {/* Flashcards Goal */}
                {dayTasks.some((t) => t.type === "flashcards") && (
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Flashcards
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {dayTasks
                          .filter((t) => t.type === "flashcards")
                          .reduce(
                            (sum, t) =>
                              sum +
                              (t.type === "flashcards"
                                ? t.metadata.cardCount
                                : 0),
                            0
                          )}{" "}
                        Cards
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={
                        (dayTasks.filter(
                          (t) =>
                            t.type === "flashcards" && t.status === "completed"
                        ).length /
                          dayTasks.filter((t) => t.type === "flashcards")
                            .length) *
                        100
                      }
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        bgcolor: "rgba(249, 115, 22, 0.1)",
                        "& .MuiLinearProgress-bar": { bgcolor: "#f97316" },
                      }}
                    />
                  </Box>
                )}
              </Box>
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textAlign: "center", py: 2 }}
              >
                No goals set for today
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card
          sx={{
            borderRadius: 2,
            background: isDark
              ? "linear-gradient(135deg, rgba(45, 212, 168, 0.1) 0%, rgba(45, 212, 168, 0.05) 100%)"
              : "linear-gradient(135deg, #eff6ff 0%, #eef2ff 100%)",
            border: 1,
            borderColor: isDark ? "rgba(45, 212, 168, 0.2)" : "#bfdbfe",
          }}
        >
          <CardContent sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 1.5,
                  bgcolor: isDark ? "rgba(45, 212, 168, 0.2)" : "#dbeafe",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Target
                  sx={{
                    fontSize: 16,
                    color: isDark ? "#2dd4a8" : "#2563eb",
                  }}
                />
              </Box>
              <Box>
                <Typography
                  variant="subtitle2"
                  fontWeight={600}
                  sx={{ mb: 0.5 }}
                >
                  Pro Tip
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Complete your most challenging tasks when your energy is
                  highest, usually in the morning.
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};
