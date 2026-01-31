"use client";

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Chip,
  IconButton,
  Switch,
  Tooltip,
  useTheme,
} from "@mui/material";
import {
  QuestionAnswer as FileQuestion,
  Layers,
  PlayCircle,
  AccessTime as Clock,
  Close as X,
  PlayCircleOutline,
  Refresh,
  CheckCircle,
  ArrowForward,
  Edit,
} from "@mui/icons-material";
import { format, parseISO } from "date-fns";
import { useRouter } from "next/navigation";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { resolveTaskRoute, getCtaMode } from "../../utils/taskNavigation";
import type { Task, TaskType } from "../../types";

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

const CTA_STYLES = {
  start: {
    bg: "rgba(45,212,168,0.12)",
    border: "rgba(45,212,168,0.35)",
    text: "#2dd4a8",
    glow: "rgba(45,212,168,0.25)",
  },
  redo: {
    bg: "rgba(245,158,11,0.12)",
    border: "rgba(245,158,11,0.35)",
    text: "#f59e0b",
    glow: "rgba(245,158,11,0.25)",
  },
  completed: {
    bg: "rgba(34,197,94,0.18)",
    border: "rgba(34,197,94,0.5)",
    text: "#22c55e",
    glow: "rgba(34,197,94,0.3)",
  },
};

const CTA_ICONS = {
  start: PlayCircleOutline,
  redo: Refresh,
  completed: CheckCircle,
};

const CTA_LABELS = {
  start: "Start achieving your task goal",
  redo: "Redo this task",
  completed: "Completed",
};

export const TaskDetailModal: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const router = useRouter();

  const { dashboard, tasks, closeTaskDetailModal, openTaskModal, selectTask, updateTaskStatus } =
    useStudyPlannerStore();

  const task = React.useMemo(
    () => tasks.find((t) => t.id === dashboard.selectedTaskId) ?? null,
    [tasks, dashboard.selectedTaskId]
  );

  if (!task) return null;

  const route = resolveTaskRoute(task);
  const ctaMode = getCtaMode(task);
  const ctaStyle = CTA_STYLES[ctaMode];
  const CtaIcon = CTA_ICONS[ctaMode];

  const isCompleted = task.status === "completed";

  const handleNavigate = () => {
    if (route) {
      closeTaskDetailModal();
      router.push(route);
    }
  };

  const handleToggleComplete = () => {
    updateTaskStatus(task.id, isCompleted ? "scheduled" : "completed");
  };

  const handleEdit = () => {
    closeTaskDetailModal();
    selectTask(task.id);
    openTaskModal("edit");
  };

  const renderMetadataChips = () => {
    switch (task.type) {
      case "questions":
        return (
          <>
            <Chip label={`Mode: ${task.metadata.mode}`} size="small" variant="outlined" />
            <Chip label={`${task.metadata.questionCount} Questions`} size="small" variant="outlined" />
            {task.metadata.subjects.slice(0, 3).map((s) => (
              <Chip key={s} label={s} size="small" variant="outlined" />
            ))}
            {task.metadata.subjects.length > 3 && (
              <Chip label={`+${task.metadata.subjects.length - 3} more`} size="small" variant="outlined" />
            )}
          </>
        );
      case "flashcards":
        return (
          <>
            <Chip label={`${task.metadata.cardCount} Cards`} size="small" variant="outlined" />
            {task.metadata.subjects.slice(0, 3).map((s) => (
              <Chip key={s} label={s} size="small" variant="outlined" />
            ))}
          </>
        );
      case "video":
        return (
          <>
            <Chip label={task.metadata.videoTitle} size="small" variant="outlined" />
            <Chip label={`${task.metadata.durationMinutes} min`} size="small" variant="outlined" />
          </>
        );
      case "focus-time":
        return task.metadata.topic ? (
          <Chip label={`Topic: ${task.metadata.topic}`} size="small" variant="outlined" />
        ) : null;
      case "custom":
        return task.metadata.description ? (
          <Chip label={task.metadata.description.slice(0, 40)} size="small" variant="outlined" />
        ) : null;
      default:
        return null;
    }
  };

  return (
    <Dialog
      open={dashboard.showTaskDetailModal}
      onClose={closeTaskDetailModal}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            bgcolor: isDark ? "rgba(13, 61, 45, 0.95)" : "background.paper",
            backdropFilter: "blur(20px)",
            border: "1px solid",
            borderColor: isDark ? "rgba(45,212,168,0.2)" : "divider",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          pb: 1,
          pr: 1,
        }}
      >
        <Box
          sx={{
            p: 1,
            borderRadius: 1.5,
            bgcolor: isDark ? "rgba(45,212,168,0.15)" : "rgba(45,212,168,0.1)",
            display: "flex",
          }}
        >
          <TaskIcon type={task.type} sx={{ color: "#2dd4a8", fontSize: 20 }} />
        </Box>
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            flex: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            color: isDark ? "#f1f5f9" : "text.primary",
          }}
        >
          {task.title}
        </Typography>
        <IconButton size="small" onClick={closeTaskDetailModal} sx={{ p: 0.5 }}>
          <X sx={{ fontSize: 18, color: isDark ? "#94a3b8" : "text.secondary" }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 0, pb: 2 }}>
        {/* Meta Row */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="caption" sx={{ color: isDark ? "#94a3b8" : "text.secondary" }}>
            {format(parseISO(task.date), "EEE, MMM d")}
          </Typography>
          <Typography variant="caption" sx={{ color: isDark ? "#64748b" : "text.disabled" }}>·</Typography>
          <Typography variant="caption" sx={{ color: isDark ? "#94a3b8" : "text.secondary" }}>
            {task.time}
          </Typography>
          <Typography variant="caption" sx={{ color: isDark ? "#64748b" : "text.disabled" }}>·</Typography>
          <Chip
            label={task.type.replace("-", " ")}
            size="small"
            sx={{
              height: 20,
              fontSize: 11,
              textTransform: "capitalize",
              bgcolor: isDark ? "rgba(45,212,168,0.12)" : "rgba(45,212,168,0.1)",
              color: "#2dd4a8",
            }}
          />
          {(task.status === "completed" || task.status === "overdue") && (
            <Chip
              label={task.status}
              size="small"
              color={task.status === "completed" ? "success" : "error"}
              sx={{ height: 20, fontSize: 11, textTransform: "capitalize" }}
            />
          )}
        </Box>

        {/* Metadata Card */}
        {(() => {
          const chips = renderMetadataChips();
          if (!chips) return null;
          return (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                border: "1px solid",
                borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
                display: "flex",
                flexWrap: "wrap",
                gap: 0.75,
                mb: 2,
              }}
            >
              {chips}
            </Box>
          );
        })()}

        {/* CTA Box */}
        <Box
          sx={{
            p: 2.5,
            borderRadius: 2.5,
            bgcolor: ctaStyle.bg,
            border: `1px solid ${ctaStyle.border}`,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            cursor: ctaMode !== "completed" && route ? "pointer" : "default",
            transition: "all 0.2s ease",
            "&:hover":
              ctaMode !== "completed" && route
                ? {
                    transform: "scale(1.02)",
                    boxShadow: `0 0 16px ${ctaStyle.glow}`,
                  }
                : {},
          }}
          onClick={ctaMode !== "completed" ? handleNavigate : undefined}
        >
          <CtaIcon sx={{ fontSize: 28, color: ctaStyle.text, flexShrink: 0 }} />
          <Typography
            variant="body1"
            fontWeight={600}
            sx={{ flex: 1, color: ctaStyle.text }}
          >
            {CTA_LABELS[ctaMode]}
          </Typography>
          {ctaMode !== "completed" && (
            <Tooltip title={route ? "Go to content" : "No linked content available"}>
              <span>
                <IconButton
                  size="small"
                  disabled={!route}
                  onClick={handleNavigate}
                  sx={{
                    bgcolor: route ? ctaStyle.border : "transparent",
                    color: route ? "#fff" : "text.disabled",
                    "&:hover": route ? { bgcolor: ctaStyle.text } : {},
                  }}
                >
                  <ArrowForward sx={{ fontSize: 18 }} />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>

        {/* Review link for completed tasks */}
        {ctaMode === "completed" && route && (
          <Box sx={{ mt: 1.5, textAlign: "center" }}>
            <Typography
              variant="body2"
              component="a"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate();
              }}
              sx={{
                color: "#22c55e",
                textDecoration: "none",
                fontWeight: 600,
                cursor: "pointer",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Review this task →
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 2.5,
          pt: 0,
          justifyContent: "space-between",
          borderTop: "1px solid",
          borderColor: isDark ? "rgba(255,255,255,0.08)" : "divider",
          mt: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Switch
            checked={isCompleted}
            onChange={handleToggleComplete}
            size="small"
            color="success"
          />
          <Typography variant="body2" sx={{ color: isDark ? "#94a3b8" : "text.secondary" }}>
            Mark Complete
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={handleEdit}
          sx={{
            color: isDark ? "#94a3b8" : "text.secondary",
            "&:hover": { color: isDark ? "#f1f5f9" : "text.primary" },
          }}
        >
          <Tooltip title="Edit Task">
            <Edit sx={{ fontSize: 18 }} />
          </Tooltip>
        </IconButton>
      </DialogActions>
    </Dialog>
  );
};
