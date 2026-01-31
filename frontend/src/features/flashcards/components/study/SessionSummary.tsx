"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import {
  CheckCircle,
  EmojiEvents,
  Timer,
  TrendingUp,
} from "@mui/icons-material";
import { HealGlassCard, HealButton } from "../common";
import type { StudySessionStats } from "../../types";

interface SessionSummaryProps {
  deckTitle: string;
  stats: StudySessionStats;
  onContinue: () => void;
  onFinish: () => void;
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) return `${minutes}m ${remainingSeconds}s`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

export default function SessionSummary({
  deckTitle,
  stats,
  onContinue,
  onFinish,
}: SessionSummaryProps) {
  // Duration is calculated once when component mounts (lazy initializer)
  const [duration] = useState(() => Date.now() - stats.startTime);
  // Accuracy = cards rated "Got It" out of total reviewed
  const accuracy =
    stats.reviewedCards > 0
      ? Math.round((stats.goodCount / stats.reviewedCards) * 100)
      : 0;
  const avgTimePerCard =
    stats.reviewedCards > 0
      ? Math.round(duration / stats.reviewedCards / 1000)
      : 0;

  const statItems = [
    {
      icon: <CheckCircle sx={{ fontSize: 28 }} />,
      value: stats.reviewedCards,
      label: "Cards Reviewed",
      color: "#3b82f6",
    },
    {
      icon: <TrendingUp sx={{ fontSize: 28 }} />,
      value: `${accuracy}%`,
      label: "Accuracy",
      color: "#22c55e",
    },
    {
      icon: <Timer sx={{ fontSize: 28 }} />,
      value: formatDuration(duration),
      label: "Time Spent",
      color: "#8b5cf6",
    },
    {
      icon: <EmojiEvents sx={{ fontSize: 28 }} />,
      value: `${avgTimePerCard}s`,
      label: "Avg per Card",
      color: "#f59e0b",
    },
  ];

  // Backend uses 3 ratings: AGAIN=1, HARD=2, GOT_IT=3
  const ratingBreakdown = [
    { label: "Again", count: stats.againCount, color: "#ef4444" },
    { label: "Hard", count: stats.hardCount, color: "#f59e0b" },
    { label: "Got It", count: stats.goodCount, color: "#22c55e" },
  ];

  return (
    <HealGlassCard sx={{ maxWidth: 600, mx: "auto", textAlign: "center" }}>
      {/* Trophy Icon */}
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          bgcolor: "rgba(245, 158, 11, 0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mx: "auto",
          mb: 3,
        }}
      >
        <EmojiEvents sx={{ fontSize: 48, color: "#f59e0b" }} />
      </Box>

      {/* Title */}
      <Typography
        variant="h4"
        sx={{
          color: (theme) => theme.palette.heal.textPrimary,
          fontWeight: 700,
          mb: 1,
        }}
      >
        Session Complete!
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: (theme) => theme.palette.heal.textTertiary,
          mb: 4,
        }}
      >
        Great job studying &quot;{deckTitle}&quot;
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {statItems.map((item, index) => (
          <Grid key={index} size={{ xs: 6, sm: 3 }}>
            <HealGlassCard variant="subtle" sx={{ p: 2 }}>
              <Box sx={{ color: item.color, mb: 1 }}>{item.icon}</Box>
              <Typography
                variant="h5"
                sx={{
                  color: (theme) => theme.palette.heal.textPrimary,
                  fontWeight: 700,
                }}
              >
                {item.value}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: (theme) => theme.palette.heal.textMuted }}
              >
                {item.label}
              </Typography>
            </HealGlassCard>
          </Grid>
        ))}
      </Grid>

      {/* Rating Breakdown */}
      <Typography
        variant="subtitle2"
        sx={{
          color: (theme) => theme.palette.heal.textSecondary,
          mb: 2,
          textAlign: "left",
        }}
      >
        Rating Breakdown
      </Typography>
      <Stack spacing={1.5} sx={{ mb: 4 }}>
        {ratingBreakdown.map((rating) => (
          <Box key={rating.label}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mb: 0.5,
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: rating.color, fontWeight: 500 }}
              >
                {rating.label}
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: (theme) => theme.palette.heal.textSecondary }}
              >
                {rating.count} cards
              </Typography>
            </Box>
            <Box
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: "rgba(255, 255, 255, 0.1)",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  height: "100%",
                  width:
                    stats.reviewedCards > 0
                      ? `${(rating.count / stats.reviewedCards) * 100}%`
                      : "0%",
                  bgcolor: rating.color,
                  borderRadius: 4,
                  transition: "width 0.5s ease",
                }}
              />
            </Box>
          </Box>
        ))}
      </Stack>

      {/* Actions */}
      <Stack direction="row" spacing={2} justifyContent="center">
        <HealButton healVariant="secondary" onClick={onContinue}>
          Study More
        </HealButton>
        <HealButton healVariant="primary" onClick={onFinish}>
          Finish Session
        </HealButton>
      </Stack>
    </HealGlassCard>
  );
}
