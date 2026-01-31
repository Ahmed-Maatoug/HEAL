"use client";

import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  CircularProgress,
  Chip,
} from "@mui/material";
import {
  PlayArrow,
  Refresh,
  PlayCircleOutline,
  AccessTime,
  Timer,
} from "@mui/icons-material";
import { useMemo } from "react";
import type { ExamSession } from "@/types/session";
import { formatTime, calculateRemainingTime, isTimeLow } from "@/utils/timeFormatters";

interface SessionStatusBoxProps {
  /**
   * The active session to display
   */
  session: ExamSession;
  /**
   * Total number of questions in the exam
   */
  totalQuestions: number;
  /**
   * Called when user clicks "Continuer"
   */
  onContinue: () => void;
  /**
   * Called when user clicks "Recommencer à zéro"
   */
  onRestart: () => void;
  /**
   * Whether the restart action is in progress
   */
  isResetting?: boolean;
  /**
   * Optional custom title
   */
  title?: string;
}

/**
 * Displays session status with resume/restart options.
 * Shows progress bar, answered count, and elapsed time.
 *
 * Visible in both dark and light modes with warning-colored styling.
 */
export function SessionStatusBox({
  session,
  totalQuestions,
  onContinue,
  onRestart,
  isResetting = false,
  title = "Session en cours détectée",
}: SessionStatusBoxProps) {
  const answeredCount = Object.keys(session.answers).length;
  const progress = totalQuestions > 0
    ? Math.round((answeredCount / totalQuestions) * 100)
    : 0;

  // Calculate display time based on mode
  const displayTime = useMemo(() => {
    const isTimedMode = session.mode === "timed";

    if (isTimedMode && session.timeLimitMinutes) {
      const remainingSeconds = calculateRemainingTime(
        session.elapsedSeconds,
        session.timeLimitMinutes
      );
      const isLow = isTimeLow(remainingSeconds);

      return {
        label: "Temps restant",
        value: formatTime(remainingSeconds),
        color: isLow ? "error" : "primary",
        icon: <Timer fontSize="small" />,
        mode: "Chronométré",
      };
    } else {
      return {
        label: "Temps écoulé",
        value: formatTime(session.elapsedSeconds),
        color: "primary",
        icon: <AccessTime fontSize="small" />,
        mode: "Standard",
      };
    }
  }, [session.elapsedSeconds, session.mode, session.timeLimitMinutes]);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 2,
        borderWidth: 2,
        borderColor: "warning.main",
        bgcolor: (theme) =>
          theme.palette.mode === "dark"
            ? "rgba(245, 158, 11, 0.1)"
            : "rgba(245, 158, 11, 0.05)",
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          borderColor: "warning.dark",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0 4px 20px rgba(245, 158, 11, 0.15)"
              : "0 4px 20px rgba(245, 158, 11, 0.1)",
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            bgcolor: "rgba(245, 158, 11, 0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <PlayCircleOutline sx={{ color: "warning.main", fontSize: 24 }} />
        </Box>
        <Typography variant="subtitle1" fontWeight={600}>
          {title}
        </Typography>
      </Box>

      {/* Stats Row */}
      <Box
        sx={{
          display: "flex",
          gap: 3,
          mb: 2,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {/* Answered count */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
          >
            Répondu:
            <Typography
              component="span"
              variant="body2"
              fontWeight={600}
              color="text.primary"
            >
              {answeredCount}/{totalQuestions}
            </Typography>
            <Typography component="span" variant="body2" color="text.secondary">
              ({progress}%)
            </Typography>
          </Typography>
        </Box>

        {/* Timer Display */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Box sx={{ color: `${displayTime.color}.main` }}>
            {displayTime.icon}
          </Box>
          <Typography variant="body2" color="text.secondary">
            {displayTime.label}:{" "}
            <Typography
              component="span"
              fontWeight={600}
              color={`${displayTime.color}.main`}
            >
              {displayTime.value}
            </Typography>
          </Typography>
        </Box>

        {/* Mode Chip */}
        <Chip
          label={displayTime.mode}
          size="small"
          color={session.mode === "timed" ? "warning" : "success"}
          sx={{ fontWeight: 600 }}
        />
      </Box>

      {/* Progress Bar */}
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          mb: 3,
          height: 8,
          borderRadius: 1,
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255, 255, 255, 0.1)"
              : "rgba(0, 0, 0, 0.08)",
          "& .MuiLinearProgress-bar": {
            bgcolor: "warning.main",
            borderRadius: 1,
          },
        }}
      />

      {/* Action Buttons */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          variant="contained"
          onClick={onContinue}
          startIcon={<PlayArrow />}
          sx={{
            flex: 1,
            minWidth: 140,
            bgcolor: "primary.main",
            "&:hover": {
              bgcolor: "primary.dark",
            },
          }}
        >
          Continuer
        </Button>
        <Button
          variant="outlined"
          color="error"
          onClick={onRestart}
          disabled={isResetting}
          startIcon={
            isResetting ? <CircularProgress size={16} color="inherit" /> : <Refresh />
          }
          sx={{
            flex: 1,
            minWidth: 180,
            borderWidth: 2,
            "&:hover": {
              borderWidth: 2,
            },
          }}
        >
          Recommencer à zéro
        </Button>
      </Box>
    </Paper>
  );
}

export default SessionStatusBox;
