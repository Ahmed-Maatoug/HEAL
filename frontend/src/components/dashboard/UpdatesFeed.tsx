"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  useTheme,
} from "@mui/material";
import {
  NewReleases,
  School,
  EmojiEvents,
  Campaign,
  AutoAwesome,
} from "@mui/icons-material";

// Static dummy data for updates feed
const updates = [
  {
    id: 1,
    type: "new_series",
    title: "New Cardiology Series",
    description:
      "Master advanced cardiac imaging techniques with our latest course",
    date: "2 days ago",
    icon: School,
    color: "#3b82f6",
    tag: "New",
  },
  {
    id: 2,
    type: "certification",
    title: "Emergency Medicine Certification",
    description: "Get certified in emergency procedures and protocols",
    date: "1 week ago",
    icon: EmojiEvents,
    color: "#f59e0b",
    tag: "Certification",
  },
  {
    id: 3,
    type: "feature",
    title: "AI Study Assistant",
    description:
      "Try our new AI-powered study companion for personalized learning",
    date: "2 weeks ago",
    icon: AutoAwesome,
    color: "#22c55e",
    tag: "Feature",
  },
  {
    id: 4,
    type: "announcement",
    title: "Holiday Special Offer",
    description: "50% off on all premium courses this season",
    date: "3 weeks ago",
    icon: Campaign,
    color: "#ef4444",
    tag: "Promo",
  },
];

export default function UpdatesFeed() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Card
      data-tour="updates-feed"
      sx={{
        height: "100%",
        bgcolor: isDark
          ? "rgba(255, 255, 255, 0.05)"
          : "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(20px)",
        border: "1px solid",
        borderColor: isDark
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(15, 157, 122, 0.15)",
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            mb: 2.5,
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              bgcolor: isDark
                ? "rgba(45, 212, 168, 0.15)"
                : "rgba(15, 157, 122, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NewReleases
              sx={{
                color: isDark ? "#2dd4a8" : "#0f9d7a",
                fontSize: 18,
              }}
            />
          </Box>
          <Typography variant="h6" fontWeight={600}>
            What&apos;s New
          </Typography>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {updates.map((update) => {
            const Icon = update.icon;
            return (
              <Box
                key={update.id}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 2,
                  p: 2,
                  borderRadius: 2.5,
                  border: "1px solid",
                  borderColor: theme.palette.heal.border,
                  bgcolor: isDark
                    ? "rgba(255, 255, 255, 0.03)"
                    : "rgba(255, 255, 255, 0.5)",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(255, 255, 255, 0.06)"
                      : "rgba(255, 255, 255, 0.8)",
                    borderColor: `${update.color}50`,
                    transform: "translateX(4px)",
                    boxShadow: `0 4px 15px ${update.color}15`,
                  },
                }}
              >
                <Box
                  sx={{
                    bgcolor: `${update.color}20`,
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid",
                    borderColor: `${update.color}30`,
                    flexShrink: 0,
                  }}
                >
                  <Icon sx={{ color: update.color, fontSize: 20 }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 0.5,
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      sx={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "calc(100% - 60px)",
                      }}
                    >
                      {update.title}
                    </Typography>
                    <Chip
                      label={update.tag}
                      size="small"
                      sx={{
                        height: 18,
                        fontSize: "0.65rem",
                        fontWeight: 600,
                        bgcolor: `${update.color}20`,
                        color: update.color,
                        border: `1px solid ${update.color}30`,
                        "& .MuiChip-label": {
                          px: 1,
                        },
                      }}
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      lineHeight: 1.4,
                      color: theme.palette.heal.textTertiary,
                    }}
                  >
                    {update.description}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      mt: 0.5,
                      display: "block",
                      color: theme.palette.heal.textMuted,
                    }}
                  >
                    {update.date}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
}
