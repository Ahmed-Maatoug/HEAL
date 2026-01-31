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
  Slider,
  Chip,
  Checkbox,
  FormControlLabel,
  TextField,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useTheme,
} from "@mui/material";
import {
  QuestionAnswer as FileQuestion,
  Layers,
  AccessTime as Clock,
  Timer,
  School as GraduationCap,
  CalendarToday as Calendar,
  Close as X,
  ExpandMore,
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
} from "date-fns";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { EXAMS } from "../../data/mockData";
import type { TaskType, QuestionMode, Certification } from "../../types";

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
      id={`task-tabpanel-${index}`}
      aria-labelledby={`task-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2, pb: 1 }}>{children}</Box>}
    </div>
  );
}

const QUESTION_MODES: {
  value: QuestionMode;
  label: string;
  description: string;
}[] = [
  {
    value: "timed",
    label: "Timed",
    description: "Simulate exam conditions with time pressure",
  },
  {
    value: "tutor",
    label: "Tutor",
    description: "See explanations after each question",
  },
  {
    value: "untimed",
    label: "Untimed",
    description: "No time limit, learn at your own pace",
  },
];

// Tab index mapping: 0=Courses, 1=Questions, 2=Flashcards, 3=Focus Time
const TASK_TYPE_MAP: Record<TaskType, number> = {
  questions: 1,
  flashcards: 2,
  "focus-time": 3,
  video: 3,
  custom: 3,
};

const INDEX_TO_TYPE: TaskType[] = [
  "questions",
  "questions",
  "flashcards",
  "focus-time",
];

export const TaskModal: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const { dashboard, closeTaskModal, setTaskFormData, createTask, showNotification } =
    useStudyPlannerStore();

  const { showTaskModal, taskModalMode, taskFormData } = dashboard;

  // Track which tab is active (0=Courses, 1=Questions, 2=Flashcards, 3=Focus)
  const [activeTab, setActiveTab] = React.useState(0);
  // Track expanded certifications
  const [expanded, setExpanded] = React.useState<string[]>([]);
  // Date picker state
  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const [pickerMonth, setPickerMonth] = React.useState<Date>(
    taskFormData?.date ? parseISO(taskFormData.date) : new Date()
  );
  // Task name state
  const [taskName, setTaskName] = React.useState("");
  // Time state
  const [taskTime, setTaskTime] = React.useState("09:00");

  if (!taskFormData) return null;

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    if (newValue > 0) {
      setTaskFormData({ type: INDEX_TO_TYPE[newValue] });
    }
  };

  const handleModeChange = (mode: QuestionMode) => {
    setTaskFormData({ mode });
  };

  // Toggle certification selection (selects/deselects all courses in that certification)
  const toggleCertification = (certification: Certification) => {
    const currentCourses = taskFormData.courses || [];
    const certCourseIds = certification.courses.map((c) => c.id);
    const allSelected = certCourseIds.every((id) =>
      currentCourses.includes(id)
    );

    let updatedCourses: string[];
    if (allSelected) {
      // Deselect all courses in this certification
      updatedCourses = currentCourses.filter(
        (id) => !certCourseIds.includes(id)
      );
    } else {
      // Select all courses in this certification
      updatedCourses = [...new Set([...currentCourses, ...certCourseIds])];
    }
    // Reset all counts when courses change so they recalculate
    setTaskFormData({
      courses: updatedCourses,
      objectivesCount: undefined,
      questionCount: undefined,
      cardCount: undefined,
    });
  };

  // Toggle individual course selection
  const toggleCourse = (courseId: string) => {
    const current = taskFormData.courses || [];
    const updated = current.includes(courseId)
      ? current.filter((id) => id !== courseId)
      : [...current, courseId];
    // Reset all counts when courses change so they recalculate
    setTaskFormData({
      courses: updated,
      objectivesCount: undefined,
      questionCount: undefined,
      cardCount: undefined,
    });
  };

  // Calculate total objectives from selected courses
  const calculateObjectives = (): number => {
    const selectedCourseIds = taskFormData.courses || [];
    let total = 0;
    for (const exam of EXAMS) {
      for (const cert of exam.certifications) {
        for (const course of cert.courses) {
          if (selectedCourseIds.includes(course.id)) {
            total += course.objectivesCount;
          }
        }
      }
    }
    return total;
  };

  // Calculate total questions from selected courses (dummy: 2x objectives)
  const calculateQuestions = (): number => {
    const selectedCourseIds = taskFormData.courses || [];
    let total = 0;
    for (const exam of EXAMS) {
      for (const cert of exam.certifications) {
        for (const course of cert.courses) {
          if (selectedCourseIds.includes(course.id)) {
            total += Math.round(course.objectivesCount * 2);
          }
        }
      }
    }
    return total;
  };

  // Calculate total flashcards from selected courses (dummy: 1.5x objectives)
  const calculateFlashcards = (): number => {
    const selectedCourseIds = taskFormData.courses || [];
    let total = 0;
    for (const exam of EXAMS) {
      for (const cert of exam.certifications) {
        for (const course of cert.courses) {
          if (selectedCourseIds.includes(course.id)) {
            total += Math.round(course.objectivesCount * 1.5);
          }
        }
      }
    }
    return total;
  };

  // Get course count based on active tab type
  const getCourseCount = (course: { objectivesCount: number }): number => {
    if (activeTab === 1) return Math.round(course.objectivesCount * 2); // Questions
    if (activeTab === 2) return Math.round(course.objectivesCount * 1.5); // Flashcards
    return course.objectivesCount; // Courses tab (objectives)
  };

  // Get count label based on active tab
  const getCountLabel = (): string => {
    if (activeTab === 1) return "questions";
    if (activeTab === 2) return "cards";
    return "obj";
  };

  // Check if certification is fully selected
  const isCertificationFullySelected = (
    certification: Certification
  ): boolean => {
    const currentCourses = taskFormData.courses || [];
    return certification.courses.every((c) => currentCourses.includes(c.id));
  };

  // Check if certification is partially selected
  const isCertificationPartiallySelected = (
    certification: Certification
  ): boolean => {
    const currentCourses = taskFormData.courses || [];
    const someSelected = certification.courses.some((c) =>
      currentCourses.includes(c.id)
    );
    const allSelected = certification.courses.every((c) =>
      currentCourses.includes(c.id)
    );
    return someSelected && !allSelected;
  };

  const handleAccordionChange = (certId: string) => {
    setExpanded((prev) =>
      prev.includes(certId)
        ? prev.filter((id) => id !== certId)
        : [...prev, certId]
    );
  };

  const handleDateSelect = (date: Date) => {
    setTaskFormData({ date: format(date, "yyyy-MM-dd") });
    setShowDatePicker(false);
  };

  const handlePrevMonth = () => {
    setPickerMonth(subMonths(pickerMonth, 1));
  };

  const handleNextMonth = () => {
    setPickerMonth(addMonths(pickerMonth, 1));
  };

  const renderDatePicker = () => {
    const monthStart = startOfMonth(pickerMonth);
    const monthEnd = endOfMonth(pickerMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const selectedDate = parseISO(taskFormData.date);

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

            return (
              <Box
                key={day.toISOString()}
                onClick={() => handleDateSelect(day)}
                sx={{
                  aspectRatio: "1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 1,
                  cursor: isCurrentMonth ? "pointer" : "default",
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
                    : !isCurrentMonth
                      ? "text.disabled"
                      : "text.primary",
                  fontWeight: isSelected || isToday ? 600 : 400,
                  "&:hover": isCurrentMonth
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
    );
  };

  const handleSubmit = () => {
    // Validate date is not in the past for create mode
    if (taskModalMode === "create") {
      const today = format(new Date(), "yyyy-MM-dd");
      if (taskFormData.date < today) {
        showNotification("Cannot create tasks in the past", "error");
        return;
      }
    }
    createTask({
      ...taskFormData,
      title: taskName || taskFormData.title,
    });
  };

  const totalObjectives = calculateObjectives();
  const totalQuestions = calculateQuestions();
  const totalFlashcards = calculateFlashcards();

  const estimatedMinutes =
    taskFormData.type === "questions"
      ? (taskFormData.questionCount ?? 0) * 2
      : taskFormData.type === "flashcards"
        ? Math.ceil((taskFormData.cardCount ?? 0) * 0.5)
        : (taskFormData.estimatedMinutes ?? 0);

  // Render certification/course hierarchy (reusable for all tabs)
  const renderCertificationHierarchy = (accentColor?: string) => (
    <>
      {EXAMS.map((exam) => (
        <Box key={exam.id} sx={{ mb: 3 }}>
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{
              mb: 1.5,
              pb: 0.5,
              borderBottom: 2,
              borderColor: isDark ? "#2dd4a8" : "primary.main",
            }}
          >
            {exam.name}
          </Typography>

          {exam.certifications.map((cert) => {
            const isFullySelected = isCertificationFullySelected(cert);
            const isPartiallySelected = isCertificationPartiallySelected(cert);
            const certCount = cert.courses.reduce(
              (sum, c) => sum + getCourseCount(c),
              0
            );
            const color = accentColor || cert.color;

            return (
              <Accordion
                key={cert.id}
                expanded={expanded.includes(cert.id)}
                onChange={() => handleAccordionChange(cert.id)}
                sx={{
                  mb: 1,
                  borderRadius: 2,
                  "&:before": { display: "none" },
                  border: 1,
                  borderColor: isFullySelected
                    ? color
                    : isPartiallySelected
                      ? "warning.main"
                      : "divider",
                  bgcolor: isFullySelected
                    ? isDark
                      ? `${color}20`
                      : `${color}10`
                    : "transparent",
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: "100%",
                      pr: 2,
                    }}
                  >
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <Checkbox
                        checked={isFullySelected}
                        indeterminate={isPartiallySelected}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleCertification(cert);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        sx={{
                          color: color,
                          "&.Mui-checked": { color: color },
                          "&.MuiCheckbox-indeterminate": { color: color },
                        }}
                      />
                      <Box
                        sx={{
                          width: 4,
                          height: 20,
                          borderRadius: 1,
                          bgcolor: color,
                        }}
                      />
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {cert.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {cert.courses.length} courses · {certCount}{" "}
                          {getCountLabel()}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0, pb: 2, px: 2 }}>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: 0.5,
                    }}
                  >
                    {cert.courses.map((course) => (
                      <FormControlLabel
                        key={course.id}
                        control={
                          <Checkbox
                            checked={(taskFormData.courses || []).includes(
                              course.id
                            )}
                            onChange={() => toggleCourse(course.id)}
                            size="small"
                            sx={{
                              color: color,
                              "&.Mui-checked": { color: color },
                            }}
                          />
                        }
                        label={
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <Typography variant="caption">
                              {course.name}
                            </Typography>
                            <Chip
                              label={getCourseCount(course)}
                              size="small"
                              sx={{
                                height: 16,
                                fontSize: 10,
                                bgcolor: isDark
                                  ? "rgba(255,255,255,0.1)"
                                  : "grey.100",
                              }}
                            />
                          </Box>
                        }
                        sx={{
                          m: 0,
                          py: 0.5,
                          px: 1,
                          borderRadius: 1,
                          bgcolor: (taskFormData.courses || []).includes(
                            course.id
                          )
                            ? isDark
                              ? `${color}15`
                              : `${color}08`
                            : "transparent",
                        }}
                      />
                    ))}
                  </Box>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      ))}
    </>
  );

  return (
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
            {taskModalMode === "create" ? "Add Task" : "Edit Task"}
          </Typography>

          {/* Task Name */}
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mb: 0.5, display: "block" }}
            >
              Task Name
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="Enter task name"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              sx={{
                "& .MuiOutlinedInput-root": {
                  bgcolor: isDark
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
                color="text.secondary"
                sx={{ mb: 0.5, display: "block" }}
              >
                Date
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setShowDatePicker(!showDatePicker)}
                startIcon={<Calendar />}
                sx={{
                  justifyContent: "flex-start",
                  textTransform: "none",
                  bgcolor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "background.paper",
                }}
              >
                {format(parseISO(taskFormData.date), "EEEE, MMM d, yyyy")}
              </Button>
              {showDatePicker && renderDatePicker()}
            </Box>

            {/* Time Picker */}
            <Box sx={{ width: 140 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 0.5, display: "block" }}
              >
                Time
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="time"
                value={taskTime}
                onChange={(e) => setTaskTime(e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.15)"
                      : "rgba(144, 238, 144, 0.3)",
                    accentColor: isDark ? "#2dd4a8" : "#0f9d7a",
                  },
                  "& .MuiOutlinedInput-input": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.15)"
                      : "rgba(144, 238, 144, 0.3)",
                    colorScheme: isDark ? "dark" : "light",
                    accentColor: isDark ? "#2dd4a8" : "#0f9d7a",
                  },
                }}
              />
            </Box>
          </Box>
        </Box>
        <IconButton onClick={closeTaskModal} size="small" sx={{ ml: 2 }}>
          <X />
        </IconButton>
      </DialogTitle>

      {/* Task Type Tabs - Moved outside DialogContent to be fixed at top */}
      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          px: 3,
          bgcolor: "inherit",
        }}
      >
        <Tabs
          value={activeTab}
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
        <TabPanel value={activeTab} index={0}>
          {/* Mode Selection */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
              Mode
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 1.5,
              }}
            >
              {QUESTION_MODES.map((mode) => (
                <Box
                  key={mode.value}
                  onClick={() => handleModeChange(mode.value)}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: 2,
                    borderColor:
                      taskFormData.mode === mode.value
                        ? "primary.main"
                        : "divider",
                    bgcolor:
                      taskFormData.mode === mode.value
                        ? isDark
                          ? "rgba(45, 212, 168, 0.1)"
                          : "primary.lighter"
                        : "transparent",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": { borderColor: "primary.main" },
                  }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    {mode.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {mode.description}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Number of Objectives */}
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
                Total Number of Objectives
              </Typography>
              <Chip
                label={taskFormData.objectivesCount ?? totalObjectives}
                color="primary"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>
            <Slider
              value={taskFormData.objectivesCount ?? totalObjectives}
              onChange={(_, value) =>
                setTaskFormData({ objectivesCount: value as number })
              }
              min={0}
              max={totalObjectives || 1}
              step={1}
              disabled={totalObjectives === 0}
              marks={
                totalObjectives > 0
                  ? [
                      { value: 0, label: "0" },
                      {
                        value: Math.floor(totalObjectives / 2),
                        label: `${Math.floor(totalObjectives / 2)}`,
                      },
                      { value: totalObjectives, label: `${totalObjectives}` },
                    ]
                  : [{ value: 0, label: "0" }]
              }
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
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5, textAlign: "center" }}
            >
              {totalObjectives > 0
                ? `Select objectives (max ${totalObjectives} from selected courses)`
                : "Select courses below to enable objective selection"}
            </Typography>
          </Box>

          {/* Certifications & Courses */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
              <GraduationCap
                sx={{ fontSize: 16, mr: 1, verticalAlign: "middle" }}
              />
              Certifications & Courses
            </Typography>
            <Box sx={{ maxHeight: 300, overflow: "auto" }}>
              {renderCertificationHierarchy()}
            </Box>
          </Box>
        </TabPanel>

        {/* ========== QUESTIONS TAB ========== */}
        <TabPanel value={activeTab} index={1}>
          {/* Mode Selection */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
              Mode
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 1.5,
              }}
            >
              {QUESTION_MODES.map((mode) => (
                <Box
                  key={mode.value}
                  onClick={() => handleModeChange(mode.value)}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: 2,
                    borderColor:
                      taskFormData.mode === mode.value
                        ? "primary.main"
                        : "divider",
                    bgcolor:
                      taskFormData.mode === mode.value
                        ? isDark
                          ? "rgba(45, 212, 168, 0.1)"
                          : "primary.lighter"
                        : "transparent",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": { borderColor: "primary.main" },
                  }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    {mode.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {mode.description}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Question Count */}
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
                Number of Questions
              </Typography>
              <Chip
                label={taskFormData.questionCount ?? totalQuestions}
                color="primary"
                size="small"
              />
            </Box>
            <Slider
              value={taskFormData.questionCount ?? totalQuestions}
              onChange={(_, value) =>
                setTaskFormData({ questionCount: value as number })
              }
              min={0}
              max={totalQuestions || 1}
              step={1}
              disabled={totalQuestions === 0}
              marks={
                totalQuestions > 0
                  ? [
                      { value: 0, label: "0" },
                      {
                        value: Math.floor(totalQuestions / 2),
                        label: `${Math.floor(totalQuestions / 2)}`,
                      },
                      { value: totalQuestions, label: `${totalQuestions}` },
                    ]
                  : [{ value: 0, label: "0" }]
              }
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
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5, textAlign: "center" }}
            >
              {totalQuestions > 0
                ? `Select questions (max ${totalQuestions} from selected courses)`
                : "Select courses below to enable question selection"}
            </Typography>
          </Box>

          {/* Certifications & Courses */}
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
                <GraduationCap
                  sx={{ fontSize: 16, mr: 1, verticalAlign: "middle" }}
                />
                Certifications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {(taskFormData.courses || []).length} courses selected ·{" "}
                {totalObjectives} objectives
              </Typography>
            </Box>
            <Box sx={{ maxHeight: 250, overflow: "auto" }}>
              {renderCertificationHierarchy()}
            </Box>
          </Box>
        </TabPanel>

        {/* ========== FLASHCARDS TAB ========== */}
        <TabPanel value={activeTab} index={2}>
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
                label={taskFormData.cardCount ?? totalFlashcards}
                color="primary"
                size="small"
              />
            </Box>
            <Slider
              value={taskFormData.cardCount ?? totalFlashcards}
              onChange={(_, value) =>
                setTaskFormData({ cardCount: value as number })
              }
              min={0}
              max={totalFlashcards || 1}
              step={1}
              disabled={totalFlashcards === 0}
              marks={
                totalFlashcards > 0
                  ? [
                      { value: 0, label: "0" },
                      {
                        value: Math.floor(totalFlashcards / 2),
                        label: `${Math.floor(totalFlashcards / 2)}`,
                      },
                      { value: totalFlashcards, label: `${totalFlashcards}` },
                    ]
                  : [{ value: 0, label: "0" }]
              }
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
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5, textAlign: "center" }}
            >
              {totalFlashcards > 0
                ? `Select cards (max ${totalFlashcards} from selected courses)`
                : "Select courses below to enable card selection"}
            </Typography>
          </Box>

          {/* Certifications & Courses */}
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
                <GraduationCap
                  sx={{ fontSize: 16, mr: 1, verticalAlign: "middle" }}
                />
                Certifications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {(taskFormData.courses || []).length} courses selected
              </Typography>
            </Box>
            <Box sx={{ maxHeight: 300, overflow: "auto" }}>
              {renderCertificationHierarchy()}
            </Box>
          </Box>
        </TabPanel>

        {/* ========== FOCUS TIME TAB ========== */}
        <TabPanel value={activeTab} index={3}>
          {/* Description */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Description
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="What will you be studying?"
              value={taskFormData.topic || ""}
              onChange={(e) => setTaskFormData({ topic: e.target.value })}
              size="small"
            />
          </Box>

          {/* Duration - Extended to 12 hours */}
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
                label={`${Math.floor((taskFormData.estimatedMinutes ?? 0) / 60)}h ${(taskFormData.estimatedMinutes ?? 0) % 60}m`}
                color="info"
                size="small"
              />
            </Box>
            <Slider
              value={taskFormData.estimatedMinutes ?? 0}
              onChange={(_, value) =>
                setTaskFormData({ estimatedMinutes: value as number })
              }
              min={0}
              max={720}
              step={15}
              marks={[
                { value: 0, label: "0" },
                { value: 360, label: "6h" },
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
          justifyContent: "flex-end",
        }}
      >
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
            {taskModalMode === "create" ? "Add Task" : "Save Changes"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};
