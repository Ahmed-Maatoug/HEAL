"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Typography,
  Chip,
  Switch,
  FormControlLabel,
  Skeleton,
  IconButton,
  useTheme,
  alpha,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import { Close, EmojiEvents, Star, Lock, LockOpen, School, Public } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import {
  useGetFacultyLeaderboardQuery,
  useGetNationalLeaderboardQuery,
  useGetUserRankAndStarsQuery,
  useUpdatePrivacyModeMutation,
  type LeaderboardPeriod,
  type LeaderboardScope,
  type Faculty,
  FACULTY_LABELS,
  PERIOD_LABELS,
  BADGE_INFO,
  formatStars,
  getRankMedal,
} from "@/api/gamificationApi";

interface LeaderboardModalProps {
  open: boolean;
  onClose: () => void;
}

const PERIOD_TABS: { label: string; value: LeaderboardPeriod }[] = [
  { label: "This Month", value: "monthly" },
  { label: "All Time", value: "all_time" },
];

export default function LeaderboardModal({ open, onClose }: LeaderboardModalProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [selectedScope, setSelectedScope] = useState<LeaderboardScope>("faculty");
  const [selectedPeriod, setSelectedPeriod] = useState<LeaderboardPeriod>("monthly");

  // Get user info to determine faculty - cached by RTK Query
  const { data: userInfo, isLoading: userLoading } = useGetUserRankAndStarsQuery();

  const userFaculty = useMemo(() => (userInfo?.faculty || "FM_TUNIS") as Faculty, [userInfo?.faculty]);

  // Fetch faculty leaderboard (only when faculty scope selected) - Performance: skip when not needed
  const { data: facultyLeaderboard, isLoading: facultyLoading } = useGetFacultyLeaderboardQuery(
    { faculty: userFaculty, period: selectedPeriod, limit: 20 },
    { skip: !open || selectedScope !== "faculty" }
  );

  // Fetch national leaderboard (only when national scope selected) - Performance: skip when not needed
  const { data: nationalLeaderboard, isLoading: nationalLoading } = useGetNationalLeaderboardQuery(
    { period: selectedPeriod, limit: 50 },
    { skip: !open || selectedScope !== "national" }
  );

  const [updatePrivacy, { isLoading: privacyLoading }] = useUpdatePrivacyModeMutation();

  // Memoized leaderboard data - Performance optimization to avoid recalculation
  const leaderboard = useMemo(() => {
    return selectedScope === "faculty" ? facultyLeaderboard : nationalLeaderboard;
  }, [selectedScope, facultyLeaderboard, nationalLeaderboard]);

  const isLoading = useMemo(
    () => (selectedScope === "faculty" ? facultyLoading : nationalLoading),
    [selectedScope, facultyLoading, nationalLoading]
  );

  const maxRankToShow = useMemo(() => (selectedScope === "faculty" ? 20 : 50), [selectedScope]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      // Store original values
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;

      // Lock scroll on both body and html
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      return () => {
        // Restore original values
        document.body.style.overflow = originalBodyOverflow;
        document.documentElement.style.overflow = originalHtmlOverflow;
      };
    }
  }, [open]);

  const handlePrivacyToggle = async () => {
    if (!userInfo) return;
    try {
      await updatePrivacy(!userInfo.privacyMode).unwrap();
    } catch (error) {
      console.error("Failed to update privacy mode:", error);
    }
  };

  const handleScopeChange = (_: React.MouseEvent<HTMLElement>, newScope: LeaderboardScope | null) => {
    if (newScope !== null) {
      setSelectedScope(newScope);
    }
  };

  // Memoized rank style function - Performance: avoid recalculating styles
  const getRankStyle = useMemo(
    () => (rank?: number) => {
      if (!rank)
        return {
          bg: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
          color: "inherit",
          shadow: "none",
        };

      if (rank === 1) {
        return {
          bg: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
          color: "#fff",
          shadow: "0 4px 12px rgba(251, 191, 36, 0.4)",
        };
      }
      if (rank === 2) {
        return {
          bg: "linear-gradient(135deg, #94a3b8 0%, #64748b 100%)",
          color: "#fff",
          shadow: "0 4px 12px rgba(148, 163, 184, 0.4)",
        };
      }
      if (rank === 3) {
        return {
          bg: "linear-gradient(135deg, #fb923c 0%, #ea580c 100%)",
          color: "#fff",
          shadow: "0 4px 12px rgba(251, 146, 60, 0.4)",
        };
      }
      return {
        bg: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
        color: "inherit",
        shadow: "none",
      };
    },
    [isDark]
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          bgcolor: isDark ? "rgba(13, 61, 45, 0.98)" : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          border: "1px solid",
          borderColor: isDark ? "rgba(45, 212, 168, 0.1)" : "rgba(0, 0, 0, 0.05)",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <EmojiEvents sx={{ color: "#f59e0b", fontSize: 28 }} />
          <Typography variant="h6" fontWeight={700}>
            Heal Rank
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 2, pb: 3 }}>
        {/* Privacy Toggle */}
        <Box
          sx={{
            mb: 2,
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <FormControlLabel
            control={
              <Switch
                checked={userInfo?.privacyMode ?? false}
                onChange={handlePrivacyToggle}
                disabled={privacyLoading || userLoading}
                size="small"
                color="primary"
              />
            }
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
                {userInfo?.privacyMode ? <Lock fontSize="small" /> : <LockOpen fontSize="small" />}
                <Typography variant="caption">Anonymous</Typography>
              </Box>
            }
            labelPlacement="start"
          />
        </Box>

        {/* Scope Toggle: Faculty vs National - Performance: Single click switches view */}
        <Box sx={{ mb: 2, display: "flex", justifyContent: "center" }}>
          <ToggleButtonGroup
            value={selectedScope}
            exclusive
            onChange={handleScopeChange}
            size="small"
            sx={{
              bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
              "& .MuiToggleButton-root": {
                px: 2,
                py: 0.75,
                fontSize: "0.85rem",
                fontWeight: 600,
                border: "none",
                "&.Mui-selected": {
                  bgcolor: theme.palette.primary.main,
                  color: "#fff",
                  "&:hover": {
                    bgcolor: theme.palette.primary.dark,
                  },
                },
              },
            }}
          >
            <ToggleButton value="faculty">
              <School sx={{ fontSize: 18, mr: 0.5 }} />
              Faculty
            </ToggleButton>
            <ToggleButton value="national">
              <Public sx={{ fontSize: 18, mr: 0.5 }} />
              National
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Show faculty name if in faculty mode */}
        {selectedScope === "faculty" && userInfo && (
          <Box sx={{ mb: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              {FACULTY_LABELS[userFaculty]}
            </Typography>
          </Box>
        )}

        {/* Period Tabs - Only Monthly and All-time for performance */}
        <Tabs
          value={selectedPeriod}
          onChange={(_, v) => setSelectedPeriod(v)}
          variant="fullWidth"
          sx={{
            mb: 2,
            "& .MuiTab-root": {
              minHeight: 40,
              fontSize: "0.8rem",
              fontWeight: 600,
            },
          }}
        >
          {PERIOD_TABS.map((tab) => (
            <Tab key={tab.value} label={tab.label} value={tab.value} />
          ))}
        </Tabs>

        {/* Current User Card - Only shown if in top N */}
        {leaderboard?.currentUserEntry && leaderboard.currentUserEntry.rank && (
          <Box
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 2,
              bgcolor: isDark ? "rgba(45, 212, 168, 0.08)" : "rgba(15, 157, 122, 0.06)",
              border: "1px solid",
              borderColor: isDark ? "rgba(45, 212, 168, 0.2)" : "rgba(15, 157, 122, 0.15)",
            }}
          >
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Your Rank ({selectedScope === "faculty" ? FACULTY_LABELS[userFaculty] : "National"} -{" "}
              {PERIOD_LABELS[selectedPeriod]})
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 1 }}>
              <Typography
                variant="h3"
                fontWeight={700}
                sx={{
                  color: isDark ? "#2dd4a8" : "#0f9d7a",
                  lineHeight: 1,
                }}
              >
                #{leaderboard.currentUserEntry.rank}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Star sx={{ color: "#fbbf24", fontSize: 22 }} />
                <Typography variant="h5" fontWeight={600}>
                  {formatStars(leaderboard.currentUserEntry.totalStars)}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* Not in top N message */}
        {leaderboard && !leaderboard.currentUserEntry && (
          <Box
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 2,
              bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
              textAlign: "center",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              You're not in the top {maxRankToShow} yet. Keep earning stars to climb the ranks!
            </Typography>
          </Box>
        )}

        {/* Leaderboard List - Performance: Virtual scrolling via max-height */}
        <List
          sx={{
            maxHeight: 380,
            overflow: "auto",
            px: 0,
            "&::-webkit-scrollbar": {
              width: 6,
            },
            "&::-webkit-scrollbar-thumb": {
              bgcolor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
              borderRadius: 3,
            },
          }}
        >
          {isLoading ? (
            // Loading skeletons
            [...Array(10)].map((_, i) => (
              <ListItem key={i} sx={{ px: 1 }}>
                <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                <Skeleton variant="text" width="60%" height={24} />
              </ListItem>
            ))
          ) : (
            <AnimatePresence>
              {leaderboard?.entries.map((entry, index) => {
                const rankStyle = getRankStyle(entry.rank);
                const medal = entry.rank ? getRankMedal(entry.rank) : null;

                return (
                  <Box
                    key={entry.userId}
                    component={motion.div}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }} // Staggered animation for smooth feel
                  >
                    <ListItem
                      sx={{
                        borderRadius: 2,
                        mb: 0.75,
                        px: 1.5,
                        py: 1,
                        background: rankStyle.bg,
                        color: rankStyle.color,
                        boxShadow: rankStyle.shadow,
                        border: entry.isCurrentUser ? `2px solid ${isDark ? "#2dd4a8" : "#0f9d7a"}` : "none",
                      }}
                    >
                      {/* Rank Display */}
                      {entry.rank && (
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: entry.rank <= 3 ? "rgba(0,0,0,0.15)" : "transparent",
                            mr: 1.5,
                            flexShrink: 0,
                          }}
                        >
                          <Typography fontWeight={700} fontSize="0.9rem">
                            {medal || `#${entry.rank}`}
                          </Typography>
                        </Box>
                      )}

                      <ListItemAvatar sx={{ minWidth: 44 }}>
                        <Avatar
                          src={entry.avatarUrl || undefined}
                          sx={{
                            width: 36,
                            height: 36,
                            bgcolor: alpha(theme.palette.primary.main, 0.2),
                            color: theme.palette.primary.main,
                            fontSize: "0.9rem",
                            fontWeight: 600,
                          }}
                        >
                          {entry.displayName.charAt(0).toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText
                        primary={
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
                            <Typography
                              fontWeight={entry.isCurrentUser ? 700 : 500}
                              fontSize="0.9rem"
                              sx={{
                                maxWidth: 140,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {entry.displayName}
                            </Typography>
                            {entry.badges.map((badge) => {
                              const badgeInfo = BADGE_INFO[badge as keyof typeof BADGE_INFO];
                              if (!badgeInfo) return null;
                              return (
                                <Chip
                                  key={badge}
                                  label={badgeInfo.emoji}
                                  size="small"
                                  sx={{
                                    bgcolor: alpha(badgeInfo.color, 0.2),
                                    height: 20,
                                    fontSize: 12,
                                    "& .MuiChip-label": {
                                      px: 0.75,
                                    },
                                  }}
                                />
                              );
                            })}
                            {selectedScope === "national" && entry.faculty && (
                              <Chip
                                label={FACULTY_LABELS[entry.faculty as Faculty]}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: "0.65rem",
                                  fontWeight: 600,
                                  bgcolor: entry.rank && entry.rank <= 3
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : isDark
                                      ? "rgba(45, 212, 168, 0.15)"
                                      : "rgba(15, 157, 122, 0.12)",
                                  color: entry.rank && entry.rank <= 3
                                    ? "inherit"
                                    : isDark
                                      ? "#2dd4a8"
                                      : "#0f9d7a",
                                  border: "1px solid",
                                  borderColor: entry.rank && entry.rank <= 3
                                    ? "rgba(255, 255, 255, 0.3)"
                                    : isDark
                                      ? "rgba(45, 212, 168, 0.25)"
                                      : "rgba(15, 157, 122, 0.2)",
                                  "& .MuiChip-label": {
                                    px: 0.75,
                                  },
                                }}
                              />
                            )}
                            {entry.isCurrentUser && (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: entry.rank && entry.rank <= 3 ? "inherit" : "text.secondary",
                                  opacity: entry.rank && entry.rank <= 3 ? 0.8 : 1,
                                }}
                              >
                                (You)
                              </Typography>
                            )}
                          </Box>
                        }
                      />

                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
                        <Star
                          sx={{
                            fontSize: 16,
                            color: entry.rank && entry.rank <= 3 ? "inherit" : "#fbbf24",
                            opacity: entry.rank && entry.rank <= 3 ? 0.9 : 1,
                          }}
                        />
                        <Typography fontWeight={600} fontSize="0.85rem">
                          {formatStars(entry.totalStars)}
                        </Typography>
                      </Box>
                    </ListItem>
                  </Box>
                );
              })}
            </AnimatePresence>
          )}

          {/* Empty state */}
          {!isLoading && leaderboard?.entries.length === 0 && (
            <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
              <EmojiEvents sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
              <Typography variant="body2">No rankings yet for {PERIOD_LABELS[selectedPeriod].toLowerCase()}</Typography>
            </Box>
          )}
        </List>
      </DialogContent>
    </Dialog>
  );
}
