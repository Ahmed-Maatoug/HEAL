"use client";

import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Skeleton,
  useTheme,
  LinearProgress,
  Theme,
} from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import StyleIcon from "@mui/icons-material/Style";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RefreshIcon from "@mui/icons-material/Refresh";
import SchoolIcon from "@mui/icons-material/School";
import NewReleasesIcon from "@mui/icons-material/NewReleases";
import { useCountUp, useAnimatedProgressWhenVisible } from "@/shared/hooks";

export interface FlashcardStats {
  new: number;
  learning: number;
  review: number;
  mastered: number;
  daily: {
    day: string;
    reviewed: number;
    mastered: number;
    new?: number;
    learning?: number;
  }[];
}

interface AnalyticsFlashcardsChartProps {
  stats: FlashcardStats;
  isLoading: boolean;
}

// Component for animated number display
function AnimatedNumber({ value, color }: { value: number; color: string }) {
  const animatedValue = useCountUp({ start: 0, end: value, duration: 1200 });
  return (
    <Typography variant="h6" sx={{ fontWeight: 700, color }}>
      {animatedValue}
    </Typography>
  );
}

// Component for animated progress percentage
function AnimatedPercent({ value }: { value: number }) {
  const animatedValue = useCountUp({ start: 0, end: value, duration: 1200 });
  return <>{animatedValue}%</>;
}

// Component for animated progress bar (visibility-aware)
function AnimatedProgressBar({
  value,
  theme,
}: {
  value: number;
  theme: Theme;
}) {
  const { value: animatedValue, ref } = useAnimatedProgressWhenVisible(
    value,
    1200
  );
  return (
    <Box ref={ref}>
      <LinearProgress
        variant="determinate"
        value={animatedValue}
        sx={{
          height: 8,
          borderRadius: 4,
          bgcolor: theme.palette.heal.surfaceSubtle,
          "& .MuiLinearProgress-bar": {
            borderRadius: 4,
            background: `linear-gradient(90deg, ${theme.palette.heal.primary} 0%, #22c55e 100%)`,
            transition: "none", // Disable default transition since we're animating manually
          },
        }}
      />
    </Box>
  );
}

export function AnalyticsFlashcardsChart({
  stats,
  isLoading,
}: AnalyticsFlashcardsChartProps) {
  const theme = useTheme();

  // All series can be toggled now including New and Learning
  const [visibleSeries, setVisibleSeries] = useState<string[]>([
    "Reviewed",
    "Mastered",
    "New",
    "Learning",
  ]);

  const toggleSeries = (label: string) => {
    // Map status labels to chart series labels
    const mapLabelToSeries: Record<string, string> = {
      New: "New",
      Learning: "Learning",
      Review: "Reviewed",
      Mastered: "Mastered",
    };

    const seriesLabel = mapLabelToSeries[label];
    if (!seriesLabel) return;

    setVisibleSeries((prev) =>
      prev.includes(seriesLabel)
        ? prev.filter((s) => s !== seriesLabel)
        : [...prev, seriesLabel]
    );
  };

  const isVisible = (label: string) => {
    const mapLabelToSeries: Record<string, string> = {
      New: "New",
      Learning: "Learning",
      Review: "Reviewed",
      Mastered: "Mastered",
    };
    const seriesLabel = mapLabelToSeries[label];
    if (!seriesLabel) return true;
    return visibleSeries.includes(seriesLabel);
  };

  if (isLoading) {
    return (
      <Card
        sx={{
          backgroundColor: theme.palette.heal.surface,
          border: `1px solid ${theme.palette.heal.border}`,
          borderRadius: 3,
          height: "100%",
        }}
      >
        <CardContent>
          <Skeleton variant="text" width={200} sx={{ mb: 2 }} />
          <Skeleton variant="rectangular" height={250} />
        </CardContent>
      </Card>
    );
  }

  const total = stats.new + stats.learning + stats.review + stats.mastered;
  const masteredPercent =
    total > 0 ? Math.round((stats.mastered / total) * 100) : 0;

  const statusData = [
    {
      label: "New",
      value: stats.new,
      color: "#3b82f6",
      icon: <NewReleasesIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Learning",
      value: stats.learning,
      color: "#f59e0b",
      icon: <SchoolIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Review",
      value: stats.review,
      color: "#8b5cf6",
      icon: <RefreshIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Mastered",
      value: stats.mastered,
      color: "#22c55e",
      icon: <CheckCircleIcon sx={{ fontSize: 16 }} />,
    },
  ];

  // Enhanced chart series with New and Learning
  const chartSeries = [
    {
      data: stats.daily.map((d) => d.new ?? 0),
      label: "New",
      color: "#3b82f6",
    },
    {
      data: stats.daily.map((d) => d.learning ?? 0),
      label: "Learning",
      color: "#f59e0b",
    },
    {
      data: stats.daily.map((d) => d.reviewed),
      label: "Reviewed",
      color: "#8b5cf6",
    },
    {
      data: stats.daily.map((d) => d.mastered),
      label: "Mastered",
      color: "#22c55e",
    },
  ];

  return (
    <Card
      sx={{
        backgroundColor: theme.palette.heal.surface,
        border: `1px solid ${theme.palette.heal.border}`,
        borderRadius: 3,
        height: "100%",
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: theme.palette.heal.primary,
          boxShadow: theme.palette.heal.glowMd,
          transform: "translateY(-4px)",
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              backgroundColor: `${theme.palette.heal.primary}20`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyleIcon sx={{ color: theme.palette.heal.primary }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary }}
            >
              Flashcards Memorization
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.textMuted }}
            >
              {total} total cards • {masteredPercent}% mastered
            </Typography>
          </Box>
        </Box>

        {/* Status Cards - All toggleable for chart filtering */}
        <Box sx={{ display: "flex", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
          {statusData.map((status) => {
            const visible = isVisible(status.label);

            return (
              <Box
                key={status.label}
                onClick={() => toggleSeries(status.label)}
                sx={{
                  flex: 1,
                  minWidth: 80,
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: theme.palette.heal.bgTertiary,
                  border: `1px solid ${visible ? status.color : `${status.color}20`}`,
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                  opacity: visible ? 1 : 0.4,
                  "&:hover": {
                    backgroundColor: `${status.color}15`,
                    borderColor: status.color,
                    boxShadow: `0 0 15px ${status.color}30`,
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    mb: 0.5,
                  }}
                >
                  <Box sx={{ color: status.color }}>{status.icon}</Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: theme.palette.heal.textMuted,
                      fontWeight: 500,
                    }}
                  >
                    {status.label}
                  </Typography>
                </Box>
                <AnimatedNumber value={status.value} color={status.color} />
              </Box>
            );
          })}
        </Box>

        {/* Progress Bar with animated value */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.textSecondary }}
            >
              Overall Progress
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.primary, fontWeight: 600 }}
            >
              <AnimatedPercent value={masteredPercent} />
            </Typography>
          </Box>
          <AnimatedProgressBar value={masteredPercent} theme={theme} />
        </Box>

        {/* Daily Review Chart */}
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary, mb: 2 }}
        >
          Daily Review Activity
        </Typography>
        <Box sx={{ width: "100%", height: 200 }}>
          <BarChart
            xAxis={[
              {
                scaleType: "band",
                data: stats.daily.map((d) => d.day),
                tickLabelStyle: {
                  fill: theme.palette.heal.textSecondary,
                  fontSize: 11,
                },
              },
            ]}
            yAxis={[
              {
                tickLabelStyle: {
                  fill: theme.palette.heal.textSecondary,
                  fontSize: 10,
                },
              },
            ]}
            series={chartSeries.filter((s) => visibleSeries.includes(s.label))}
            height={200}
            sx={{
              "& .MuiChartsAxis-line": {
                stroke: theme.palette.heal.border,
              },
              "& .MuiChartsAxis-tick": {
                stroke: theme.palette.heal.border,
              },
            }}
            slotProps={{
              legend: {
                hidden: true, // Hide default legend since we use custom controls
              },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

export default AnalyticsFlashcardsChart;
