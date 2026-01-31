"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Typography,
  LinearProgress,
  alpha,
} from "@mui/material";
import { Timer, TimerOff, Warning, CheckCircle } from "@mui/icons-material";

export type ExamMode = "standard" | "timed";

interface ExamTimerProps {
  mode: ExamMode;
  timeLimitMinutes?: number | null;
  /** Initial elapsed seconds for resuming a session */
  initialElapsedSeconds?: number;
  onTimeUp?: () => void;
  onElapsedChange?: (seconds: number) => void;
  /** Called periodically (every 30s) to sync timer with backend */
  onSyncRequired?: (seconds: number) => void;
  paused?: boolean;
  showProgress?: boolean;
}

interface UseExamTimerReturn {
  elapsedSeconds: number;
  remainingSeconds: number;
  isTimeUp: boolean;
  isPaused: boolean;
  formattedTime: string;
  progressPercent: number;
  pause: () => void;
  resume: () => void;
  reset: () => void;
}

const TIMER_SYNC_INTERVAL_MS = 30000; // Sync every 30 seconds

/**
 * Custom hook for managing exam timer state
 */
export function useExamTimer({
  mode,
  timeLimitMinutes,
  initialElapsedSeconds = 0,
  onTimeUp,
  onElapsedChange,
  onSyncRequired,
  paused = false,
}: Omit<ExamTimerProps, "showProgress">): UseExamTimerReturn {
  const [elapsedSeconds, setElapsedSeconds] = useState(initialElapsedSeconds);
  const [isPaused, setIsPaused] = useState(paused);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  // Initialize timer with initial elapsed seconds (for session resume)
  useEffect(() => {
    if (!initializedRef.current && initialElapsedSeconds > 0) {
      setElapsedSeconds(initialElapsedSeconds);
      startTimeRef.current = Date.now() - initialElapsedSeconds * 1000;
      initializedRef.current = true;
    }
  }, [initialElapsedSeconds]);

  // Periodic sync to backend
  useEffect(() => {
    if (!onSyncRequired || isPaused || isTimeUp) {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
        syncIntervalRef.current = null;
      }
      return;
    }

    syncIntervalRef.current = setInterval(() => {
      onSyncRequired(elapsedSeconds);
    }, TIMER_SYNC_INTERVAL_MS);

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [onSyncRequired, elapsedSeconds, isPaused, isTimeUp]);

  const timeLimitSeconds = timeLimitMinutes ? timeLimitMinutes * 60 : null;
  const remainingSeconds =
    mode === "timed" && timeLimitSeconds
      ? Math.max(0, timeLimitSeconds - elapsedSeconds)
      : 0;

  const progressPercent =
    mode === "timed" && timeLimitSeconds
      ? (elapsedSeconds / timeLimitSeconds) * 100
      : 0;

  // Format time as MM:SS or HH:MM:SS if over an hour
  const formatTime = useCallback((seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, []);

  const formattedTime =
    mode === "timed" ? formatTime(remainingSeconds) : formatTime(elapsedSeconds);

  // Timer tick logic
  useEffect(() => {
    if (isPaused || isTimeUp) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    if (!startTimeRef.current) {
      startTimeRef.current = Date.now() - elapsedSeconds * 1000;
    }

    intervalRef.current = setInterval(() => {
      const newElapsed = Math.floor(
        (Date.now() - (startTimeRef.current || Date.now())) / 1000
      );
      setElapsedSeconds(newElapsed);
      onElapsedChange?.(newElapsed);

      // Check for time up in timed mode
      if (mode === "timed" && timeLimitSeconds && newElapsed >= timeLimitSeconds) {
        setIsTimeUp(true);
        onTimeUp?.();
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPaused, isTimeUp, mode, timeLimitSeconds, onTimeUp, onElapsedChange, elapsedSeconds]);

  // Handle external pause prop changes
  useEffect(() => {
    setIsPaused(paused);
  }, [paused]);

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    // Adjust start time to account for pause duration
    if (startTimeRef.current) {
      startTimeRef.current = Date.now() - elapsedSeconds * 1000;
    }
    setIsPaused(false);
  }, [elapsedSeconds]);

  const reset = useCallback((resetToInitial = false) => {
    const newElapsed = resetToInitial ? initialElapsedSeconds : 0;
    setElapsedSeconds(newElapsed);
    setIsTimeUp(false);
    startTimeRef.current = newElapsed > 0 ? Date.now() - newElapsed * 1000 : null;
    initializedRef.current = false;
  }, [initialElapsedSeconds]);

  return {
    elapsedSeconds,
    remainingSeconds,
    isTimeUp,
    isPaused,
    formattedTime,
    progressPercent,
    pause,
    resume,
    reset,
  };
}

/**
 * ExamTimer - Visual timer component for QCM exams
 *
 * Standard Mode: Shows elapsed time (counting up)
 * Timed Mode: Shows remaining time (counting down) with progress bar
 */
export function ExamTimer({
  mode,
  timeLimitMinutes,
  initialElapsedSeconds,
  onTimeUp,
  onElapsedChange,
  onSyncRequired,
  paused = false,
  showProgress = true,
}: ExamTimerProps) {
  const {
    formattedTime,
    isTimeUp,
    progressPercent,
    remainingSeconds,
  } = useExamTimer({
    mode,
    timeLimitMinutes,
    initialElapsedSeconds,
    onTimeUp,
    onElapsedChange,
    onSyncRequired,
    paused,
  });

  // Determine timer color based on remaining time
  const getTimerColor = (): "default" | "warning" | "error" | "success" => {
    if (mode === "standard") return "default";
    if (isTimeUp) return "error";

    const timeLimitSeconds = timeLimitMinutes ? timeLimitMinutes * 60 : 0;
    const percentRemaining = (remainingSeconds / timeLimitSeconds) * 100;

    if (percentRemaining <= 10) return "error";
    if (percentRemaining <= 25) return "warning";
    return "default";
  };

  const timerColor = getTimerColor();

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Chip
        icon={mode === "timed" ? <Timer /> : <TimerOff />}
        label={formattedTime}
        color={timerColor}
        variant={timerColor === "default" ? "outlined" : "filled"}
        sx={{
          fontWeight: 700,
          fontFamily: "monospace",
          fontSize: "0.95rem",
          "& .MuiChip-icon": {
            fontSize: 18,
          },
          ...(timerColor === "error" && {
            animation: "pulse 1s infinite",
            "@keyframes pulse": {
              "0%, 100%": { opacity: 1 },
              "50%": { opacity: 0.7 },
            },
          }),
        }}
      />

      {/* Progress indicator for timed mode */}
      {mode === "timed" && showProgress && (
        <Box sx={{ width: 60, display: { xs: "none", sm: "block" } }}>
          <LinearProgress
            variant="determinate"
            value={100 - progressPercent}
            color={timerColor === "default" ? "primary" : timerColor}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: (theme) => alpha(theme.palette.divider, 0.3),
            }}
          />
        </Box>
      )}
    </Box>
  );
}

/**
 * TimeUpDialog - Modal shown when time runs out in timed mode
 */
interface TimeUpDialogProps {
  open: boolean;
  onSubmit: () => void;
  onRequestExtension?: () => void;
  answeredCount: number;
  totalCount: number;
}

export function TimeUpDialog({
  open,
  onSubmit,
  onRequestExtension,
  answeredCount,
  totalCount,
}: TimeUpDialogProps) {
  const unanswered = totalCount - answeredCount;

  return (
    <Dialog
      open={open}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown
      sx={{
        "& .MuiDialog-paper": {
          borderRadius: 3,
          overflow: "hidden",
        },
      }}
    >
      {/* Warning header */}
      <Box
        sx={{
          bgcolor: "error.main",
          color: "white",
          py: 3,
          px: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <Warning sx={{ fontSize: 40 }} />
        <Typography variant="h5" fontWeight={700}>
          Temps écoulé !
        </Typography>
      </Box>

      <DialogContent sx={{ pt: 3 }}>
        <DialogContentText sx={{ mb: 2 }}>
          Le temps imparti pour cet examen est terminé. Vos réponses vont être
          soumises automatiquement.
        </DialogContentText>

        {/* Progress summary */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            p: 2,
            bgcolor: "action.hover",
            borderRadius: 2,
            mb: 2,
          }}
        >
          <Box sx={{ flex: 1, textAlign: "center" }}>
            <Typography variant="h4" fontWeight={700} color="success.main">
              {answeredCount}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Répondues
            </Typography>
          </Box>
          <Box sx={{ flex: 1, textAlign: "center" }}>
            <Typography
              variant="h4"
              fontWeight={700}
              color={unanswered > 0 ? "warning.main" : "text.secondary"}
            >
              {unanswered}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Non répondues
            </Typography>
          </Box>
        </Box>

        {unanswered > 0 && (
          <Typography variant="body2" color="warning.main" sx={{ mb: 1 }}>
            Attention: {unanswered} question{unanswered > 1 ? "s" : ""} non
            répondue{unanswered > 1 ? "s" : ""} sera{unanswered > 1 ? "ont" : ""}{" "}
            comptée{unanswered > 1 ? "s" : ""} comme incorrecte
            {unanswered > 1 ? "s" : ""}.
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        {onRequestExtension && (
          <Button variant="outlined" onClick={onRequestExtension}>
            Demander une extension
          </Button>
        )}
        <Button
          variant="contained"
          color="primary"
          onClick={onSubmit}
          startIcon={<CheckCircle />}
          sx={{ fontWeight: 600 }}
        >
          Soumettre l&apos;examen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ExamTimer;
