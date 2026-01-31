"use client";

import React from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from "@mui/material";
import {
  QuestionAnswer as FileQuestion,
  Layers,
  PlayCircle,
  AccessTime as Clock,
  MoreVert as MoreVertical,
  Check,
  SkipNext as SkipForward,
  CalendarToday as Calendar,
  Delete as Trash2,
  Edit,
  DragIndicator as GripVertical,
  Error as AlertCircle,
  Warning as WarningIcon,
  Flag as FlagIcon,
  Today as TodayIcon,
} from "@mui/icons-material";
import { format, startOfDay } from "date-fns";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { TASK_COLORS } from "../../data/mockData";
import {
  formatTime,
  getTaskCountLabel,
  calculateTaskProgress,
} from "../../utils";
import { RescheduleModal } from "./RescheduleModal";
import type { Task, TaskType } from "../../types";

interface TaskCardProps {
  task: Task;
  compact?: boolean;
  gridMode?: boolean;
  showDate?: boolean;
  draggable?: boolean;
  mini?: boolean;
  isUpNext?: boolean;
}

const TaskIcon: React.FC<{ type: TaskType; sx?: object }> = ({ type, sx }) => {
  const icons = {
    questions: FileQuestion,
    flashcards: Layers,
    video: PlayCircle,
    "focus-time": Clock,
    custom: Clock,
  };
  const IconComponent = icons[type];
  return <IconComponent sx={sx} />;
};

// Map Tailwind colors to MUI-compatible colors
const getColorStyles = (colorKey: string, isDark: boolean) => {
  const colorMap: Record<
    string,
    { bg: string; border: string; text: string; accent: string }
  > = {
    questions: {
      bg: isDark ? "rgba(147, 51, 234, 0.1)" : "#faf5ff",
      border: isDark ? "rgba(147, 51, 234, 0.3)" : "#e9d5ff",
      text: isDark ? "#c084fc" : "#7c3aed",
      accent: "#8b5cf6",
    },
    flashcards: {
      bg: isDark ? "rgba(249, 115, 22, 0.1)" : "#fff7ed",
      border: isDark ? "rgba(249, 115, 22, 0.3)" : "#fed7aa",
      text: isDark ? "#fb923c" : "#ea580c",
      accent: "#f97316",
    },
    completed: {
      bg: isDark ? "rgba(16, 185, 129, 0.1)" : "#ecfdf5",
      border: isDark ? "rgba(16, 185, 129, 0.3)" : "#a7f3d0",
      text: isDark ? "#34d399" : "#059669",
      accent: "#10b981",
    },
    overdue: {
      bg: isDark ? "rgba(239, 68, 68, 0.1)" : "#fef2f2",
      border: isDark ? "rgba(239, 68, 68, 0.3)" : "#fecaca",
      text: isDark ? "#f87171" : "#dc2626",
      accent: "#ef4444",
    },
    skipped: {
      bg: isDark ? "rgba(156, 163, 175, 0.1)" : "#f9fafb",
      border: isDark ? "rgba(156, 163, 175, 0.3)" : "#d1d5db",
      text: isDark ? "#9ca3af" : "#6b7280",
      accent: "#9ca3af",
    },
    video: {
      bg: isDark ? "rgba(59, 130, 246, 0.1)" : "#eff6ff",
      border: isDark ? "rgba(59, 130, 246, 0.3)" : "#bfdbfe",
      text: isDark ? "#60a5fa" : "#2563eb",
      accent: "#3b82f6",
    },
    "focus-time": {
      bg: isDark ? "rgba(6, 182, 212, 0.1)" : "#ecfeff",
      border: isDark ? "rgba(6, 182, 212, 0.3)" : "#a5f3fc",
      text: isDark ? "#22d3ee" : "#0891b2",
      accent: "#06b6d4",
    },
    custom: {
      bg: isDark ? "rgba(107, 114, 128, 0.1)" : "#f9fafb",
      border: isDark ? "rgba(107, 114, 128, 0.3)" : "#e5e7eb",
      text: isDark ? "#9ca3af" : "#4b5563",
      accent: "#6b7280",
    },
  };
  return colorMap[colorKey] || colorMap.custom;
};

// Memoized for performance - prevents re-renders when task data hasn't changed
export const TaskCard = React.memo(function TaskCard({
  task,
  compact = false,
  gridMode = false,
  showDate = false,
  draggable = false,
  mini = false,
  isUpNext = false,
}: TaskCardProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {
    updateTaskStatus,
    deleteTask,
    openTaskModal,
    openTaskDetailModal,
    selectTask,
    rescheduleTask,
    showNotification,
  } = useStudyPlannerStore();

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [showRescheduleModal, setShowRescheduleModal] = React.useState(false);
  const [showInfoModal, setShowInfoModal] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [showPastDeadlineDialog, setShowPastDeadlineDialog] =
    React.useState(false);
  const [showPastEditDialog, setShowPastEditDialog] = React.useState(false);
  const menuOpen = Boolean(anchorEl);

  const isCompleted = task.status === "completed";
  const isOverdue = task.status === "overdue";
  const isInProgress = task.status === "in-progress";
  const isSkipped = task.status === "skipped";

  const today = format(startOfDay(new Date()), "yyyy-MM-dd");
  const isPastDeadline = task.date < today;
  const isToday = task.date === today;

  const colorKey = isCompleted
    ? "completed"
    : isSkipped
      ? "skipped"
      : isOverdue
        ? "overdue"
        : task.type;
  const colors = getColorStyles(colorKey, isDark);

  const progress = calculateTaskProgress(task);
  const countLabel = getTaskCountLabel(task);
  const timeLabel = formatTime(task.estimatedMinutes);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMarkComplete = () => {
    updateTaskStatus(task.id, "completed");
    handleMenuClose();
  };

  const handleSkip = () => {
    updateTaskStatus(task.id, "skipped");
    handleMenuClose();
  };

  const handleMarkScheduled = () => {
    updateTaskStatus(task.id, "scheduled");
    handleMenuClose();
  };

  const handleEdit = () => {
    handleMenuClose();
    if (isPastDeadline) {
      setShowPastEditDialog(true);
      return;
    }
    selectTask(task.id);
    openTaskModal("edit");
  };

  const handleDelete = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    if (isPastDeadline) {
      setShowPastDeadlineDialog(true);
      return;
    }
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    try {
      deleteTask(task.id);
      setShowDeleteDialog(false);
      showNotification("Task deleted successfully", "success");
    } catch (error) {
      showNotification("Failed to delete task", "error");
    }
  };

  const handleReschedule = () => {
    handleMenuClose();
    // Open the EditSessionModal with date picker already visible
    selectTask(task.id);
    openTaskModal("edit", {
      type: task.type,
      date: task.date,
      time: task.time,
      title: task.title,
      estimatedMinutes: task.estimatedMinutes,
      showDatePickerOnOpen: true, // This flag makes the date picker open immediately
    });
  };

  const handleRescheduleConfirm = (taskToMove: Task, newDate: string) => {
    rescheduleTask(taskToMove.id, newDate);
  };

  const handleViewInfo = () => {
    handleMenuClose();
    setShowInfoModal(true);
  };

  const handleViewDetail = () => {
    openTaskDetailModal(task.id);
  };

  if (compact) {
    return (
      <Box
        onClick={handleViewDetail}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          p: 1,
          borderRadius: 1,
          bgcolor: colors.bg,
          cursor: "pointer",
          transition: "all 0.2s",
          opacity: isCompleted || isSkipped ? 0.6 : 1,
          "&:hover": { boxShadow: 1 },
        }}
      >
        <Box
          sx={{
            p: 0.75,
            borderRadius: 1,
            bgcolor: colors.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TaskIcon type={task.type} sx={{ fontSize: 12, color: "white" }} />
        </Box>
        <Typography
          variant="caption"
          fontWeight={500}
          sx={{
            flex: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            textDecoration: isCompleted || isSkipped ? "line-through" : "none",
            color: isCompleted || isSkipped ? "text.disabled" : colors.text,
          }}
        >
          {countLabel}
        </Typography>
        {isCompleted && <Check sx={{ fontSize: 12, color: "success.main" }} />}
        {isSkipped && (
          <SkipForward sx={{ fontSize: 12, color: "text.disabled" }} />
        )}
      </Box>
    );
  }

  return (
    <>
      <Card
        onClick={handleViewDetail}
        sx={{
          bgcolor: colors.bg,
          border: 1,
          borderColor: colors.border,
          borderRadius: gridMode ? 1.5 : 2,
          transition: "all 0.2s",
          cursor: "pointer",
          opacity: isCompleted || isSkipped ? 0.75 : 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
          "&:hover": {
            boxShadow: 3,
            transform: gridMode ? "none" : "translateY(-2px)",
            borderColor: colors.accent,
          },
        }}
      >
        {/* Task Flags - Top Right Corner */}
        {!mini && (isToday || isUpNext) && !isCompleted && !isSkipped && (
          <Box
            sx={{
              position: "absolute",
              top: gridMode ? 2 : 6,
              right: gridMode ? 2 : 6,
              display: "flex",
              gap: 0.5,
              zIndex: 1,
            }}
          >
            {isUpNext && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.25,
                  px: gridMode ? 0.5 : 0.75,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: isDark ? "rgba(239, 68, 68, 0.2)" : "#fef2f2",
                  border: "1px solid",
                  borderColor: isDark ? "rgba(239, 68, 68, 0.4)" : "#fecaca",
                }}
              >
                <FlagIcon
                  sx={{
                    fontSize: gridMode ? 10 : 12,
                    color: isDark ? "#f87171" : "#dc2626",
                  }}
                />
                {!gridMode && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: isDark ? "#f87171" : "#dc2626",
                      lineHeight: 1,
                    }}
                  >
                    UP NEXT
                  </Typography>
                )}
              </Box>
            )}
            {isToday && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.25,
                  px: gridMode ? 0.5 : 0.75,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: isDark ? "rgba(59, 130, 246, 0.2)" : "#eff6ff",
                  border: "1px solid",
                  borderColor: isDark ? "rgba(59, 130, 246, 0.4)" : "#bfdbfe",
                }}
              >
                <TodayIcon
                  sx={{
                    fontSize: gridMode ? 10 : 12,
                    color: isDark ? "#60a5fa" : "#2563eb",
                  }}
                />
                {!gridMode && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: isDark ? "#60a5fa" : "#2563eb",
                      lineHeight: 1,
                    }}
                  >
                    TODAY
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        )}

        <CardContent
          sx={{
            p: gridMode ? 0.5 : 2,
            "&:last-child": { pb: gridMode ? 0.5 : 2 },
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: gridMode ? "center" : "flex-start",
            gap: gridMode ? 0.25 : 1.5,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: gridMode ? 1 : 1.5,
                minWidth: 0,
              }}
            >
              <Box
                sx={{
                  p: gridMode ? 0.5 : 1,
                  borderRadius: gridMode ? 1 : 1.5,
                  bgcolor: colors.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <TaskIcon
                  type={task.type}
                  sx={{ fontSize: gridMode ? 12 : 16, color: "white" }}
                />
              </Box>
              {!mini && (
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant={gridMode ? "caption" : "subtitle2"}
                    fontWeight={700}
                    sx={{
                      display: "-webkit-box",
                      WebkitLineClamp: gridMode ? 1 : 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textDecoration:
                        isCompleted || isSkipped ? "line-through" : "none",
                      color:
                        isCompleted || isSkipped
                          ? "text.disabled"
                          : "text.primary",
                      lineHeight: 1.2,
                    }}
                  >
                    {task.title}
                  </Typography>
                  {!gridMode && countLabel && (
                    <Typography variant="caption" color="text.secondary">
                      {countLabel}
                    </Typography>
                  )}
                </Box>
              )}
            </Box>

            {!gridMode && !mini && (
              <IconButton size="small" onClick={handleMenuOpen} sx={{ p: 0.5 }}>
                <MoreVertical sx={{ fontSize: 18 }} />
              </IconButton>
            )}

            {gridMode && !mini && (
              <IconButton
                size="small"
                onClick={handleMenuOpen}
                sx={{
                  p: 0,
                  width: 20,
                  height: 20,
                  opacity: 0.6,
                  "&:hover": { opacity: 1 },
                }}
              >
                <MoreVertical sx={{ fontSize: 14 }} />
              </IconButton>
            )}

            <Menu
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            >
              {isCompleted || isSkipped ? (
                <MenuItem onClick={handleMarkScheduled}>
                  <ListItemIcon>
                    <Check fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Mark as Scheduled</ListItemText>
                </MenuItem>
              ) : (
                <>
                  <MenuItem onClick={handleMarkComplete}>
                    <ListItemIcon>
                      <Check fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Mark as Complete</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={handleSkip}>
                    <ListItemIcon>
                      <SkipForward fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Skip Task</ListItemText>
                  </MenuItem>
                </>
              )}
              <Divider />
              <MenuItem onClick={handleViewInfo}>
                <ListItemIcon>
                  <AlertCircle fontSize="small" />
                </ListItemIcon>
                <ListItemText>View Info</ListItemText>
              </MenuItem>
              <MenuItem onClick={handleReschedule}>
                <ListItemIcon>
                  <Calendar fontSize="small" />
                </ListItemIcon>
                <ListItemText>Reschedule</ListItemText>
              </MenuItem>
              <MenuItem onClick={handleEdit}>
                <ListItemIcon>
                  <Edit fontSize="small" />
                </ListItemIcon>
                <ListItemText>Edit Task</ListItemText>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
                <ListItemIcon>
                  <Trash2 fontSize="small" sx={{ color: "error.main" }} />
                </ListItemIcon>
                <ListItemText>Delete Task</ListItemText>
              </MenuItem>
            </Menu>
          </Box>

          {/* Status Chips */}
          {!mini && (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 0.5,
                mb: gridMode ? 0 : 1,
              }}
            >
              {isOverdue && (
                <Chip
                  label="Overdue"
                  size="small"
                  color="error"
                  sx={{
                    height: gridMode ? 16 : 22,
                    fontSize: gridMode ? 8 : 10,
                  }}
                />
              )}
              {isInProgress && (
                <Chip
                  label="Live"
                  size="small"
                  color="info"
                  sx={{
                    height: gridMode ? 16 : 22,
                    fontSize: gridMode ? 8 : 10,
                  }}
                />
              )}
            </Box>
          )}

          {/* Spacer if not grid mode to push footer down */}
          {!gridMode && <Box sx={{ flexGrow: 1 }} />}

          {/* Footer */}
          {!mini && (
            <Box
              sx={{
                mt: "auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                pt: gridMode ? 0.5 : 1,
                borderTop: gridMode ? "none" : "1px dashed",
                borderColor: "divider",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: colors.text,
                }}
              >
                <Clock sx={{ fontSize: gridMode ? 10 : 14 }} />
                <Typography
                  variant="caption"
                  fontWeight={700}
                  sx={{ fontSize: gridMode ? 10 : 12 }}
                >
                  {task.time || "09:00"}
                </Typography>
              </Box>
              {isCompleted && (
                <Check
                  sx={{ fontSize: gridMode ? 12 : 16, color: "success.main" }}
                />
              )}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Modals & Dialogs */}
      <RescheduleModal
        open={showRescheduleModal}
        task={task}
        onClose={() => setShowRescheduleModal(false)}
        onReschedule={handleRescheduleConfirm}
      />

      {/* Delete Confirmation Dialog - Orange Warning Style */}
      {showDeleteDialog && (
        <Box
          onClick={() => setShowDeleteDialog(false)}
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
              Delete Task?
            </Typography>
            <Typography
              variant="body2"
              sx={{ mb: 3, color: isDark ? "#94a3b8" : "text.secondary" }}
            >
              Are you sure you want to delete &quot;{task.title}&quot;? This action cannot be undone.
            </Typography>
            <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
              <Button
                variant="outlined"
                onClick={() => setShowDeleteDialog(false)}
                sx={{
                  minWidth: 100,
                  fontWeight: 600,
                  borderColor: isDark ? "rgba(148, 163, 184, 0.3)" : "divider",
                  color: isDark ? "#94a3b8" : "text.secondary",
                  "&:hover": {
                    borderColor: isDark ? "rgba(148, 163, 184, 0.5)" : "text.secondary",
                    bgcolor: isDark ? "rgba(148, 163, 184, 0.1)" : "action.hover",
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleConfirmDelete}
                sx={{
                  minWidth: 120,
                  bgcolor: "#f59e0b",
                  color: "#000",
                  fontWeight: 600,
                  "&:hover": {
                    bgcolor: "#d97706",
                  },
                }}
              >
                Delete Task
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      <Dialog
        open={showInfoModal}
        onClose={() => setShowInfoModal(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              bgcolor: isDark ? "rgba(22, 28, 36, 0.95)" : "background.paper",
              backdropFilter: "blur(10px)",
              border: 1,
              borderColor: "divider",
            },
          },
        }}
      >
        <DialogTitle
          sx={{ display: "flex", alignItems: "center", gap: 1.5, pb: 1 }}
        >
          <Box
            sx={{
              p: 1,
              borderRadius: 1.5,
              bgcolor: colors.accent,
              display: "flex",
            }}
          >
            <TaskIcon type={task.type} sx={{ color: "white" }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {task.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Task Information
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 0.5 }}
              >
                DATE & TIME
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {format(new Date(task.date), "EEEE, MMMM d, yyyy")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {task.time} ({timeLabel})
              </Typography>
            </Box>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 0.5 }}
              >
                STATUS
              </Typography>
              <Chip
                label={task.status}
                size="small"
                color={
                  isCompleted ? "success" : isOverdue ? "error" : "default"
                }
                sx={{ textTransform: "capitalize" }}
              />
            </Box>
            <Box sx={{ gridColumn: "span 2" }}>
              <Divider sx={{ my: 1 }} />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 0.5 }}
              >
                DETAILS
              </Typography>
              <Typography variant="body2">
                {task.type === "questions" ? (
                  <>
                    Mode: {task.metadata.mode} | Count:{" "}
                    {task.metadata.questionCount} Questions
                  </>
                ) : task.type === "flashcards" ? (
                  <>Count: {task.metadata.cardCount} Flashcards</>
                ) : task.type === "focus-time" ? (
                  <>Topic: {task.metadata.topic}</>
                ) : (
                  <>Type: {task.type}</>
                )}
              </Typography>
              {task.type === "questions" && (
                <Box
                  sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}
                >
                  {task.metadata.subjects.map((s) => (
                    <Chip key={s} label={s} size="small" variant="outlined" />
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setShowInfoModal(false)}
            variant="contained"
            fullWidth
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={showPastDeadlineDialog}
        onClose={() => setShowPastDeadlineDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <Box sx={{ textAlign: "center", py: 2 }}>
            <AlertCircle sx={{ fontSize: 64, color: "error.main", mb: 2 }} />
            <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
              Cannot Delete Past Task
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tasks that are past their deadline cannot be deleted.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
          <Button
            onClick={() => setShowPastDeadlineDialog(false)}
            variant="contained"
          >
            Got it
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={showPastEditDialog}
        onClose={() => setShowPastEditDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <Box sx={{ textAlign: "center", py: 2 }}>
            <AlertCircle sx={{ fontSize: 64, color: "warning.main", mb: 2 }} />
            <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
              Cannot Edit Past Task
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tasks that are past their deadline cannot be edited. You can only
              view them.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
          <Button
            onClick={() => setShowPastEditDialog(false)}
            variant="contained"
          >
            Got it
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});
