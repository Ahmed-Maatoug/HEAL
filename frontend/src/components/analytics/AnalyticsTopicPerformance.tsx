"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Skeleton,
  useTheme,
  Theme,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import type { TopicMasteryRadar } from "@/types/analytics";

interface AnalyticsTopicPerformanceProps {
  topicMastery: TopicMasteryRadar[];
  isLoading: boolean;
}

function getPerformanceColor(mastery: number, theme: Theme) {
  if (mastery >= 70) return theme.palette.success.main;
  if (mastery >= 50) return theme.palette.warning.main;
  return theme.palette.error.main;
}

function TopicProgressBar({ topic }: { topic: TopicMasteryRadar }) {
  const theme = useTheme();
  const color = getPerformanceColor(topic.mastery, theme);

  return (
    <Box sx={{ mb: 2.5 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 0.75,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            color: theme.palette.heal.textPrimary,
            maxWidth: "70%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {topic.topic}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: color,
          }}
        >
          {Math.round(topic.mastery)}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={topic.mastery}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: theme.palette.heal.surfaceSubtle,
          "& .MuiLinearProgress-bar": {
            borderRadius: 4,
            backgroundColor: color,
            transition: "transform 0.4s ease",
          },
        }}
      />
    </Box>
  );
}

export function AnalyticsTopicPerformance({
  topicMastery,
  isLoading,
}: AnalyticsTopicPerformanceProps) {
  const theme = useTheme();

  if (isLoading) {
    return (
      <Card
        sx={{
          backgroundColor: theme.palette.heal.surface,
          border: `1px solid ${theme.palette.heal.border}`,
          borderRadius: 3,
        }}
      >
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            Performance by Topic
          </Typography>
          {[1, 2, 3, 4, 5].map((i) => (
            <Box key={i} sx={{ mb: 2 }}>
              <Skeleton variant="text" width="60%" sx={{ mb: 0.5 }} />
              <Skeleton
                variant="rectangular"
                height={8}
                sx={{ borderRadius: 4 }}
              />
            </Box>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Sort by mastery descending
  const sortedTopics = [...topicMastery].sort((a, b) => b.mastery - a.mastery);

  return (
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
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
          <TrendingUpIcon sx={{ color: theme.palette.heal.primary }} />
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary }}
          >
            Performance by Topic
          </Typography>
        </Box>

        {sortedTopics.length > 0 ? (
          sortedTopics.map((topic, index) => (
            <TopicProgressBar key={index} topic={topic} />
          ))
        ) : (
          <Box
            sx={{
              py: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: theme.palette.heal.textMuted }}
            >
              No topic data available
            </Typography>
          </Box>
        )}

        {/* Legend */}
        <Box
          sx={{
            display: "flex",
            gap: 3,
            mt: 3,
            pt: 2,
            borderTop: `1px solid ${theme.palette.heal.border}`,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: theme.palette.success.main,
              }}
            />
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.textMuted }}
            >
              ≥70% Excellent
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: theme.palette.warning.main,
              }}
            />
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.textMuted }}
            >
              50-70% Good
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: theme.palette.error.main,
              }}
            />
            <Typography
              variant="caption"
              sx={{ color: theme.palette.heal.textMuted }}
            >
              &lt;50% Needs Work
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default AnalyticsTopicPerformance;
