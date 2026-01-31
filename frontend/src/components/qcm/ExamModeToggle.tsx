"use client";

import {
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Tooltip,
  Chip,
  alpha,
} from "@mui/material";
import { Timer, TimerOff, Schedule } from "@mui/icons-material";

export type ExamMode = "standard" | "timed";

interface ExamModeToggleProps {
  mode: ExamMode;
  onModeChange: (mode: ExamMode) => void;
  timeLimitMinutes?: number | null;
  allowTimedMode?: boolean;
  disabled?: boolean;
}

/**
 * ExamModeToggle - Allows user to select between Standard (stopwatch) and Timed (countdown) modes
 *
 * Standard Mode: Chronometer counts UP - tracks how long the user takes
 * Timed Mode: Countdown timer counts DOWN from time_limit_minutes
 */
export function ExamModeToggle({
  mode,
  onModeChange,
  timeLimitMinutes = 60,
  allowTimedMode = true,
  disabled = false,
}: ExamModeToggleProps) {
  const handleChange = (
    _: React.MouseEvent<HTMLElement>,
    newMode: ExamMode | null
  ) => {
    if (newMode !== null) {
      onModeChange(newMode);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
    }
    return `${minutes} min`;
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="subtitle2"
        fontWeight={600}
        color="text.secondary"
        sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}
      >
        <Schedule sx={{ fontSize: 18 }} />
        Mode d&apos;examen
      </Typography>

      <ToggleButtonGroup
        value={mode}
        exclusive
        onChange={handleChange}
        disabled={disabled}
        sx={{
          width: "100%",
          "& .MuiToggleButton-root": {
            flex: 1,
            py: 1.5,
            px: 2,
            textTransform: "none",
            borderRadius: 2,
            border: 2,
            borderColor: "divider",
            "&.Mui-selected": {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
              borderColor: "primary.main",
              "&:hover": {
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
              },
            },
          },
        }}
      >
        {/* Standard Mode - Stopwatch */}
        <ToggleButton value="standard">
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            <TimerOff
              sx={{
                fontSize: 28,
                color: mode === "standard" ? "primary.main" : "text.secondary",
              }}
            />
            <Typography
              variant="body2"
              fontWeight={600}
              color={mode === "standard" ? "primary.main" : "text.primary"}
            >
              Standard
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Chronomètre
            </Typography>
          </Box>
        </ToggleButton>

        {/* Timed Mode - Countdown */}
        <Tooltip
          title={
            !allowTimedMode
              ? "Le mode chronométré n'est pas disponible pour cette série"
              : timeLimitMinutes
                ? `Durée: ${formatDuration(timeLimitMinutes)}`
                : "Aucune limite de temps définie"
          }
        >
          <span style={{ flex: 1 }}>
            <ToggleButton
              value="timed"
              disabled={!allowTimedMode || !timeLimitMinutes}
              sx={{ width: "100%" }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <Timer
                  sx={{
                    fontSize: 28,
                    color:
                      mode === "timed" && allowTimedMode
                        ? "primary.main"
                        : "text.secondary",
                  }}
                />
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color={
                    mode === "timed" && allowTimedMode
                      ? "primary.main"
                      : "text.primary"
                  }
                >
                  Chronométré
                </Typography>
                {timeLimitMinutes && allowTimedMode ? (
                  <Chip
                    label={formatDuration(timeLimitMinutes)}
                    size="small"
                    color={mode === "timed" ? "primary" : "default"}
                    sx={{ height: 20, fontSize: "0.7rem" }}
                  />
                ) : (
                  <Typography variant="caption" color="text.disabled">
                    Non disponible
                  </Typography>
                )}
              </Box>
            </ToggleButton>
          </span>
        </Tooltip>
      </ToggleButtonGroup>

      {/* Mode description */}
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", mt: 1.5, lineHeight: 1.5 }}
      >
        {mode === "standard" ? (
          <>
            <strong>Mode Standard:</strong> Le temps est enregistré mais
            n&apos;est pas limité. Idéal pour l&apos;apprentissage.
          </>
        ) : (
          <>
            <strong>Mode Chronométré:</strong> Simulation d&apos;examen réel.
            L&apos;examen se soumet automatiquement à la fin du temps.
          </>
        )}
      </Typography>
    </Box>
  );
}

export default ExamModeToggle;
