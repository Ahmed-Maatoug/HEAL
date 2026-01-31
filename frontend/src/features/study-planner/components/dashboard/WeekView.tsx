"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  format,
  startOfWeek,
  addDays,
  isToday,
  isBefore,
  startOfDay,
  isSameDay,
} from "date-fns";
import { Box, Typography, useTheme, Snackbar, Alert, Button } from "@mui/material";
import { Warning as WarningIcon } from "@mui/icons-material";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragMoveEvent,
  DragOverEvent,
  useDroppable,
  pointerWithin,
  MouseSensor,
  TouchSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { TaskCard } from "./TaskCard";
import { AddTaskButton } from "./AddTaskButton";
import type { Task, TaskType } from "../../types";

// Task type accent colors for drag overlay
const TASK_TYPE_ACCENT_COLORS: Record<TaskType, string> = {
  questions: "#8b5cf6",
  flashcards: "#f97316",
  video: "#3b82f6",
  "focus-time": "#06b6d4",
  custom: "#6b7280",
};

const getTaskAccentColor = (type: TaskType): string =>
  TASK_TYPE_ACCENT_COLORS[type] || "#10b981";

const getTimeInMinutes = (timeStr: string) => {
  if (!timeStr) return 540;
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + (minutes || 0);
};

const HOUR_HEIGHT = 48; // Compact view - shows ~25% more hours on screen
const SWIPE_THRESHOLD = 150; // Minimum drag distance (in pixels) to trigger week navigation

// Sortable wrapper for TaskCard
interface SortableTaskCardProps {
  task: Task;
  gridMode?: boolean;
  mini?: boolean;
  isUpNext?: boolean;
}

const SortableTaskCard: React.FC<SortableTaskCardProps> = React.memo(({
  task,
  gridMode = false,
  mini = false,
  isUpNext = false,
}) => {
  // Check if task is in the past
  const now = new Date();
  const today = startOfDay(now);
  const taskDate = startOfDay(new Date(task.date));

  // Task is past if:
  // 1. Task date is before today, OR
  // 2. Task is today but start time is before current time
  const isPastTask = (() => {
    if (isBefore(taskDate, today)) {
      return true; // Task is on a past day
    }

    if (isSameDay(taskDate, now)) {
      // Task is today - check if start time is before current hour
      const taskStartMinutes = getTimeInMinutes(task.time);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      return taskStartMinutes < nowMinutes;
    }

    return false; // Task is in the future
  })();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: isPastTask, // Disable dragging for past tasks
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? "none" : (transition || "transform 150ms ease"),
    opacity: isDragging ? 0.3 : 1,
    cursor: isPastTask ? "not-allowed" : isDragging ? "grabbing" : "grab",
    height: "100%",
    width: "100%",
    pointerEvents: isDragging ? "none" : "auto",
  };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...(isPastTask ? {} : listeners)} // Only attach listeners if not past
    >
      <TaskCard task={task} gridMode={gridMode} mini={mini} isUpNext={isUpNext} />
    </Box>
  );
});

// Day column component
interface DayColumnProps {
  day: Date;
  tasks: Task[];
  isDark: boolean;
  onAddTask: (day: Date) => void;
  columnWidth: number;
  isActiveDropTarget: boolean;
  now: Date; // Current time for dynamic past area styling
  showAddButton: boolean; // Only show for current visible week
  upNextTaskId: string | null; // ID of the next upcoming task
}

const DayColumn: React.FC<DayColumnProps> = React.memo(({
  day,
  tasks,
  isDark,
  onAddTask,
  columnWidth,
  isActiveDropTarget,
  now,
  showAddButton,
  upNextTaskId,
}) => {
  const today = startOfDay(new Date());
  const isPast = isBefore(startOfDay(day), today);
  const dateStr = format(day, "yyyy-MM-dd");

  const { setNodeRef } = useDroppable({
    id: dateStr,
    disabled: false,
  });

  // Simple layout - all tasks full width, sorted by time
  // Tasks are displayed at their scheduled time without overlap adjustment
  const calculateLayout = (tasks: Task[]) => {
    if (tasks.length === 0) return [];

    // Sort by start time, then by order for consistent display
    const sortedTasks = [...tasks].sort((a, b) => {
      const timeDiff = getTimeInMinutes(a.time) - getTimeInMinutes(b.time);
      if (timeDiff !== 0) return timeDiff;
      return (a.order || 0) - (b.order || 0);
    });

    // All tasks get full width - no side-by-side layout
    return sortedTasks.map((task) => ({
      ...task,
      left: 0,
      width: 100,
    }));
  };

  const layoutTasks = calculateLayout(tasks);

  return (
    <Box
      sx={{
        width: columnWidth,
        minWidth: columnWidth,
        flexShrink: 0,
        flexGrow: 1, // Allow columns to grow to fill available space
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        position: "relative",
        outline:
          isActiveDropTarget && !isPast
            ? `2px solid ${isDark ? "#2dd4a8" : "#0056D2"}`
            : "none",
        outlineOffset: "-2px",
        transition: "outline 0.15s",
      }}
      data-date={dateStr}
    >
      {/* Header */}
      <Box
        sx={{
          px: 1,
          py: 1.5,
          textAlign: "center",
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: isPast
            ? isDark
              ? "rgba(0, 0, 0, 0.3)"
              : "rgba(0, 0, 0, 0.06)"
            : isToday(day)
              ? isDark
                ? "rgba(45, 212, 168, 0.15)"
                : "rgba(0, 86, 210, 0.08)"
              : isDark
                ? "rgba(22, 28, 36, 0.98)"
                : "background.paper",
          position: "sticky",
          top: 0,
          zIndex: 10,
          height: 110,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          borderTop: 1,
          borderTopColor: "divider",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: isPast ? "text.disabled" : "text.secondary",
            textTransform: "uppercase",
            fontSize: { xs: 10, sm: 11, md: 12 },
          }}
        >
          {format(day, "EEE")}
        </Typography>
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            mt: 0.5,
            fontSize: { xs: 16, sm: 18, md: 20 },
            color: isPast
              ? "text.disabled"
              : isToday(day)
                ? isDark
                  ? "#2dd4a8"
                  : "#0056D2"
                : "text.primary",
          }}
        >
          {format(day, "d")}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: isPast ? "text.disabled" : "text.secondary",
            fontSize: { xs: 9, sm: 10 },
          }}
        >
          {format(day, "MMM")}
        </Typography>
      </Box>

      {/* Grid Content Container */}
      <Box
        ref={setNodeRef}
        sx={{
          position: "relative",
          width: "100%",
          height: HOUR_HEIGHT * 24 + 1, // Full 24 hours + 1px for closing line
          opacity: isPast ? 0.6 : 1,
          borderRight: 1,
          borderColor: "divider",
          bgcolor: isPast
            ? isDark
              ? "rgba(0, 0, 0, 0.35)"
              : "rgba(0, 0, 0, 0.08)"
            : isToday(day)
              ? isDark
                ? "rgba(45, 212, 168, 0.08)"
                : "rgba(0, 86, 210, 0.04)"
              : "transparent",
          backgroundImage: isPast
            ? `repeating-linear-gradient(45deg, transparent, transparent 10px, ${isDark ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.03)"} 10px, ${isDark ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.03)"} 20px)`
            : "none",
        }}
      >
        {/* Hour Grid Lines */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          {Array.from({ length: 24 }, (_, i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                top: i * HOUR_HEIGHT,
                left: 0,
                right: 0,
                height: "1px",
                bgcolor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
              }}
            />
          ))}
          {/* Closing line at 12 AM (end of day) */}
          <Box
            sx={{
              position: "absolute",
              top: 24 * HOUR_HEIGHT,
              left: 0,
              right: 0,
              height: "1px",
              bgcolor: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)",
            }}
          />
        </Box>

        {/* Past time overlay - shows striped background up to current hour on today */}
        {isToday(day) && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: ((now.getHours() * 60 + now.getMinutes()) / 60) * HOUR_HEIGHT,
              zIndex: 1,
              pointerEvents: "none",
              bgcolor: isDark ? "rgba(0, 0, 0, 0.35)" : "rgba(0, 0, 0, 0.08)",
              backgroundImage: `repeating-linear-gradient(
                45deg,
                transparent,
                transparent 10px,
                ${isDark ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.03)"} 10px,
                ${isDark ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.03)"} 20px
              )`,
            }}
          />
        )}

        {/* Clickable area for adding tasks */}
        <Box
          onDoubleClick={() => !isPast && onAddTask(day)}
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            cursor: "default",
            zIndex: 1,
          }}
        />

        {/* Tasks Container (Absolute) */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            p: 0.5,
          }}
        >
          {layoutTasks.map((lt) => {
            const startMinutes = getTimeInMinutes(lt.time);
            const duration = lt.estimatedMinutes || 60;
            const isMini = (lt.width / 100) * columnWidth < 70;

            // Clamp visual height to 11 PM boundary (23:00)
            const maxDuration = Math.max(0, 23 * 60 - startMinutes);
            const clampedDuration = Math.min(duration, maxDuration);

            // Extract only Task properties (exclude layout props)
            const { left, width, ...taskProps } = lt;

            return (
              <Box
                key={lt.id}
                sx={{
                  position: "absolute",
                  top: (startMinutes / 60) * HOUR_HEIGHT,
                  left: `${left}%`,
                  width: `${width}%`,
                  height: (clampedDuration / 60) * HOUR_HEIGHT,
                  zIndex: 2,
                  boxSizing: "border-box",
                  p: 0.25,
                  // GPU acceleration for smoother rendering
                  willChange: "transform",
                  transform: "translateZ(0)",
                }}
              >
                <SortableTaskCard
                  task={taskProps as Task}
                  gridMode={true}
                  mini={isMini}
                  isUpNext={lt.id === upNextTaskId}
                />
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Add Task Button at Bottom - only for current visible week, non-past days */}
      {showAddButton && !isPast && (
        <Box
          sx={{
            height: HOUR_HEIGHT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 1.5,
            bgcolor: "transparent",
          }}
        >
          <AddTaskButton
            onClick={() => onAddTask(day)}
            compact
            fullWidth
          />
        </Box>
      )}
    </Box>
  );
});

export const WeekView: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {
    dashboard,
    tasks,
    sidebarCollapsed,
    openTaskModal,
    setCurrentDate,
    navigateDate,
    reorderTasks,
    moveTaskToDate,
    updateTask,
    commitDragChanges,
    normalizeTasksToHours,
  } = useStudyPlannerStore();

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showPastDayAlert, setShowPastDayAlert] = useState(false);
  const [showPastTimeAlert, setShowPastTimeAlert] = useState(false);
  const [columnWidth, setColumnWidth] = useState(0);
  const [activeDropColumn, setActiveDropColumn] = useState<string | null>(null);

  // Temporary tasks state for real-time drag updates
  const [tempTasks, setTempTasks] = useState<Task[]>([]);
  // Original tasks at drag start (for comparison when committing)
  const [originalTasksAtDragStart, setOriginalTasksAtDragStart] = useState<Task[]>([]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingScroll = useRef(false);
  const scrollStartX = useRef(0);
  const scrollStartScrollLeft = useRef(0);
  const lastJumpTime = useRef<number>(0);
  // Track current drag position for real-time preview
  const currentDragMinutes = useRef<number>(0);
  const currentDragDate = useRef<string | null>(null);
  // Vertical scroll navigation on empty cells
  const isDraggingVertical = useRef(false);
  const scrollStartY = useRef(0);
  const scrollStartScrollTop = useRef(0);
  // Throttle for real-time position preview updates
  const lastTempUpdateTime = useRef<number>(0);
  const TEMP_UPDATE_THROTTLE = 16; // ms - ~60fps for smooth drag

  const sensors = useSensors(
    useSensor(MouseSensor, {
      // Quick activation for responsive drag, scroll handled separately
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 100, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Always render 21 days (3 weeks: 1 before + current + 1 after) for smooth scroll preview
  // This allows real-time horizontal scrolling while keeping performance good
  const weekStart = startOfWeek(dashboard.currentDate, { weekStartsOn: 1 }); // Start from Monday
  const extendedDays: Date[] = [];
  const WEEKS_BEFORE = 1;
  const WEEKS_AFTER = 1;
  for (let i = -WEEKS_BEFORE * 7; i < (WEEKS_AFTER + 1) * 7; i++) {
    extendedDays.push(addDays(weekStart, i));
  }

  // Calculate the "up next" task - the next upcoming task that hasn't started yet
  const upNextTaskId = React.useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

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

  // Calculate column width using ResizeObserver for accurate container size detection
  // Uses debouncing to avoid excessive re-renders during sidebar animation
  useEffect(() => {
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let lastWidth = 0;

    const calculateWidth = () => {
      if (scrollContainerRef.current) {
        const containerWidth = scrollContainerRef.current.clientWidth;
        // Account for the 64px sticky hour marker column
        // Divide by 7 days to fill the entire available width
        if (containerWidth > 64) {
          const newWidth = (containerWidth - 64) / 7;
          // Only update if width changed significantly (> 1px) to avoid micro-updates
          if (Math.abs(newWidth - lastWidth) > 1) {
            lastWidth = newWidth;
            setColumnWidth(newWidth);
          }
        }
      }
    };

    // Debounced version - waits for resize to settle before updating
    // This prevents lag during sidebar animation
    const debouncedCalculateWidth = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(calculateWidth, 50); // Wait 50ms after last resize
    };

    // Use ResizeObserver to detect actual container size changes
    const resizeObserver = new ResizeObserver(debouncedCalculateWidth);

    if (scrollContainerRef.current) {
      resizeObserver.observe(scrollContainerRef.current);
    }

    // Calculate immediately on mount (no debounce needed)
    calculateWidth();

    // Fallback for window resize (also debounced)
    window.addEventListener("resize", debouncedCalculateWidth);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", debouncedCalculateWidth);
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  }, []); // Only run once - ResizeObserver handles all size changes automatically

  // Scroll to current week on mount/init and when currentDate changes
  // With 21 days (3 weeks), current week starts at index 7 (after first week)
  useEffect(() => {
    if (scrollContainerRef.current && columnWidth > 0) {
      // Center on current week (skip first 7 days which is previous week)
      const currentWeekStartIndex = 7; // WEEKS_BEFORE * 7
      scrollContainerRef.current.scrollLeft = currentWeekStartIndex * columnWidth;
    }
  }, [columnWidth, dashboard.currentDate]);

  // Cleanup jump timeout on unmount - not strictly needed for lastJumpTime but good to keep structure
  useEffect(() => {
    return () => {
      lastJumpTime.current = 0;
    };
  }, []);

  // Snap to nearest week boundary
  const snapToWeek = useCallback(() => {
    if (!scrollContainerRef.current || columnWidth === 0) return;

    const container = scrollContainerRef.current;
    const currentScroll = container.scrollLeft;
    const weekWidth = columnWidth * 7;

    const nearestWeek = Math.round(currentScroll / weekWidth);
    const targetScroll = nearestWeek * weekWidth;

    container.scrollTo({
      left: targetScroll,
      behavior: "smooth",
    });
  }, [columnWidth]);

  // Jump by a full week when dragging near edges
  const triggerWeekJump = useCallback(
    (direction: "left" | "right") => {
      const now = Date.now();
      if (now - lastJumpTime.current < 1000) return; // Debounce jumps (1 second)

      navigateDate(direction === "left" ? "prev" : "next");
      lastJumpTime.current = now;

      // After navigation, we need to ensure the scroll position is centered
      // This is normally handled by the useEffect on columnWidth, but since that
      // doesn't trigger on navigateDate, we might need a small adjustment if
      // the UI doesn't naturally center. However, the extendedDays are centered
      // around currentDate, so keeping the same scrollLeft should show the new week.
    },
    [navigateDate]
  );

  const handleAddTask = useCallback((date: Date) => {
    const today = startOfDay(new Date());
    if (isBefore(startOfDay(date), today)) {
      setShowPastDayAlert(true);
      return;
    }
    setCurrentDate(date);
    openTaskModal("create", {
      type: "questions",
      date: format(date, "yyyy-MM-dd"),
      mode: "tutor",
      questionCount: 40,
      subjects: [],
      systems: [],
    });
  }, [setCurrentDate, openTaskModal]);

  const getTasksForDay = useCallback(
    (date: Date): Task[] => {
      const dateStr = format(date, "yyyy-MM-dd");
      // Use tempTasks during drag for real-time updates, otherwise use real tasks
      const tasksToUse = activeTask && tempTasks.length > 0 ? tempTasks : tasks;

      // Apply filters
      let filteredTasks = tasksToUse.filter((task) => task.date === dateStr);

      // Apply search filter
      if (dashboard.searchQuery) {
        const query = dashboard.searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter((task) =>
          task.title.toLowerCase().includes(query)
        );
      }

      // Apply status filter
      if (dashboard.statusFilter !== "all") {
        filteredTasks = filteredTasks.filter(
          (task) => task.status === dashboard.statusFilter
        );
      }

      // Apply type filter
      if (dashboard.typeFilter !== "all") {
        filteredTasks = filteredTasks.filter(
          (task) => task.type === dashboard.typeFilter
        );
      }

      return filteredTasks.sort((a, b) => a.order - b.order);
    },
    [
      tasks,
      activeTask,
      tempTasks,
      dashboard.searchQuery,
      dashboard.statusFilter,
      dashboard.typeFilter,
    ]
  );

  // Store handler refs to avoid stale closures
  const mouseMoveHandlerRef = useRef<((e: MouseEvent) => void) | null>(null);
  const mouseUpHandlerRef = useRef<((e: MouseEvent) => void) | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTask) return;

    const target = e.target as HTMLElement;

    // Don't start scroll if clicking on interactive elements
    if (
      target.closest("button") ||
      target.closest('[role="button"]')
    ) {
      return;
    }

    // Check if clicking on a task card (draggable items only)
    const isOnTask = target.closest(".MuiCard-root");

    if (isOnTask) {
      // On task - don't start scroll, let drag handle it
      return;
    }

    const container = scrollContainerRef.current;
    if (!container) return;

    // On empty cell - enable both vertical and horizontal scrolling
    isDraggingVertical.current = true;
    scrollStartY.current = e.clientY;
    scrollStartScrollTop.current = container.scrollTop;

    // Enable horizontal swipe for week navigation
    isDraggingScroll.current = true;
    scrollStartX.current = e.clientX;
    scrollStartScrollLeft.current = container.scrollLeft;

    container.style.cursor = "grabbing";
    container.style.userSelect = "none";

    // Define handlers with current values captured
    const onMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();

      // Handle vertical scrolling (smooth, free scrolling through hours)
      if (isDraggingVertical.current) {
        const dy = moveEvent.clientY - scrollStartY.current;
        container.scrollTop = scrollStartScrollTop.current - dy;
      }

      // Handle horizontal scrolling/swipe - real-time scroll preview
      if (isDraggingScroll.current) {
        const dx = moveEvent.clientX - scrollStartX.current;
        container.scrollLeft = scrollStartScrollLeft.current - dx;

        // Visual feedback when swipe threshold is reached
        if (Math.abs(dx) >= SWIPE_THRESHOLD) {
          container.style.opacity = "0.95";
        } else {
          container.style.opacity = "1";
        }
      }
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      // Clear drag states
      isDraggingVertical.current = false;

      if (isDraggingScroll.current) {
        isDraggingScroll.current = false;

        // Calculate horizontal drag distance from mouse position
        const dragDistance = scrollStartX.current - upEvent.clientX;

        // Check if drag distance exceeds threshold for week navigation
        if (Math.abs(dragDistance) >= SWIPE_THRESHOLD) {
          if (dragDistance > 0) {
            navigateDate("next");
          } else {
            navigateDate("prev");
          }
        } else {
          snapToWeek();
        }
      }

      // Reset cursor and styles
      container.style.cursor = "grab";
      container.style.userSelect = "auto";
      container.style.opacity = "1";

      // Remove listeners
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      mouseMoveHandlerRef.current = null;
      mouseUpHandlerRef.current = null;
    };

    // Store refs for cleanup
    mouseMoveHandlerRef.current = onMouseMove;
    mouseUpHandlerRef.current = onMouseUp;

    // Add global listeners
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  // Empty handlers for React events (all handled by native listeners)
  const handleMouseMove = () => {};
  const handleMouseUp = () => {};
  const handleMouseLeave = () => {};

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mouseMoveHandlerRef.current) {
        document.removeEventListener("mousemove", mouseMoveHandlerRef.current);
      }
      if (mouseUpHandlerRef.current) {
        document.removeEventListener("mouseup", mouseUpHandlerRef.current);
      }
    };
  }, []);

  // Normalize tasks to hour boundaries on mount
  useEffect(() => {
    normalizeTasksToHours();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Drag and drop handlers
  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
    setActiveDropColumn(null);
    // Save original tasks for comparison when committing
    setOriginalTasksAtDragStart([...tasks]);
    // Initialize temp tasks for real-time reordering
    setTempTasks([...tasks]);
  };

  // Helper to convert minutes to time string
  const minutesToTimeStr = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  };

  // Helper to generate unique ID for split tasks
  const generateSplitId = () => `split-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Apply push collision logic - pushes other tasks when dragged task is placed
  // Dragged task is the "leader" - other tasks must respect its position and never overlap
  const applyPushCollision = (
    draggedTaskId: string,
    targetDate: string,
    targetTimeMinutes: number,
    pushDirection: "up" | "down",
    currentTasks: Task[]
  ): Task[] => {
    const draggedTask = currentTasks.find((t) => t.id === draggedTaskId);
    if (!draggedTask) return currentTasks;

    const draggedDuration = draggedTask.estimatedMinutes || 60;
    const draggedStart = targetTimeMinutes;
    const draggedEnd = targetTimeMinutes + draggedDuration;

    // Get all tasks for the target date except the dragged one
    const otherTasksOnDate = currentTasks
      .filter((t) => t.date === targetDate && t.id !== draggedTaskId)
      .map((t) => ({
        ...t,
        startMinutes: getTimeInMinutes(t.time),
        duration: t.estimatedMinutes || 60,
      }))
      .sort((a, b) => a.startMinutes - b.startMinutes);

    // Start building the result - dragged task takes its position
    const updatedDraggedTask = {
      ...draggedTask,
      date: targetDate,
      time: minutesToTimeStr(targetTimeMinutes),
    };

    // Simple approach: stack tasks without overlap
    // The dragged task occupies its slot, others adjust around it
    const scheduledSlots: Array<{ start: number; end: number; taskId: string }> = [
      { start: draggedStart, end: draggedEnd, taskId: draggedTaskId },
    ];

    const updatedOtherTasks: Task[] = [];

    for (const task of otherTasksOnDate) {
      const taskDuration = task.duration;
      let newStart = task.startMinutes;

      // Check if this task overlaps with any scheduled slot
      const hasOverlap = () =>
        scheduledSlots.some(
          (slot) => newStart < slot.end && newStart + taskDuration > slot.start
        );

      // If overlapping, find a new position
      if (hasOverlap()) {
        if (pushDirection === "down") {
          // Push down: place after the dragged task's end
          newStart = draggedEnd;
          // Keep pushing down if still overlapping with other scheduled tasks
          while (hasOverlap() && newStart + taskDuration <= 24 * 60) {
            const blockingSlot = scheduledSlots.find(
              (slot) => newStart < slot.end && newStart + taskDuration > slot.start
            );
            if (blockingSlot) {
              newStart = blockingSlot.end;
            } else {
              break;
            }
          }
        } else {
          // Push up: place before the dragged task's start
          newStart = draggedStart - taskDuration;
          // Keep pushing up if still overlapping
          while (hasOverlap() && newStart >= 0) {
            const blockingSlot = scheduledSlots.find(
              (slot) => newStart < slot.end && newStart + taskDuration > slot.start
            );
            if (blockingSlot) {
              newStart = blockingSlot.start - taskDuration;
            } else {
              break;
            }
          }
        }
      }

      // Clamp to valid time range (0 to 23:00 max start for 1-hour task)
      newStart = Math.max(0, Math.min(newStart, 24 * 60 - taskDuration));

      // Final overlap check - if still overlapping after all adjustments,
      // force it to the next available slot
      if (hasOverlap()) {
        // Find first available gap
        const sortedSlots = [...scheduledSlots].sort((a, b) => a.start - b.start);
        let foundSlot = false;

        // Try after each slot
        for (const slot of sortedSlots) {
          const candidateStart = slot.end;
          if (candidateStart + taskDuration <= 24 * 60) {
            const wouldOverlap = scheduledSlots.some(
              (s) => candidateStart < s.end && candidateStart + taskDuration > s.start
            );
            if (!wouldOverlap) {
              newStart = candidateStart;
              foundSlot = true;
              break;
            }
          }
        }

        // If no slot found after, try before
        if (!foundSlot) {
          for (const slot of [...sortedSlots].reverse()) {
            const candidateStart = slot.start - taskDuration;
            if (candidateStart >= 0) {
              const wouldOverlap = scheduledSlots.some(
                (s) => candidateStart < s.end && candidateStart + taskDuration > s.start
              );
              if (!wouldOverlap) {
                newStart = candidateStart;
                break;
              }
            }
          }
        }
      }

      // Add this task's slot to scheduled
      scheduledSlots.push({
        start: newStart,
        end: newStart + taskDuration,
        taskId: task.id,
      });

      // Destructure to remove helper properties we added
      const { startMinutes: _sm, duration: _d, ...originalTask } = task;
      updatedOtherTasks.push({
        ...originalTask,
        time: minutesToTimeStr(newStart),
      });
    }

    // Combine: tasks not on target date + updated dragged task + updated other tasks
    const tasksNotOnDate = currentTasks.filter(
      (t) => t.date !== targetDate && t.id !== draggedTaskId
    );

    return [...tasksNotOnDate, updatedDraggedTask, ...updatedOtherTasks];
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;

    if (!over || !activeTask) {
      setActiveDropColumn(null);
      return;
    }

    const overId = String(over.id);

    // If over a day column, just update the highlight (position is handled by handleDragMove)
    if (overId.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const today = startOfDay(new Date());
      const targetDateObj = startOfDay(new Date(overId));

      if (isBefore(targetDateObj, today)) {
        setActiveDropColumn(null);
        return;
      }

      setActiveDropColumn(overId);
    }
  };

  const handleDragMove = (event: DragMoveEvent) => {
    // Early exit for performance
    if (!scrollContainerRef.current || !activeTask || columnWidth <= 0) return;

    const container = scrollContainerRef.current;

    // Get pointer position directly from delta (most performant)
    const pointerX =
      (event.activatorEvent as MouseEvent).clientX + (event.delta?.x || 0);
    const pointerY =
      (event.activatorEvent as MouseEvent).clientY + (event.delta?.y || 0);

    // Calculate column index without expensive operations
    const STICKY_COLUMN_WIDTH = 64;
    const containerLeft = container.getBoundingClientRect().left;
    const hoursColumnRight = containerLeft + STICKY_COLUMN_WIDTH;
    const daysGridRight = hoursColumnRight + (columnWidth * 7); // End of Sunday column

    // Edge navigation during drag:
    // - Left: when cursor is over the hours column (navigate to previous week)
    // - Right: when cursor is past Sunday column (navigate to next week)
    if (pointerX < hoursColumnRight) {
      triggerWeekJump("left");
      return; // Don't update position when navigating
    } else if (pointerX > daysGridRight) {
      triggerWeekJump("right");
      return; // Don't update position when navigating
    }

    const relativeX = pointerX - hoursColumnRight + container.scrollLeft;

    if (relativeX < 0) return;

    const columnIndex = Math.floor(relativeX / columnWidth);
    if (columnIndex < 0 || columnIndex >= extendedDays.length) return;

    const targetDay = extendedDays[columnIndex];

    // Quick past date check using timestamp comparison (faster than date-fns)
    const todayTimestamp = new Date().setHours(0, 0, 0, 0);
    const targetTimestamp = new Date(targetDay).setHours(0, 0, 0, 0);
    if (targetTimestamp < todayTimestamp) return;

    // Calculate Y position
    const HEADER_HEIGHT = 110;
    const containerTop = container.getBoundingClientRect().top;
    const relativeY = pointerY - containerTop - HEADER_HEIGHT + container.scrollTop;

    // Convert to minutes (no snapping during drag)
    const clampedMinutes = Math.max(0, Math.min(1439, (relativeY / HOUR_HEIGHT) * 60));

    // Store position in refs (no re-render for this part)
    currentDragMinutes.current = clampedMinutes;

    // Only format date string and update column highlight if column changed
    const targetDateStr = format(targetDay, "yyyy-MM-dd");
    if (currentDragDate.current !== targetDateStr) {
      currentDragDate.current = targetDateStr;
      setActiveDropColumn(targetDateStr);
    }

    // Throttled real-time collision preview (150ms between updates)
    const now = Date.now();
    if (now - lastTempUpdateTime.current >= TEMP_UPDATE_THROTTLE) {
      lastTempUpdateTime.current = now;

      // Calculate push direction based on cursor position relative to existing tasks
      const activeId = activeTask.id;
      const taskDuration = activeTask.estimatedMinutes || 60;
      const draggedMidpoint = clampedMinutes + taskDuration / 2;

      // Find overlapping task to determine push direction
      const dayTasksForDirection = originalTasksAtDragStart.filter(
        (t) => t.date === targetDateStr && t.id !== activeId
      );

      let pushDirection: "up" | "down" = "down";
      const overlappingForDirection = dayTasksForDirection.find((t) => {
        const tStart = getTimeInMinutes(t.time);
        const tEnd = tStart + (t.estimatedMinutes || 60);
        return clampedMinutes < tEnd && clampedMinutes + taskDuration > tStart;
      });

      if (overlappingForDirection) {
        const overlapMidpoint =
          getTimeInMinutes(overlappingForDirection.time) +
          (overlappingForDirection.estimatedMinutes || 60) / 2;
        // Dragging from above → push scheduled task down, from below → push up
        pushDirection = draggedMidpoint < overlapMidpoint ? "down" : "up";
      }

      // Apply push collision in real-time (using original tasks as base for consistency)
      setTempTasks(
        applyPushCollision(
          activeId,
          targetDateStr,
          Math.floor(clampedMinutes),
          pushDirection,
          originalTasksAtDragStart
        )
      );
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active } = event;

    // Check if we have valid drag position
    if (
      !activeTask ||
      currentDragDate.current === null ||
      originalTasksAtDragStart.length === 0
    ) {
      // Clear state
      setActiveTask(null);
      setActiveDropColumn(null);
      setTempTasks([]);
      setOriginalTasksAtDragStart([]);
      currentDragMinutes.current = 0;
      currentDragDate.current = null;
      lastTempUpdateTime.current = 0;
      return;
    }

    const activeId = String(active.id);
    const targetDate = currentDragDate.current;
    const rawMinutes = currentDragMinutes.current;

    // Snap to the hour cell where cursor is positioned (use floor to match cursor's cell)
    const snappedMinutes = Math.floor(rawMinutes / 60) * 60;
    const clampedSnappedMinutes = Math.min(snappedMinutes, 23 * 60);

    // Validate we're not dropping on a past date or past time
    const now = new Date();
    const today = startOfDay(now);
    const targetDateObj = startOfDay(new Date(targetDate));

    // Check if target date is in the past
    if (isBefore(targetDateObj, today)) {
      setShowPastTimeAlert(true);
      setActiveTask(null);
      setActiveDropColumn(null);
      setTempTasks([]);
      setOriginalTasksAtDragStart([]);
      currentDragMinutes.current = 0;
      currentDragDate.current = null;
      lastTempUpdateTime.current = 0;
      return;
    }

    // Check if dropping on today but in a past time slot (before current time)
    if (isSameDay(targetDateObj, today)) {
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      if (clampedSnappedMinutes < currentMinutes) {
        setShowPastTimeAlert(true);
        setActiveTask(null);
        setActiveDropColumn(null);
        setTempTasks([]);
        setOriginalTasksAtDragStart([]);
        currentDragMinutes.current = 0;
        currentDragDate.current = null;
        lastTempUpdateTime.current = 0;
        return;
      }
    }

    // Determine push direction based on cursor position relative to existing tasks
    const taskDuration = activeTask.estimatedMinutes || 60;
    const draggedMidpoint = clampedSnappedMinutes + taskDuration / 2;

    const dayTasksForDirection = originalTasksAtDragStart.filter(
      (t) => t.date === targetDate && t.id !== activeId
    );

    let pushDirection: "up" | "down" = "down";
    const overlappingForDirection = dayTasksForDirection.find((t) => {
      const tStart = getTimeInMinutes(t.time);
      const tEnd = tStart + (t.estimatedMinutes || 60);
      return (
        clampedSnappedMinutes < tEnd &&
        clampedSnappedMinutes + taskDuration > tStart
      );
    });

    if (overlappingForDirection) {
      const overlapMidpoint =
        getTimeInMinutes(overlappingForDirection.time) +
        (overlappingForDirection.estimatedMinutes || 60) / 2;
      // Dragging from above → push scheduled task down, from below → push up
      pushDirection = draggedMidpoint < overlapMidpoint ? "down" : "up";
    }

    // Apply push collision with snapped time using original tasks as base
    const finalTasks = applyPushCollision(
      activeId,
      targetDate,
      clampedSnappedMinutes,
      pushDirection,
      originalTasksAtDragStart
    );

    // Check if anything actually changed
    const hasAnyChanges =
      finalTasks.length !== originalTasksAtDragStart.length ||
      finalTasks.some((t) => {
        const original = originalTasksAtDragStart.find((o) => o.id === t.id);
        if (!original) return true; // New task (split)
        return (
          t.date !== original.date ||
          t.time !== original.time ||
          t.estimatedMinutes !== original.estimatedMinutes
        );
      });

    if (!hasAnyChanges) {
      setActiveTask(null);
      setActiveDropColumn(null);
      setTempTasks([]);
      setOriginalTasksAtDragStart([]);
      currentDragMinutes.current = 0;
      currentDragDate.current = null;
      lastTempUpdateTime.current = 0;
      return;
    }

    // Commit all changes (updated tasks + new split tasks)
    commitDragChanges(finalTasks, originalTasksAtDragStart);

    // Clear state
    setActiveTask(null);
    setActiveDropColumn(null);
    setTempTasks([]);
    setOriginalTasksAtDragStart([]);
    currentDragMinutes.current = 0;
    currentDragDate.current = null;
    lastTempUpdateTime.current = 0;
  };

  const handleDragCancel = () => {
    setActiveTask(null);
    setActiveDropColumn(null);
    setTempTasks([]);
    setOriginalTasksAtDragStart([]);
    currentDragMinutes.current = 0;
    currentDragDate.current = null;
    lastTempUpdateTime.current = 0;
  };

  // Generate hour markers (0-24)
  const hours = Array.from({ length: 25 }, (_, i) => i);

  // Current time for indicator
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const timeToMinutes = (date: Date) =>
    date.getHours() * 60 + date.getMinutes();
  const nowInMinutes = timeToMinutes(now);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Main Content Area - uses absolute positioning to ensure proper scroll containment */}
        <Box
          ref={scrollContainerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "stretch",
            overflowX: "auto",
            overflowY: "auto",
            cursor: activeTask ? "default" : "grab",
            "&::-webkit-scrollbar": { width: 6, height: 6 },
            "&::-webkit-scrollbar-thumb": {
              bgcolor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
              borderRadius: 3,
            },
          }}
        >
          {/* Sticky Hour Markers Column */}
          <Box
            sx={{
              width: 64,
              flexShrink: 0,
              position: "sticky",
              left: 0,
              zIndex: 30,
              backdropFilter: "blur(8px)",
              display: "flex",
              flexDirection: "column",
              minHeight: "100%",
            }}
          >
            {/* Header placeholder */}
            <Box
              sx={{
                height: 110,
                borderBottom: 1,
                borderTop: 1,
                borderRight: 1,
                borderColor: "divider",
                flexShrink: 0,
                bgcolor: isDark
                  ? "rgba(22, 28, 36, 0.95)"
                  : "rgba(255,255,255,0.95)",
              }}
            />

            {/* Hours - extra height to show 12 AM at bottom */}
            <Box
              sx={{
                position: "relative",
                height: HOUR_HEIGHT * 24 + 1,
                flexShrink: 0,
                borderRight: 1,
                borderColor: "divider",
                bgcolor: isDark
                  ? "rgba(22, 28, 36, 0.95)"
                  : "rgba(255,255,255,0.95)",
              }}
            >
              {hours.map((hour) => (
                <Box
                  key={hour}
                  sx={{
                    position: "absolute",
                    top: hour * HOUR_HEIGHT,
                    left: 0,
                    right: 0,
                    height: HOUR_HEIGHT,
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "center",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontSize: 10, fontWeight: 600, lineHeight: 1, transform: 'translateY(-50%)' }}
                  >
                    {hour === 0 || hour === 24
                      ? "12 AM"
                      : hour < 12
                        ? `${hour} AM`
                        : hour === 12
                          ? "12 PM"
                          : `${hour - 12} PM`}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Days Grid - fills available width */}
          <Box sx={{ display: "flex", flex: 1, width: "100%" }}>
            {columnWidth > 0 &&
              extendedDays.map((day, dayIndex) => {
                const dateStr = format(day, "yyyy-MM-dd");
                const todayStr = format(new Date(), "yyyy-MM-dd");
                const isDayToday = dateStr === todayStr;
                // Only show "+ Add" button for the current visible week (index 7-13)
                const isCurrentWeek = dayIndex >= 7 && dayIndex < 14;

                return (
                  <Box
                    key={day.toISOString()}
                    sx={{
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <DayColumn
                      day={day}
                      tasks={getTasksForDay(day)}
                      isDark={isDark}
                      onAddTask={handleAddTask}
                      columnWidth={columnWidth}
                      isActiveDropTarget={activeDropColumn === dateStr}
                      now={now}
                      showAddButton={isCurrentWeek}
                      upNextTaskId={upNextTaskId}
                    />

                    {/* Current Time Indicator for Today */}
                    {isDayToday && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 110 + (nowInMinutes / 60) * HOUR_HEIGHT, // 110 is header height, convert minutes to pixels
                          left: 0,
                          right: 0,
                          height: 2,
                          bgcolor: "#ef4444",
                          zIndex: 25,
                          pointerEvents: "none",
                          boxShadow:
                            "0 0 8px #ef4444, 0 0 12px rgba(239, 68, 68, 0.4)",
                          "&::before": {
                            content: '""',
                            position: "absolute",
                            left: -4,
                            top: -3,
                            width: 8,
                            height: 8,
                            bgcolor: "#ef4444",
                            borderRadius: "50%",
                            boxShadow: "0 0 10px #ef4444",
                          },
                        }}
                      />
                    )}
                  </Box>
                );
              })}
          </Box>
        </Box>
      </Box>

      {/* Drag Overlay - lightweight for smooth performance */}
      {typeof document !== "undefined" &&
        createPortal(
          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <Box
                sx={{
                  opacity: 0.95,
                  width: columnWidth > 0 ? columnWidth - 12 : 180,
                  height: ((activeTask.estimatedMinutes || 60) / 60) * HOUR_HEIGHT,
                  boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
                  pointerEvents: "none",
                  borderRadius: 2,
                  bgcolor: getTaskAccentColor(activeTask.type),
                  border: "2px solid rgba(255,255,255,0.3)",
                  p: 1,
                  // Instant follow - no transitions during drag
                  transition: "none",
                  willChange: "transform",
                  transform: "translateZ(0)",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: "white",
                    fontWeight: 600,
                    fontSize: 11,
                    textOverflow: "ellipsis",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    display: "block",
                  }}
                >
                  {activeTask.title}
                </Typography>
                {activeTask.estimatedMinutes && activeTask.estimatedMinutes > 30 && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: "rgba(255,255,255,0.8)",
                      fontSize: 10,
                      display: "block",
                      mt: 0.25,
                    }}
                  >
                    {Math.floor(activeTask.estimatedMinutes / 60)}h {activeTask.estimatedMinutes % 60}m
                  </Typography>
                )}
              </Box>
            ) : null}
          </DragOverlay>,
          document.body
        )}

      {/* Past day alert (legacy) */}
      <Snackbar
        open={showPastDayAlert}
        autoHideDuration={3000}
        onClose={() => setShowPastDayAlert(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setShowPastDayAlert(false)}
          severity="warning"
          variant="filled"
        >
          Cannot schedule tasks on past days
        </Alert>
      </Snackbar>

      {/* Prominent Past Time Alert Modal */}
      {showPastTimeAlert && (
        <Box
          onClick={() => setShowPastTimeAlert(false)}
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: "rgba(0, 0, 0, 0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: "blur(4px)",
          }}
        >
          <Box
            onClick={(e) => e.stopPropagation()}
            sx={{
              bgcolor: isDark ? "#1e293b" : "background.paper",
              borderRadius: 3,
              p: 4,
              maxWidth: 420,
              textAlign: "center",
              boxShadow: "0 25px 50px rgba(0,0,0,0.4)",
              border: "2px solid",
              borderColor: "#f59e0b",
              animation: "scaleIn 0.2s ease-out",
              "@keyframes scaleIn": {
                "0%": { transform: "scale(0.9)", opacity: 0 },
                "100%": { transform: "scale(1)", opacity: 1 },
              },
            }}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                bgcolor: "rgba(245, 158, 11, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <WarningIcon sx={{ fontSize: 40, color: "#f59e0b" }} />
            </Box>
            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
              sx={{ color: isDark ? "#f1f5f9" : "text.primary" }}
            >
              Cannot Schedule in the Past
            </Typography>
            <Typography
              variant="body2"
              sx={{ mb: 3, color: isDark ? "#94a3b8" : "text.secondary" }}
            >
              Tasks cannot be scheduled before the current time. Please choose a
              future time slot to schedule your task.
            </Typography>
            <Button
              variant="contained"
              onClick={() => setShowPastTimeAlert(false)}
              sx={{
                minWidth: 140,
                bgcolor: "#f59e0b",
                color: "#000",
                fontWeight: 600,
                "&:hover": {
                  bgcolor: "#d97706",
                },
              }}
            >
              Got it
            </Button>
          </Box>
        </Box>
      )}
    </DndContext>
  );
};
