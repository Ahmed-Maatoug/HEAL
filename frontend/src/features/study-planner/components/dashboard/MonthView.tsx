"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { createPortal } from "react-dom";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isToday,
  isBefore,
  startOfDay,
} from "date-fns";
import {
  Box,
  IconButton,
  Typography,
  useTheme,
  Snackbar,
  Alert,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";
import {
  Add as Plus,
  MoreVert as MoreVertical,
  Edit,
  Delete as Trash2,
  CalendarToday as Calendar,
} from "@mui/icons-material";
import { RescheduleModal } from "./RescheduleModal";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
  pointerWithin,
  MeasuringStrategy,
} from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { applyPushCollision } from "../../utils/collisionUtils";
import type { Task, TaskType } from "../../types";

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const getTaskColors = (type: TaskType, status: string, isDark: boolean) => {
  if (status === "completed") {
    return {
      bg: isDark ? "rgba(16, 185, 129, 0.2)" : "#ecfdf5",
      text: isDark ? "#34d399" : "#059669",
    };
  }
  if (status === "overdue") {
    return {
      bg: isDark ? "rgba(239, 68, 68, 0.2)" : "#fef2f2",
      text: isDark ? "#f87171" : "#dc2626",
    };
  }
  const colorMap: Record<TaskType, { bg: string; text: string }> = {
    questions: {
      bg: isDark ? "rgba(147, 51, 234, 0.2)" : "#faf5ff",
      text: isDark ? "#c084fc" : "#7c3aed",
    },
    flashcards: {
      bg: isDark ? "rgba(249, 115, 22, 0.2)" : "#fff7ed",
      text: isDark ? "#fb923c" : "#ea580c",
    },
    video: {
      bg: isDark ? "rgba(59, 130, 246, 0.2)" : "#eff6ff",
      text: isDark ? "#60a5fa" : "#2563eb",
    },
    "focus-time": {
      bg: isDark ? "rgba(6, 182, 212, 0.2)" : "#ecfeff",
      text: isDark ? "#22d3ee" : "#0891b2",
    },
    custom: {
      bg: isDark ? "rgba(107, 114, 128, 0.2)" : "#f9fafb",
      text: isDark ? "#9ca3af" : "#4b5563",
    },
  };
  return colorMap[type] || colorMap.custom;
};

interface DraggableTaskPillProps {
  task: Task;
  isDark: boolean;
}

const DraggableTaskPill: React.FC<DraggableTaskPillProps> = ({
  task,
  isDark,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const {
    rescheduleTask,
    openTaskModal,
    selectTask,
    deleteTask,
    showNotification,
  } = useStudyPlannerStore();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);

  const colors = getTaskColors(task.type, task.status, isDark);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setAnchorEl(null);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleMenuClose();
    selectTask(task.id);
    openTaskModal("edit");
  };

  const handleReschedule = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleMenuClose();
    setShowRescheduleModal(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleMenuClose();
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      deleteTask(task.id);
      showNotification("Task deleted", "success");
    }
  };

  return (
    <>
      <Box
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        sx={{
          px: 1,
          py: 0.5,
          borderRadius: 0.5,
          bgcolor: colors.bg,
          color: colors.text,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          overflow: "hidden",
          cursor: "grab",
          "&:hover": {
            boxShadow: 1,
            "& .menu-button": { opacity: 1 },
          },
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontSize: 10,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flex: 1,
          }}
        >
          {task.type === "questions"
            ? `${task.metadata.questionCount} Qs`
            : task.type === "flashcards"
              ? `${task.metadata.cardCount} Cards`
              : task.title}
        </Typography>

        <IconButton
          className="menu-button"
          size="small"
          onClick={handleMenuOpen}
          sx={{
            p: 0,
            width: 16,
            height: 16,
            opacity: 0,
            transition: "opacity 0.2s",
            ml: 0.5,
            color: colors.text,
          }}
        >
          <MoreVertical sx={{ fontSize: 12 }} />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => handleMenuClose()}
          onClick={(e) => e.stopPropagation()}
        >
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <Edit fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleReschedule}>
            <ListItemIcon>
              <Calendar fontSize="small" />
            </ListItemIcon>
            <ListItemText>Reschedule</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
            <ListItemIcon>
              <Trash2 fontSize="small" sx={{ color: "error.main" }} />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        </Menu>
      </Box>

      <RescheduleModal
        open={showRescheduleModal}
        task={task}
        onClose={() => setShowRescheduleModal(false)}
        onReschedule={(t, newDate) => {
          rescheduleTask(t.id, newDate);
          setShowRescheduleModal(false);
        }}
      />
    </>
  );
};

// Sub-component for a day cell in the month grid
interface DayCellProps {
  date: Date;
  tasks: Task[];
  isCurrentMonth: boolean;
  isDark: boolean;
  onDayClick: (date: Date) => void;
  onAddTask: (date: Date, e: React.MouseEvent) => void;
  activeTask: Task | null;
}

const DayCell: React.FC<DayCellProps> = ({
  date,
  tasks: dayTasks,
  isCurrentMonth,
  isDark,
  onDayClick,
  onAddTask,
  activeTask,
}) => {
  const dateStr = format(date, "yyyy-MM-dd");
  const today = startOfDay(new Date());
  const isPast = isBefore(startOfDay(date), today);
  const isCurrentDay = isToday(date);
  const isPastAndDragging = isPast && !!activeTask;

  const { setNodeRef } = useDroppable({
    id: dateStr,
    disabled: isPast,
  });

  return (
    <Box
      ref={setNodeRef}
      data-date={dateStr}
      onClick={() => onDayClick(date)}
      sx={{
        minHeight: 110,
        borderBottom: 1,
        borderRight: 1,
        borderColor: "divider",
        p: 1,
        cursor: "pointer",
        transition: "background-color 0.2s",
        position: "relative",
        bgcolor: isPastAndDragging
          ? isDark
            ? "rgba(0, 0, 0, 0.5)"
            : "rgba(0, 0, 0, 0.15)"
          : !isCurrentMonth
            ? isDark
              ? "rgba(255,255,255,0.01)"
              : "rgba(0,0,0,0.02)"
            : isCurrentDay
              ? isDark
                ? "rgba(45, 212, 168, 0.08)"
                : "rgba(0, 86, 210, 0.05)"
              : "transparent",
        backgroundImage: isPast
          ? `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 8px,
              ${isDark ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.025)"} 8px,
              ${isDark ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.025)"} 16px
            )`
          : "none",
        pointerEvents: isPastAndDragging ? "none" : "auto",
        "&:hover": {
          bgcolor: isPast
            ? undefined
            : isDark
              ? "rgba(255,255,255,0.03)"
              : "grey.50",
        },
      }}
    >
      {isPastAndDragging && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            bgcolor: isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.15)",
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: isDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)",
              fontWeight: 600,
              fontSize: 10,
            }}
          >
            Past
          </Typography>
        </Box>
      )}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 0.5,
        }}
      >
        <Box
          sx={{
            width: 26,
            height: 26,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            bgcolor: isCurrentDay
              ? isDark
                ? "#2dd4a8"
                : "#0056D2"
              : "transparent",
            color: isPast
              ? "text.disabled"
              : isCurrentDay
                ? "white"
                : isCurrentMonth
                  ? "text.primary"
                  : "text.disabled",
          }}
        >
          <Typography variant="body2" fontWeight={600} sx={{ fontSize: 12 }}>
            {format(date, "d")}
          </Typography>
        </Box>

        {isCurrentMonth && !isPast && (
          <IconButton
            size="small"
            onClick={(e) => onAddTask(date, e)}
            sx={{
              width: 22,
              height: 22,
              opacity: 0,
              ".MuiBox-root:hover &": { opacity: 1 },
              transition: "opacity 0.2s",
            }}
          >
            <Plus sx={{ fontSize: 14 }} />
          </IconButton>
        )}
      </Box>

      {dayTasks.length > 0 && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            opacity: isPast ? 0.5 : 1,
          }}
        >
          {dayTasks.slice(0, 3).map((task) => (
            <DraggableTaskPill key={task.id} task={task} isDark={isDark} />
          ))}
          {dayTasks.length > 3 && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ px: 1, fontSize: 10 }}
              onClick={(e) => e.stopPropagation()}
            >
              +{dayTasks.length - 3} more
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};

export const MonthView: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {
    dashboard,
    tasks,
    openTaskModal,
    setCurrentDate,
    setView,
    commitDragChanges,
  } = useStudyPlannerStore();

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showPastDayAlert, setShowPastDayAlert] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingScroll = useRef(false);
  const scrollStartY = useRef(0);
  const scrollStartScrollTop = useRef(0);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 3,
      },
    })
  );

  const monthStart = startOfMonth(dashboard.currentDate);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 }); // Monday
  const today = startOfDay(new Date());

  const getTasksForDay = useCallback(
    (date: Date): Task[] => {
      const dateStr = format(date, "yyyy-MM-dd");
      let filteredTasks = tasks.filter((task) => task.date === dateStr);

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

      return filteredTasks;
    },
    [tasks, dashboard.searchQuery, dashboard.statusFilter, dashboard.typeFilter]
  );

  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
    setView("day");
  };

  const handleAddTask = (date: Date, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentDate(date);
    openTaskModal("create", {
      type: "questions",
      date: format(date, "yyyy-MM-dd"),
      mode: "tutor",
      questionCount: 40,
      subjects: [],
      systems: [],
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const draggedTask = tasks.find((t) => t.id === active.id);
    if (!draggedTask) return;

    // Helper to process the drop with collision detection
    const processDropWithCollision = (newDate: string) => {
      const targetDate = startOfDay(new Date(newDate));

      // Check if trying to drop on past day
      if (isBefore(targetDate, today)) {
        setShowPastDayAlert(true);
        return;
      }

      // Always place at 00:00 (12 AM) with collision cascade
      const targetTimeMinutes = 0; // 12 AM = 0 minutes from midnight

      // Apply push collision - shifts overlapping tasks down
      const updatedTasks = applyPushCollision(
        draggedTask.id,
        newDate,
        targetTimeMinutes,
        "down", // Push colliding tasks downward
        tasks
      );

      // Commit all changes to store
      commitDragChanges(updatedTasks, tasks);
    };

    // Direct drop on a date cell (by date string ID)
    if (typeof over.id === "string" && over.id.match(/^\d{4}-\d{2}-\d{2}$/)) {
      processDropWithCollision(over.id);
      return;
    }

    // Dropping on another task - use that task's date
    const overTask = tasks.find((t) => t.id === over.id);
    if (overTask) {
      processDropWithCollision(overTask.date);
    }
  };

  // Smooth scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Don't start scroll if clicking on task pills, buttons, or other interactive elements
    if (
      target.closest("button") ||
      target.closest('[role="button"]') ||
      target.closest("[data-handler-id]") ||
      activeTask
    )
      return;

    isDraggingScroll.current = true;
    scrollStartY.current = e.clientY;
    scrollStartScrollTop.current = scrollContainerRef.current?.scrollTop || 0;

    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.cursor = "grabbing";
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingScroll.current || !scrollContainerRef.current) return;

    const dy = e.clientY - scrollStartY.current;
    scrollContainerRef.current.scrollTop = scrollStartScrollTop.current - dy;
  };

  const handleMouseUp = () => {
    isDraggingScroll.current = false;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.cursor = "default";
    }
  };

  const weeks: Date[][] = (() => {
    const result: Date[][] = [];
    let currentWeek: Date[] = [];
    let day = calendarStart;

    while (day <= calendarEnd) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        result.push(currentWeek);
        currentWeek = [];
      }
      day = addDays(day, 1);
    }
    return result;
  })();

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      measuring={{
        droppable: {
          strategy: MeasuringStrategy.Always,
        },
      }}
      autoScroll={{
        threshold: {
          x: 0,
          y: 0.1,
        },
        acceleration: 5,
      }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        {/* Day Headers - styled to match WeekView */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            borderBottom: 1,
            borderTop: 1,
            borderColor: "divider",
            bgcolor: isDark ? "rgba(22, 28, 36, 0.98)" : "background.paper",
            flexShrink: 0,
          }}
        >
          {DAYS_OF_WEEK.map((dayName) => (
            <Box
              key={dayName}
              sx={{
                px: 1,
                py: 1.5,
                textAlign: "center",
                borderRight: 1,
                borderColor: "divider",
                "&:last-child": { borderRight: 0 },
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: "text.secondary",
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                  fontSize: { xs: 10, sm: 11, md: 12 },
                }}
              >
                {dayName}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Calendar Grid */}
        <Box
          ref={scrollContainerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          sx={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            minHeight: 0,
            cursor: "default",
            "&::-webkit-scrollbar": {
              width: 8,
            },
            "&::-webkit-scrollbar-track": {
              bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
            },
            "&::-webkit-scrollbar-thumb": {
              bgcolor: isDark
                ? "rgba(45, 212, 168, 0.4)"
                : "rgba(15, 157, 122, 0.4)",
              borderRadius: 4,
            },
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              minHeight: "100%",
            }}
          >
            {weeks.flat().map((date, index) => (
              <DayCell
                key={index}
                date={date}
                tasks={getTasksForDay(date)}
                isCurrentMonth={isSameMonth(date, monthStart)}
                isDark={isDark}
                onDayClick={handleDayClick}
                onAddTask={handleAddTask}
                activeTask={activeTask}
              />
            ))}
          </Box>
        </Box>
      </Box>

      {/* Drag Overlay - Portalled to root */}
      {typeof document !== "undefined" &&
        createPortal(
          <DragOverlay zIndex={10000}>
            {activeTask ? (
              <Box
                sx={{
                  px: 1,
                  py: 0.5,
                  borderRadius: 0.5,
                  bgcolor: getTaskColors(
                    activeTask.type,
                    activeTask.status,
                    isDark
                  ).bg,
                  color: getTaskColors(
                    activeTask.type,
                    activeTask.status,
                    isDark
                  ).text,
                  boxShadow: 3,
                  transform: "rotate(3deg)",
                }}
              >
                <Typography variant="caption" sx={{ fontSize: 11 }}>
                  {activeTask.type === "questions"
                    ? `${activeTask.metadata.questionCount} Qs`
                    : activeTask.type === "flashcards"
                      ? `${activeTask.metadata.cardCount} Cards`
                      : activeTask.title}
                </Typography>
              </Box>
            ) : null}
          </DragOverlay>,
          document.body
        )}

      {/* Past day alert */}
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
          sx={{ width: "100%" }}
        >
          Cannot schedule tasks on past days
        </Alert>
      </Snackbar>
    </DndContext>
  );
};
