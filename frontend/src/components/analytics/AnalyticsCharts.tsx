"use client";

import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Skeleton,
  useTheme,
  Grid2 as Grid,
} from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { PieChart } from "@mui/x-charts/PieChart";
import { LineChart } from "@mui/x-charts/LineChart";
import type {
  WeeklyActivity,
  QuestionsBreakdown,
  PerformanceTimeline,
  DifficultyPerformance,
} from "@/types/analytics";

interface AnalyticsChartsProps {
  weeklyActivity: WeeklyActivity[];
  questionsBreakdown: QuestionsBreakdown;
  performanceTimeline: PerformanceTimeline[];
  difficultyPerformance: DifficultyPerformance[];
  isLoading: boolean;
}

export function AnalyticsCharts({
  weeklyActivity,
  questionsBreakdown,
  performanceTimeline,
  difficultyPerformance,
  isLoading,
}: AnalyticsChartsProps) {
  const [visibleDonutSeries, setVisibleDonutSeries] = useState<string[]>([
    "Correct",
    "Incorrect",
    "Incomplete",
    "Unanswered",
  ]);

  const toggleDonutSeries = (label: string) => {
    setVisibleDonutSeries((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const theme = useTheme();

  if (isLoading) {
    return (
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              backgroundColor: theme.palette.heal.surface,
              border: `1px solid ${theme.palette.heal.border}`,
              borderRadius: 3,
              height: 300,
            }}
          >
            <CardContent>
              <Skeleton variant="text" width={150} sx={{ mb: 2 }} />
              <Skeleton variant="rectangular" height={200} />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              backgroundColor: theme.palette.heal.surface,
              border: `1px solid ${theme.palette.heal.border}`,
              borderRadius: 3,
              height: 300,
            }}
          >
            <CardContent>
              <Skeleton variant="text" width={150} sx={{ mb: 2 }} />
              <Skeleton
                variant="circular"
                width={200}
                height={200}
                sx={{ mx: "auto" }}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  // Prepare weekly activity data
  const weeklyActivityLabels = weeklyActivity.map((w) => w.dayOfWeek);
  const weeklyActivityValues = weeklyActivity.map((w) => w.studyHours);

  // Prepare questions breakdown data
  const pieData = [
    {
      id: 0,
      value: questionsBreakdown.correct,
      label: "Correct",
      color: theme.palette.success.main,
    },
    {
      id: 1,
      value: questionsBreakdown.incorrect,
      label: "Incorrect",
      color: theme.palette.error.main,
    },
    {
      id: 2,
      value: questionsBreakdown.incomplete,
      label: "Incomplete",
      color: theme.palette.warning.main,
    },
    {
      id: 3,
      value: questionsBreakdown.unanswered,
      label: "Unanswered",
      color: theme.palette.grey[500],
    },
  ];

  // Prepare performance timeline data
  const timelineLabels = performanceTimeline.map((p, i) => i + 1);
  const timelineValues = performanceTimeline.map((p) => p.score);

  // Prepare difficulty performance data
  const difficultyLabels = difficultyPerformance.map((d) => d.difficulty);
  const difficultyValues = difficultyPerformance.map((d) => d.successRate);

  const totalQuestions =
    questionsBreakdown.correct +
    questionsBreakdown.incorrect +
    questionsBreakdown.incomplete +
    questionsBreakdown.unanswered;

  return (
    <Grid container spacing={3}>
      {/* Weekly Study Activity Bar Chart */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          sx={{
            backgroundColor: theme.palette.heal.surface,
            border: `1px solid ${theme.palette.heal.border}`,
            borderRadius: 3,
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: theme.palette.heal.primary,
              boxShadow: theme.palette.heal.glowMd,
              transform: "translateY(-4px)",
            },
          }}
        >
          <CardContent>
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                fontWeight: 600,
                color: theme.palette.heal.textPrimary,
              }}
            >
              Weekly Study Activity
            </Typography>
            <Box sx={{ width: "100%", height: 250 }}>
              <BarChart
                xAxis={[
                  {
                    scaleType: "band",
                    data: weeklyActivityLabels,
                    tickLabelStyle: {
                      fill: theme.palette.heal.textSecondary,
                      fontSize: 12,
                    },
                  },
                ]}
                yAxis={[
                  {
                    label: "Hours",
                    tickLabelStyle: {
                      fill: theme.palette.heal.textSecondary,
                      fontSize: 11,
                    },
                  },
                ]}
                series={[
                  {
                    data: weeklyActivityValues,
                    color: theme.palette.heal.primary,
                    label: "Study Hours",
                  },
                ]}
                height={250}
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
                    hidden: true,
                  },
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Questions Overview Pie Chart */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          sx={{
            backgroundColor: theme.palette.heal.surface,
            border: `1px solid ${theme.palette.heal.border}`,
            borderRadius: 3,
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: theme.palette.heal.primary,
              boxShadow: theme.palette.heal.glowMd,
              transform: "translateY(-4px)",
            },
          }}
        >
          <CardContent>
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                fontWeight: 600,
                color: theme.palette.heal.textPrimary,
              }}
            >
              Questions Overview
            </Typography>
            <Box
              sx={{
                width: "100%",
                height: 250,
                display: "flex",
                justifyContent: "center",
              }}
            >
              {totalQuestions > 0 ? (
                <Box
                  sx={{ display: "flex", width: "100%", alignItems: "center" }}
                >
                  <Box sx={{ flex: 2, position: "relative" }}>
                    <PieChart
                      series={[
                        {
                          data: pieData.filter((d) =>
                            visibleDonutSeries.includes(d.label)
                          ),
                          innerRadius: 60,
                          outerRadius: 95,
                          paddingAngle: 3,
                          cornerRadius: 6,
                          highlightScope: {
                            faded: "global",
                            highlighted: "item",
                          },
                          cx: 110,
                          cy: 115,
                        },
                      ]}
                      height={240}
                      slotProps={{
                        legend: { hidden: true },
                      }}
                    />
                    {/* Center Label */}
                    <Box
                      sx={{
                        position: "absolute",
                        top: "50%",
                        left: "48%",
                        transform: "translate(-50%, -50%)",
                        textAlign: "center",
                        pointerEvents: "none",
                      }}
                    >
                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 700,
                          color: theme.palette.heal.textPrimary,
                          lineHeight: 1,
                        }}
                      >
                        {totalQuestions}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: theme.palette.heal.textMuted,
                          fontWeight: 500,
                        }}
                      >
                        Total
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                  >
                    {pieData.map((item) => {
                      const percentage = Math.round((item.value / totalQuestions) * 100);
                      return (
                        <Box
                          key={item.label}
                          onClick={() => toggleDonutSeries(item.label)}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            cursor: "pointer",
                            opacity: visibleDonutSeries.includes(item.label)
                              ? 1
                              : 0.4,
                            transition: "all 0.2s",
                            p: 0.75,
                            borderRadius: 1,
                            "&:hover": {
                              opacity: 0.8,
                              backgroundColor: `${item.color}15`,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: 0.5,
                              bgcolor: item.color,
                              flexShrink: 0,
                            }}
                          />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                color: theme.palette.heal.textSecondary,
                                fontWeight: 500,
                                display: "block",
                                lineHeight: 1.2,
                              }}
                            >
                              {item.label}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: item.color,
                                fontWeight: 700,
                                fontSize: "0.7rem",
                              }}
                            >
                              {item.value} ({percentage}%)
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: theme.palette.heal.textMuted }}
                  >
                    No data available
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Performance Timeline Line Chart */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          sx={{
            backgroundColor: theme.palette.heal.surface,
            border: `1px solid ${theme.palette.heal.border}`,
            borderRadius: 3,
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: theme.palette.heal.primary,
              boxShadow: theme.palette.heal.glowMd,
              transform: "translateY(-4px)",
            },
          }}
        >
          <CardContent>
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                fontWeight: 600,
                color: theme.palette.heal.textPrimary,
              }}
            >
              Performance Timeline
            </Typography>
            <Box sx={{ width: "100%", height: 250 }}>
              {performanceTimeline.length > 0 ? (
                <LineChart
                  xAxis={[
                    {
                      data: timelineLabels,
                      label: "Exam #",
                      tickLabelStyle: {
                        fill: theme.palette.heal.textSecondary,
                        fontSize: 11,
                      },
                    },
                  ]}
                  yAxis={[
                    {
                      label: "Score %",
                      min: 0,
                      max: 100,
                      tickLabelStyle: {
                        fill: theme.palette.heal.textSecondary,
                        fontSize: 11,
                      },
                    },
                  ]}
                  series={[
                    {
                      data: timelineValues,
                      color: theme.palette.heal.primary,
                      curve: "monotoneX",
                      area: true,
                      showMark: true,
                    },
                  ]}
                  height={250}
                  sx={{
                    "& .MuiChartsAxis-line": {
                      stroke: theme.palette.heal.border,
                    },
                    "& .MuiChartsAxis-tick": {
                      stroke: theme.palette.heal.border,
                    },
                    "& .MuiAreaElement-root": {
                      fill: `${theme.palette.heal.primary}30`,
                    },
                  }}
                  slotProps={{
                    legend: {
                      hidden: true,
                    },
                  }}
                />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: theme.palette.heal.textMuted }}
                  >
                    No data available
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Performance by Difficulty Bar Chart */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          sx={{
            backgroundColor: theme.palette.heal.surface,
            border: `1px solid ${theme.palette.heal.border}`,
            borderRadius: 3,
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: theme.palette.heal.primary,
              boxShadow: theme.palette.heal.glowMd,
              transform: "translateY(-4px)",
            },
          }}
        >
          <CardContent>
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                fontWeight: 600,
                color: theme.palette.heal.textPrimary,
              }}
            >
              Performance by Difficulty
            </Typography>
            <Box sx={{ width: "100%", height: 250 }}>
              <BarChart
                xAxis={[
                  {
                    scaleType: "band",
                    data: difficultyLabels,
                    tickLabelStyle: {
                      fill: theme.palette.heal.textSecondary,
                      fontSize: 12,
                    },
                  },
                ]}
                yAxis={[
                  {
                    label: "Success Rate %",
                    min: 0,
                    max: 100,
                    tickLabelStyle: {
                      fill: theme.palette.heal.textSecondary,
                      fontSize: 11,
                    },
                  },
                ]}
                series={[
                  {
                    data: difficultyValues,
                    color: theme.palette.heal.primary,
                    label: "Success Rate",
                  },
                ]}
                height={250}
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
                    hidden: true,
                  },
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default AnalyticsCharts;
