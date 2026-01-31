"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import type { ReviewQuality } from "../../types";

interface StudyControlsProps {
  isFlipped: boolean;
  onRate: (quality: ReviewQuality) => void;
  onFlip: () => void;
  disabled?: boolean;
  intervalInfo?: {
    again: string;
    hard: string;
    gotIt: string;
  };
}

// Backend uses: AGAIN=1, HARD=2, GOT_IT=3
const ratingConfig: {
  quality: ReviewQuality;
  label: string;
  intervalKey: "again" | "hard" | "gotIt";
  shortcut: string;
  color: string;
  bgColor: string;
  borderColor: string;
}[] = [
  {
    quality: 1,
    label: "Again",
    intervalKey: "again",
    shortcut: "1",
    color: "#ef4444",
    bgColor: "rgba(239, 68, 68, 0.15)",
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  {
    quality: 2,
    label: "Hard",
    intervalKey: "hard",
    shortcut: "2",
    color: "#f59e0b",
    bgColor: "rgba(245, 158, 11, 0.15)",
    borderColor: "rgba(245, 158, 11, 0.3)",
  },
  {
    quality: 3,
    label: "Got It",
    intervalKey: "gotIt",
    shortcut: "3",
    color: "#22c55e",
    bgColor: "rgba(34, 197, 94, 0.15)",
    borderColor: "rgba(34, 197, 94, 0.3)",
  },
];

export default function StudyControls({
  isFlipped,
  onRate,
  onFlip,
  disabled,
  intervalInfo,
}: StudyControlsProps) {
  if (!isFlipped) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <Button
          variant="contained"
          onClick={onFlip}
          disabled={disabled}
          sx={{
            background: "linear-gradient(135deg, #2dd4a8 0%, #1fa88a 100%)",
            color: "#0a2a1f",
            fontWeight: 600,
            px: 6,
            py: 2,
            fontSize: "1.1rem",
            borderRadius: 2,
            textTransform: "none",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: "-100%",
              width: "100%",
              height: "100%",
              background:
                "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)",
              transition: "left 0.5s ease",
            },
            "&:hover": {
              background: "linear-gradient(135deg, #25b892 0%, #1a9d7a 100%)",
              boxShadow: "0 0 25px rgba(45, 212, 168, 0.5)",
              "&::before": {
                left: "100%",
              },
            },
          }}
        >
          Show Answer
        </Button>
      </Box>
    );
  }

  return (
    <Stack spacing={2} sx={{ mt: 4 }}>
      <Typography
        variant="body2"
        sx={{
          textAlign: "center",
          color: (theme) => theme.palette.heal.textTertiary,
        }}
      >
        How well did you know this?
      </Typography>

      <Box
        sx={{
          display: "flex",
          gap: 2,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {ratingConfig.map(
          ({
            quality,
            label,
            intervalKey,
            shortcut,
            color,
            bgColor,
            borderColor,
          }) => (
            <Button
              key={quality}
              onClick={() => onRate(quality)}
              disabled={disabled}
              sx={{
                flex: { xs: "1 1 40%", sm: 1 },
                minWidth: 100,
                py: 2,
                borderRadius: 2,
                fontWeight: 600,
                textTransform: "none",
                transition: "all 0.3s ease",
                bgcolor: bgColor,
                color: color,
                border: `1px solid ${borderColor}`,
                "&:hover": {
                  bgcolor: bgColor.replace("0.15", "0.25"),
                  boxShadow: `0 0 15px ${borderColor}`,
                  transform: "translateY(-2px)",
                },
                "&:disabled": {
                  bgcolor: "rgba(255, 255, 255, 0.05)",
                  color: "rgba(255, 255, 255, 0.3)",
                  borderColor: "rgba(255, 255, 255, 0.1)",
                },
              }}
            >
              <Stack alignItems="center" spacing={0.5}>
                <Typography variant="body1" fontWeight={600}>
                  {label}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ opacity: 0.7, fontSize: "0.7rem" }}
                >
                  ({shortcut})
                  {intervalInfo && <> · {intervalInfo[intervalKey]}</>}
                </Typography>
              </Stack>
            </Button>
          )
        )}
      </Box>
    </Stack>
  );
}
