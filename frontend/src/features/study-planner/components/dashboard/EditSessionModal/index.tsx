"use client";

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  Tabs,
  Tab,
  Typography,
  TextField,
  IconButton,
  Slider,
  Chip,
  useTheme,
  ClickAwayListener,
} from "@mui/material";
import {
  QuestionAnswer as FileQuestion,
  Layers,
  AccessTime as Clock,
  CalendarToday as Calendar,
  Close as X,
  MenuBook as CoursesIcon,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  isBefore,
  startOfDay,
} from "date-fns";
import { useStudyPlannerStore } from "../../../store/studyPlannerStore";
import { usePlannerForm } from "../../../hooks/usePlannerForm";
import { CoursesSection } from "./CoursesSection";
import { QuestionsSection } from "./QuestionsSection";
import { CollisionConfirmDialog } from "./CollisionConfirmDialog";
import { EXAMS } from "../../../data/mockData";
import {
  checkTimeCollision,
  getTimeInMinutes,
  applyPushCollision,
  formatTimeSlot,
} from "../../../utils/collisionUtils";
import type { Task, TaskFormData } from "../../../types";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`session-tabpanel-${index}`}
      aria-labelledby={`session-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2, pb: 1 }}>{children}</Box>}
    </div>
  );
}

export const EditSessionModal: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const { dashboard, closeTaskModal, createTask, tasks, updateTask } = useStudyPlannerStore();
  const { showTaskModal, taskModalMode, taskFormData } = dashboard;

  // Date picker state - open immediately if showDatePickerOnOpen flag is set (for reschedule)
  const [showDatePicker, setShowDatePicker] = React.useState(
    taskFormData?.showDatePickerOnOpen || false
  );
  const [pickerMonth, setPickerMonth] = React.useState<Date>(
    taskFormData?.date ? parseISO(taskFormData.date) : new Date()
  );

  // Time picker state
  const [showTimePicker, setShowTimePicker] = React.useState(false);

  // Validation errors
  const [errors, setErrors] = React.useState<{
    name?: string;
    date?: string;
    time?: string;
  }>({});

  // Collision dialog state
  const [showCollisionDialog, setShowCollisionDialog] = React.useState(false);
  const [conflictingTask, setConflictingTask] = React.useState<Task | null>(null);
  const [pendingTaskData, setPendingTaskData] = React.useState<TaskFormData | null>(null);

  // Use the planner form hook
  const form = usePlannerForm(
    taskFormData?.date || format(new Date(), "yyyy-MM-dd")
  );

  const {
    state,
    setTab,
    setTaskName,
    setDate,
    setTime,
    setFocusDuration,
    setTopic,
  } = form;

  // Sync taskFormData date to form when modal opens
  React.useEffect(() => {
    if (taskFormData?.date && taskFormData.date !== state.date) {
      setDate(taskFormData.date);
      setPickerMonth(parseISO(taskFormData.date));
    }
    // Open date picker automatically if flag is set (for reschedule action)
    if (taskFormData?.showDatePickerOnOpen) {
      setShowDatePicker(true);
    }
  }, [taskFormData?.date, taskFormData?.showDatePickerOnOpen, state.date, setDate]);

  // Lock body scroll when modal is open and reset pickers on close
  React.useEffect(() => {
    if (showTaskModal) {
      const scrollBarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollBarWidth}px`;
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      document.documentElement.style.overflow = "";
      // Reset picker states when modal closes
      setShowDatePicker(false);
      setShowTimePicker(false);
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      document.documentElement.style.overflow = "";
    };
  }, [showTaskModal]);

  if (!taskFormData) return null;

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const handleDateSelect = (date: Date) => {
    setDate(format(date, "yyyy-MM-dd"));
    setShowDatePicker(false);
  };

  const handlePrevMonth = () => {
    setPickerMonth(subMonths(pickerMonth, 1));
  };

  const handleNextMonth = () => {
    setPickerMonth(addMonths(pickerMonth, 1));
  };

  // Time picker helpers
  const parseTime = (timeStr: string): { hour: number; minute: number; period: "AM" | "PM" } => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const isPM = hours >= 12;
    const hour12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return { hour: hour12, minute: minutes, period: isPM ? "PM" : "AM" };
  };

  const formatTimeDisplay = (timeStr: string) => {
    const { hour, minute, period } = parseTime(timeStr);
    return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")} ${period}`;
  };

  const handleTimeSelect = (hour: number, minute: number, period: "AM" | "PM") => {
    let hour24 = hour;
    if (period === "AM" && hour === 12) hour24 = 0;
    else if (period === "PM" && hour !== 12) hour24 = hour + 12;
    const timeStr = `${hour24.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
    setTime(timeStr);
    setShowTimePicker(false);
  };

  const renderTimePicker = () => {
    const { hour, minute, period } = parseTime(state.time);
    const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const minutes = [0, 15, 30, 45];

    return (
      <Box
        sx={{
          position: "absolute",
          top: "100%",
          right: 0,
          mt: 1,
          zIndex: 1000,
          bgcolor: isDark ? "#1a2e29" : "background.paper",
          border: 1,
          borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "divider",
          borderRadius: 2,
          p: 2,
          boxShadow: 3,
          minWidth: 280,
        }}
      >
        <ClickAwayListener onClickAway={() => setShowTimePicker(false)}>
          <Box>
            {/* Hours */}
            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1, display: "block" }}>
              Hour
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0.5, mb: 2 }}>
              {hours.map((h) => (
                <Box
                  key={h}
                  onClick={() => handleTimeSelect(h, minute, period)}
                  sx={{
                    py: 1,
                    textAlign: "center",
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor: hour === h ? (isDark ? "#2dd4a8" : "primary.main") : "transparent",
                    color: hour === h ? "white" : "text.primary",
                    fontWeight: hour === h ? 600 : 400,
                    "&:hover": {
                      bgcolor: hour === h ? (isDark ? "#2dd4a8" : "primary.main") : isDark ? "rgba(45, 212, 168, 0.2)" : "grey.100",
                    },
                  }}
                >
                  <Typography variant="body2">{h}</Typography>
                </Box>
              ))}
            </Box>

            {/* Minutes */}
            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1, display: "block" }}>
              Minutes
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0.5, mb: 2 }}>
              {minutes.map((m) => (
                <Box
                  key={m}
                  onClick={() => handleTimeSelect(hour, m, period)}
                  sx={{
                    py: 1,
                    textAlign: "center",
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor: minute === m ? (isDark ? "#2dd4a8" : "primary.main") : "transparent",
                    color: minute === m ? "white" : "text.primary",
                    fontWeight: minute === m ? 600 : 400,
                    "&:hover": {
                      bgcolor: minute === m ? (isDark ? "#2dd4a8" : "primary.main") : isDark ? "rgba(45, 212, 168, 0.2)" : "grey.100",
                    },
                  }}
                >
                  <Typography variant="body2">{m.toString().padStart(2, "0")}</Typography>
                </Box>
              ))}
            </Box>

            {/* AM/PM Toggle */}
            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1, display: "block" }}>
              Period
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {(["AM", "PM"] as const).map((p) => (
                <Box
                  key={p}
                  onClick={() => handleTimeSelect(hour, minute, p)}
                  sx={{
                    flex: 1,
                    py: 1.5,
                    textAlign: "center",
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor: period === p ? (isDark ? "#2dd4a8" : "primary.main") : isDark ? "rgba(255,255,255,0.05)" : "grey.100",
                    color: period === p ? "white" : "text.primary",
                    fontWeight: 600,
                    "&:hover": {
                      bgcolor: period === p ? (isDark ? "#2dd4a8" : "primary.main") : isDark ? "rgba(45, 212, 168, 0.2)" : "grey.200",
                    },
                  }}
                >
                  <Typography variant="body2">{p}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </ClickAwayListener>
      </Box>
    );
  };

  const renderDatePicker = () => {
    const monthStart = startOfMonth(pickerMonth);
    const monthEnd = endOfMonth(pickerMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const selectedDate = parseISO(state.date);

    return (
      <Box
        sx={{
          position: "absolute",
          top: "100%",
          left: 0,
          mt: 1,
          zIndex: 1000,
          bgcolor: isDark ? "#1a2e29" : "background.paper",
          border: 1,
          borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "divider",
          borderRadius: 2,
          p: 2,
          boxShadow: 3,
          minWidth: 320,
        }}
      >
        <ClickAwayListener onClickAway={() => setShowDatePicker(false)}>
          <Box>
            {/* Month Navigation */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <IconButton size="small" onClick={handlePrevMonth}>
                <ChevronLeft />
              </IconButton>
              <Typography variant="subtitle1" fontWeight={600}>
                {format(pickerMonth, "MMMM yyyy")}
              </Typography>
              <IconButton size="small" onClick={handleNextMonth}>
                <ChevronRight />
              </IconButton>
            </Box>

            {/* Day Headers */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: 0.5,
                mb: 1,
              }}
            >
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <Typography
                  key={day}
                  variant="caption"
                  sx={{
                    textAlign: "center",
                    fontWeight: 600,
                    color: "text.secondary",
                  }}
                >
                  {day}
                </Typography>
              ))}
            </Box>

            {/* Calendar Days */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: 0.5,
              }}
            >
              {days.map((day) => {
                const isCurrentMonth = isSameMonth(day, pickerMonth);
                const isSelected = isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                const isPastDay = isBefore(startOfDay(day), startOfDay(new Date()));
                const isDisabled = !isCurrentMonth || isPastDay;

                return (
                  <Box
                    key={day.toISOString()}
                    onClick={() => !isDisabled && handleDateSelect(day)}
                    sx={{
                      aspectRatio: "1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 1,
                      cursor: isDisabled ? "not-allowed" : "pointer",
                      opacity: isPastDay ? 0.4 : 1,
                      bgcolor: isSelected
                        ? isDark
                          ? "#2dd4a8"
                          : "primary.main"
                        : isToday
                          ? isDark
                            ? "rgba(45, 212, 168, 0.1)"
                            : "primary.lighter"
                          : "transparent",
                      color: isSelected
                        ? "white"
                        : isDisabled
                          ? "text.disabled"
                          : "text.primary",
                      fontWeight: isSelected || isToday ? 600 : 400,
                      "&:hover": !isDisabled
                        ? {
                            bgcolor: isSelected
                              ? isDark
                                ? "#2dd4a8"
                                : "primary.main"
                              : isDark
                                ? "rgba(45, 212, 168, 0.2)"
                                : "primary.lighter",
                          }
                        : {},
                    }}
                  >
                    <Typography variant="body2">{format(day, "d")}</Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </ClickAwayListener>
      </Box>
    );
  };

  // Build task data based on active tab
  const getTaskType = (): "questions" | "flashcards" | "focus-time" => {
    switch (state.activeTab) {
      case 0:
      case 1:
        return "questions";
      case 2:
        return "flashcards";
      default:
        return "focus-time";
    }
  };

  const handleSubmit = () => {
    // Validation
    const newErrors: { name?: string; date?: string; time?: string } = {};
    const now = new Date();
    const today = startOfDay(now);
    const selectedDate = parseISO(state.date);
    const selectedDateStart = startOfDay(selectedDate);

    // 1. Validate task name - REQUIRED
    const taskTitle = state.taskName.trim();
    if (!taskTitle) {
      newErrors.name = "Session name is required";
    }

    // 2. Validate date is not in the past
    if (isBefore(selectedDateStart, today)) {
      newErrors.date = "Cannot schedule tasks on past dates";
    }

    // 3. Validate time is not in the past (if today)
    if (isSameDay(selectedDate, now)) {
      const [hours, minutes] = state.time.split(":").map(Number);
      const selectedMinutes = hours * 60 + minutes;
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      if (selectedMinutes < currentMinutes) {
        newErrors.time = "Cannot schedule tasks in the past";
      }
    }

    // If there are errors, show them and don't submit
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Clear errors
    setErrors({});

    // Build task data
    const newTaskData: TaskFormData = {
      ...taskFormData!,
      type: getTaskType(),
      date: state.date,
      time: state.time,
      title: taskTitle,
      estimatedMinutes: form.estimatedTime,
      questionCount:
        state.activeTab === 1
          ? state.qbankFilters?.questionCount
          : state.activeTab === 0
            ? state.selectedSubObjectives.length
            : undefined,
      cardCount: state.activeTab === 2 ? state.cardCount : undefined,
      topic: state.activeTab === 3 ? state.topic : undefined,
    };

    // Check for collision BEFORE creating
    const timeMinutes = getTimeInMinutes(state.time);
    const duration = form.estimatedTime || 60;
    const collidingTasks = checkTimeCollision(tasks, state.date, timeMinutes, duration);

    if (collidingTasks.length > 0) {
      // Store pending data and show collision dialog
      setPendingTaskData(newTaskData);
      setConflictingTask(collidingTasks[0]);
      setShowCollisionDialog(true);
      return;
    }

    // No collision - create task normally
    createTask(newTaskData);
    closeTaskModal();
  };

  // Handler for "Move It Down" button in collision dialog
  const handleMoveDown = () => {
    if (!pendingTaskData) return;

    // Create the new task first
    createTask(pendingTaskData);

    // Get the newly created task (it will be the most recent one with matching data)
    // The task ID is generated as `task-${Date.now()}` in the store
    const newTasks = useStudyPlannerStore.getState().tasks;
    const newTask = newTasks.find(
      (t) => t.date === pendingTaskData.date && t.time === pendingTaskData.time && t.title === pendingTaskData.title
    );

    if (newTask) {
      const timeMinutes = getTimeInMinutes(pendingTaskData.time || "09:00");

      // Apply push collision (shift others down)
      const updatedTasks = applyPushCollision(
        newTask.id,
        pendingTaskData.date,
        timeMinutes,
        "down",
        newTasks
      );

      // Update all shifted tasks
      updatedTasks.forEach((updatedTask) => {
        if (updatedTask.id === newTask.id) return; // Skip the new task
        const original = newTasks.find((t) => t.id === updatedTask.id);
        if (original && original.time !== updatedTask.time) {
          updateTask(updatedTask.id, { time: updatedTask.time });
        }
      });
    }

    // Clean up
    setShowCollisionDialog(false);
    setConflictingTask(null);
    setPendingTaskData(null);
    closeTaskModal();
  };

  // Handler for "Change Time" button in collision dialog
  const handleChangeTime = () => {
    setShowCollisionDialog(false);
    setConflictingTask(null);
    setPendingTaskData(null);
    // Auto-open time picker
    setShowTimePicker(true);
  };

  const getDefaultTitle = () => {
    switch (state.activeTab) {
      case 0:
        return "Study Session";
      case 1:
        return "Question Practice";
      case 2:
        return "Flashcard Review";
      case 3:
        return "Focus Time";
      default:
        return "Study Session";
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (hours >= 12 && mins === 0) return "12h";
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  return (
    <>
    <Dialog
      open={showTaskModal}
      onClose={closeTaskModal}
      maxWidth="lg"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            maxHeight: "90vh",
            borderRadius: 3,
            bgcolor: isDark ? "rgba(13, 61, 45, 0.98)" : "background.paper",
          },
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          pb: 2,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
            {taskModalMode === "create" ? "Add Session" : "Edit Session"}
          </Typography>

          {/* Task Name */}
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="caption"
              color={errors.name ? "error" : "text.secondary"}
              sx={{ mb: 0.5, display: "block" }}
            >
              Session Name {errors.name && `- ${errors.name}`}
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="Enter session name"
              value={state.taskName}
              onChange={(e) => setTaskName(e.target.value)}
              error={!!errors.name}
              sx={{
                "& .MuiOutlinedInput-root": {
                  bgcolor: errors.name
                    ? "rgba(211, 47, 47, 0.1)"
                    : isDark
                      ? "rgba(255,255,255,0.05)"
                      : "background.paper",
                },
              }}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 2 }}>
            {/* Date Picker */}
            <Box sx={{ flex: 1, position: "relative" }}>
              <Typography
                variant="caption"
                color={errors.date ? "error" : "text.secondary"}
                sx={{ mb: 0.5, display: "block" }}
              >
                Date {errors.date && `- ${errors.date}`}
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setShowDatePicker(!showDatePicker)}
                startIcon={<Calendar />}
                color={errors.date ? "error" : "inherit"}
                sx={{
                  justifyContent: "flex-start",
                  textTransform: "none",
                  bgcolor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "background.paper",
                  borderColor: errors.date ? "error.main" : undefined,
                }}
              >
                {format(parseISO(state.date), "EEEE, MMM d, yyyy")}
              </Button>
              {showDatePicker && renderDatePicker()}
            </Box>

            {/* Time Picker */}
            <Box sx={{ width: 160, position: "relative" }}>
              <Typography
                variant="caption"
                color={errors.time ? "error" : "text.secondary"}
                sx={{ mb: 0.5, display: "block" }}
              >
                Time {errors.time && `- ${errors.time}`}
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setShowTimePicker(!showTimePicker)}
                endIcon={<Clock sx={{ fontSize: 18 }} />}
                color={errors.time ? "error" : "inherit"}
                sx={{
                  justifyContent: "space-between",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  py: 1,
                  bgcolor: errors.time
                    ? "rgba(211, 47, 47, 0.1)"
                    : isDark
                      ? "rgba(45, 212, 168, 0.15)"
                      : "rgba(144, 238, 144, 0.3)",
                  borderColor: errors.time
                    ? "error.main"
                    : isDark ? "rgba(45, 212, 168, 0.3)" : "rgba(0, 128, 0, 0.3)",
                  "&:hover": {
                    bgcolor: errors.time
                      ? "rgba(211, 47, 47, 0.15)"
                      : isDark
                        ? "rgba(45, 212, 168, 0.25)"
                        : "rgba(144, 238, 144, 0.4)",
                    borderColor: errors.time
                      ? "error.main"
                      : isDark ? "rgba(45, 212, 168, 0.5)" : "rgba(0, 128, 0, 0.5)",
                  },
                }}
              >
                {formatTimeDisplay(state.time)}
              </Button>
              {showTimePicker && renderTimePicker()}
            </Box>
          </Box>
        </Box>
        <IconButton onClick={closeTaskModal} size="small" sx={{ ml: 2 }}>
          <X />
        </IconButton>
      </DialogTitle>

      {/* Task Type Tabs */}
      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          px: 3,
          bgcolor: "inherit",
        }}
      >
        <Tabs
          value={state.activeTab}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              minHeight: 48,
            },
          }}
        >
          <Tab
            icon={<CoursesIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Courses"
          />
          <Tab
            icon={<FileQuestion sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Questions"
          />
          <Tab
            icon={<Layers sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Flashcards"
          />
          <Tab
            icon={<Clock sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Focus Time"
          />
        </Tabs>
      </Box>

      <DialogContent
        sx={{ overflow: "auto", px: 3, overscrollBehavior: "contain" }}
      >
        {/* ========== COURSES TAB ========== */}
        <TabPanel value={state.activeTab} index={0}>
          <CoursesSection form={form} />
        </TabPanel>

        {/* ========== QUESTIONS TAB ========== */}
        <TabPanel value={state.activeTab} index={1}>
          <QuestionsSection form={form} />
        </TabPanel>

        {/* ========== FLASHCARDS TAB ========== */}
        <TabPanel value={state.activeTab} index={2}>
          {/* Card Count */}
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1.5,
              }}
            >
              <Typography variant="subtitle2" fontWeight={600}>
                Number of Cards
              </Typography>
              <Chip
                label={state.cardCount || 50}
                color="primary"
                size="small"
              />
            </Box>
            <Slider
              value={state.cardCount || 50}
              onChange={(_, value) => form.setCardCount(value as number)}
              min={10}
              max={200}
              step={5}
              marks={[
                { value: 10, label: "10" },
                { value: 100, label: "100" },
                { value: 200, label: "200" },
              ]}
              sx={{
                mx: 1,
                "& .MuiSlider-track": {
                  bgcolor: isDark ? "#2dd4a8" : "primary.main",
                },
                "& .MuiSlider-thumb": {
                  bgcolor: isDark ? "#2dd4a8" : "primary.main",
                },
              }}
            />
          </Box>

          {/* Certifications for Flashcards (reuse from original) */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
              Select Decks
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Flashcard decks will be loaded from your study plan. Select
              courses above in the Courses tab to determine which decks are
              available.
            </Typography>
          </Box>
        </TabPanel>

        {/* ========== FOCUS TIME TAB ========== */}
        <TabPanel value={state.activeTab} index={3}>
          {/* Description */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Topic / Description
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="What will you be studying?"
              value={state.topic}
              onChange={(e) => setTopic(e.target.value)}
              size="small"
            />
          </Box>

          {/* Duration */}
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1.5,
              }}
            >
              <Typography variant="subtitle2" fontWeight={600}>
                Duration
              </Typography>
              <Chip
                label={formatTime(state.focusDuration)}
                color="info"
                size="small"
              />
            </Box>
            <Slider
              value={state.focusDuration}
              onChange={(_, value) => setFocusDuration(value as number)}
              min={15}
              max={720}
              step={15}
              marks={[
                { value: 15, label: "15m" },
                { value: 240, label: "4h" },
                { value: 480, label: "8h" },
                { value: 720, label: "12h" },
              ]}
              sx={{
                mx: 1,
                "& .MuiSlider-track": {
                  bgcolor: isDark ? "#2dd4a8" : "primary.main",
                },
                "& .MuiSlider-thumb": {
                  bgcolor: isDark ? "#2dd4a8" : "primary.main",
                },
              }}
            />
          </Box>
        </TabPanel>
      </DialogContent>

      {/* Footer */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: 1,
          borderColor: "divider",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Clock sx={{ fontSize: 18, color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            Est. {formatTime(form.estimatedTime)}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={closeTaskModal}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{
              bgcolor: isDark ? "#2dd4a8" : "#0f9d7a",
              "&:hover": { bgcolor: isDark ? "#1fa88a" : "#0d8a6b" },
            }}
          >
            {taskModalMode === "create" ? "Add Session" : "Save Changes"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>

    {/* Collision Confirmation Dialog */}
    <CollisionConfirmDialog
      open={showCollisionDialog}
      conflictingTask={conflictingTask}
      conflictingTaskTime={conflictingTask ? formatTimeSlot(conflictingTask) : ""}
      onClose={() => {
        setShowCollisionDialog(false);
        setConflictingTask(null);
        setPendingTaskData(null);
      }}
      onMoveDown={handleMoveDown}
      onChangeTime={handleChangeTime}
    />
    </>
  );
};

export default EditSessionModal;
