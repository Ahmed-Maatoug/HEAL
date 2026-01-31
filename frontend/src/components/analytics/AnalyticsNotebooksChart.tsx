"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Skeleton,
  useTheme,
  LinearProgress,
} from "@mui/material";
import { LineChart } from "@mui/x-charts/LineChart";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import NotesIcon from "@mui/icons-material/Notes";
import EditNoteIcon from "@mui/icons-material/EditNote";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import TodayIcon from "@mui/icons-material/Today";
import { useState } from "react";
import { useCountUp, useAnimatedProgressWhenVisible } from "@/shared/hooks";

export interface NotebookStats {
  totalNotes: number;
  totalAnnotations: number;
  totalBookmarks: number;
  notesThisWeek: number;
  weeklyTrend: {
    day: string;
    notes: number;
    annotations: number;
    bookmarks?: number;
    thisWeek?: number;
  }[];
  topTopics: { topic: string; noteCount: number; color: string }[];
}

interface AnalyticsNotebooksChartProps {
  stats: NotebookStats;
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

// Component for animated topic progress bar (visibility-aware)
function AnimatedTopicProgressBar({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  const theme = useTheme();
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
          height: 6,
          borderRadius: 3,
          bgcolor: theme.palette.heal.surfaceSubtle,
          "& .MuiLinearProgress-bar": {
            borderRadius: 3,
            backgroundColor: color,
            transition: "none",
          },
        }}
      />
    </Box>
  );
}

export function AnalyticsNotebooksChart({
  stats,
  isLoading,
}: AnalyticsNotebooksChartProps) {
  const theme = useTheme();

  const [visibleSeries, setVisibleSeries] = useState<string[]>([
    "Notes",
    "Annotations",
    "Bookmarks",
    "This Week",
  ]);
  const maxTopicNotes = Math.max(...stats.topTopics.map((t) => t.noteCount), 1);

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

  const summaryStats = [
    {
      label: "Total Notes",
      value: stats.totalNotes,
      icon: <NotesIcon sx={{ fontSize: 18 }} />,
      color: "#3b82f6",
      seriesKey: "Notes",
    },
    {
      label: "Annotations",
      value: stats.totalAnnotations,
      icon: <EditNoteIcon sx={{ fontSize: 18 }} />,
      color: "#8b5cf6",
      seriesKey: "Annotations",
    },
    {
      label: "Bookmarks",
      value: stats.totalBookmarks,
      icon: <BookmarkIcon sx={{ fontSize: 18 }} />,
      color: "#f59e0b",
      seriesKey: "Bookmarks",
    },
    {
      label: "This Week",
      value: stats.notesThisWeek,
      icon: <TodayIcon sx={{ fontSize: 18 }} />,
      color: "#22c55e",
      seriesKey: "This Week",
    },
  ];

  const toggleSeries = (seriesKey: string | undefined) => {
    if (!seriesKey) return;
    setVisibleSeries((prev) =>
      prev.includes(seriesKey)
        ? prev.filter((s) => s !== seriesKey)
        : [...prev, seriesKey]
    );
  };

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
            <MenuBookIcon sx={{ color: theme.palette.heal.primary }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary }}
            >
              Notebooks Progress
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.textMuted }}
            >
              Your note-taking activity
            </Typography>
          </Box>
        </Box>

        {/* Summary Stats - All toggleable for chart filtering */}
        <Box sx={{ display: "flex", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
          {summaryStats.map((stat) => {
            const isVisible = visibleSeries.includes(stat.seriesKey);

            return (
              <Box
                key={stat.label}
                onClick={() => toggleSeries(stat.seriesKey)}
                sx={{
                  flex: 1,
                  minWidth: 80,
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: theme.palette.heal.bgTertiary,
                  border: `1px solid ${isVisible ? stat.color : `${stat.color}20`}`,
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                  opacity: isVisible ? 1 : 0.4,
                  "&:hover": {
                    backgroundColor: `${stat.color}15`,
                    borderColor: stat.color,
                    boxShadow: `0 0 15px ${stat.color}30`,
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
                  <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: theme.palette.heal.textMuted,
                      fontWeight: 500,
                    }}
                  >
                    {stat.label}
                  </Typography>
                </Box>
                <AnimatedNumber value={stat.value} color={stat.color} />
              </Box>
            );
          })}
        </Box>

        {/* Weekly Activity Chart */}
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary, mb: 2 }}
        >
          Weekly Activity
        </Typography>
        <Box sx={{ width: "100%", height: 180 }}>
          <LineChart
            xAxis={[
              {
                scaleType: "point",
                data: stats.weeklyTrend.map((d) => d.day),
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
            series={[
              {
                data: stats.weeklyTrend.map((d) => d.notes),
                label: "Notes",
                color: "#3b82f6",
                curve: "monotoneX" as const,
                area: true,
                showMark: true,
              },
              {
                data: stats.weeklyTrend.map((d) => d.annotations),
                label: "Annotations",
                color: "#8b5cf6",
                curve: "monotoneX" as const,
                area: true,
                showMark: true,
              },
              {
                data: stats.weeklyTrend.map((d) => d.bookmarks ?? 2),
                label: "Bookmarks",
                color: "#f59e0b",
                curve: "monotoneX" as const,
                area: true,
                showMark: true,
              },
              {
                data: stats.weeklyTrend.map((d) => d.thisWeek ?? 3),
                label: "This Week",
                color: "#22c55e",
                curve: "monotoneX" as const,
                area: true,
                showMark: true,
              },
            ].filter((s) => visibleSeries.includes(s.label))}
            height={180}
            sx={{
              "& .MuiChartsAxis-line": {
                stroke: theme.palette.heal.border,
              },
              "& .MuiChartsAxis-tick": {
                stroke: theme.palette.heal.border,
              },
              "& .MuiAreaElement-root": {
                fillOpacity: 0.2,
              },
            }}
            slotProps={{
              legend: {
                hidden: true,
              },
            }}
          />
        </Box>

        {/* Top Topics */}
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: theme.palette.heal.textPrimary,
            mt: 3,
            mb: 2,
          }}
        >
          Notes by Topic
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {stats.topTopics.slice(0, 4).map((topic) => (
            <Box key={topic.topic}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 0.5,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.heal.textSecondary,
                    fontWeight: 500,
                  }}
                >
                  {topic.topic}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: topic.color, fontWeight: 600 }}
                >
                  {topic.noteCount} notes
                </Typography>
              </Box>
              <AnimatedTopicProgressBar
                value={(topic.noteCount / maxTopicNotes) * 100}
                color={topic.color}
              />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

export default AnalyticsNotebooksChart;
