"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid2 as Grid,
  LinearProgress,
  Skeleton,
  useTheme,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SchoolIcon from "@mui/icons-material/School";
import StarIcon from "@mui/icons-material/Star";
import QuizIcon from "@mui/icons-material/Quiz";
import PsychologyIcon from "@mui/icons-material/Psychology";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import LockIcon from "@mui/icons-material/Lock";
import type { Achievement } from "@/types/analytics";
import { useAnimatedProgressWhenVisible } from "@/shared/hooks";

interface AnalyticsAchievementsProps {
  achievements: Achievement[];
  isLoading: boolean;
}

const iconMap: Record<string, React.ReactNode> = {
  emoji_events: <EmojiEventsIcon />,
  school: <SchoolIcon />,
  star: <StarIcon />,
  quiz: <QuizIcon />,
  psychology: <PsychologyIcon />,
  workspace_premium: <WorkspacePremiumIcon />,
};

// Component for animated achievement progress bar (visibility-aware)
function AnimatedAchievementProgressBar({ value }: { value: number }) {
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
          backgroundColor: theme.palette.heal.surfaceSubtle,
          "& .MuiLinearProgress-bar": {
            borderRadius: 3,
            backgroundColor: theme.palette.heal.primary,
            transition: "none",
          },
        }}
      />
    </Box>
  );
}

function AchievementCard({ achievement }: { achievement: Achievement }) {
  const theme = useTheme();
  const icon = iconMap[achievement.icon] || <EmojiEventsIcon />;

  return (
    <Card
      sx={{
        backgroundColor: achievement.isUnlocked
          ? theme.palette.heal.surface
          : theme.palette.heal.surfaceSubtle,
        border: `1px solid ${
          achievement.isUnlocked
            ? theme.palette.heal.primary
            : theme.palette.heal.border
        }`,
        borderRadius: 3,
        transition: "all 0.3s ease",
        opacity: achievement.isUnlocked ? 1 : 0.7,
        "&:hover": {
          transform: achievement.isUnlocked ? "translateY(-4px)" : "none",
          boxShadow: achievement.isUnlocked
            ? theme.palette.heal.glowMd
            : "none",
        },
      }}
    >
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              backgroundColor: achievement.isUnlocked
                ? `${theme.palette.heal.primary}20`
                : theme.palette.heal.surfaceSubtle,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: achievement.isUnlocked
                ? theme.palette.heal.primary
                : theme.palette.heal.textMuted,
              position: "relative",
            }}
          >
            {achievement.isUnlocked ? (
              icon
            ) : (
              <LockIcon
                sx={{ fontSize: 20, color: theme.palette.heal.textMuted }}
              />
            )}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: achievement.isUnlocked
                  ? theme.palette.heal.textPrimary
                  : theme.palette.heal.textMuted,
                mb: 0.5,
              }}
            >
              {achievement.title}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.heal.textMuted,
                display: "block",
                mb: 1.5,
              }}
            >
              {achievement.description}
            </Typography>
            {!achievement.isUnlocked && achievement.progress !== undefined && (
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: theme.palette.heal.textMuted }}
                  >
                    Progress
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: theme.palette.heal.textSecondary }}
                  >
                    {Math.round(achievement.progress)}%
                  </Typography>
                </Box>
                <AnimatedAchievementProgressBar value={achievement.progress} />
              </Box>
            )}
            {achievement.isUnlocked && achievement.unlockedAt && (
              <Typography
                variant="caption"
                sx={{ color: theme.palette.success.main }}
              >
                Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export function AnalyticsAchievements({
  achievements,
  isLoading,
}: AnalyticsAchievementsProps) {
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
            Achievements
          </Typography>
          <Grid container spacing={2}>
            {[1, 2, 3, 4].map((i) => (
              <Grid size={{ xs: 12, sm: 6 }} key={i}>
                <Skeleton
                  variant="rectangular"
                  height={100}
                  sx={{ borderRadius: 2 }}
                />
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    );
  }

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;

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
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 3,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <EmojiEventsIcon sx={{ color: theme.palette.warning.main }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: theme.palette.heal.textPrimary }}
            >
              Achievements
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{ color: theme.palette.heal.textSecondary }}
          >
            {unlockedCount} / {achievements.length} unlocked
          </Typography>
        </Box>
        <Grid container spacing={2}>
          {achievements.map((achievement) => (
            <Grid size={{ xs: 12, sm: 6 }} key={achievement.id}>
              <AchievementCard achievement={achievement} />
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}

export default AnalyticsAchievements;
