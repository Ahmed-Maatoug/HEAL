"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import {
  Close,
  ChevronLeft,
  ChevronRight,
  Fullscreen,
  FullscreenExit,
  Shuffle,
  FormatListNumbered,
  Lightbulb,
  Bookmark,
  BookmarkBorder,
} from "@mui/icons-material";
import { HealGlassCard, HealProgressBar } from "../common";
import type { StudyOrder } from "../../types";

interface StudyHeaderProps {
  deckTitle: string;
  currentIndex: number;
  totalCards: number;
  sessionDuration: string;
  isFullscreen?: boolean;
  studyOrder: StudyOrder;
  hint?: string | null;
  isBookmarked?: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleFullscreen?: () => void;
  onToggleOrder: () => void;
  canGoPrevious: boolean;
  canGoNext: boolean;
  onToggleBookmark?: () => void;
}

export default function StudyHeader({
  deckTitle,
  currentIndex,
  totalCards,
  sessionDuration,
  isFullscreen,
  studyOrder,
  hint,
  onClose,
  onPrevious,
  onNext,
  onToggleFullscreen,
  onToggleOrder,
  onToggleBookmark,
  canGoPrevious,
  canGoNext,
  isBookmarked = false,
}: StudyHeaderProps) {
  const progress = totalCards > 0 ? ((currentIndex + 1) / totalCards) * 100 : 0;

  return (
    <HealGlassCard sx={{ mb: 3, p: 2 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        {/* Left: Close and Title */}
        <Stack direction="row" alignItems="center" spacing={2}>
          <Tooltip title="Exit study mode (Esc)">
            <IconButton
              onClick={onClose}
              sx={{
                color: (theme) => theme.palette.heal.icon,
                "&:hover": {
                  color: "#ef4444",
                  bgcolor: "rgba(239, 68, 68, 0.1)",
                },
              }}
            >
              <Close />
            </IconButton>
          </Tooltip>

          <Box>
            <Typography
              variant="h6"
              sx={{
                color: (theme) => theme.palette.heal.textPrimary,
                fontWeight: 600,
                fontSize: { xs: "1rem", sm: "1.25rem" },
              }}
            >
              {deckTitle}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: (theme) => theme.palette.heal.textMuted }}
            >
              {sessionDuration}
            </Typography>
          </Box>
        </Stack>

        {/* Center: Progress */}
        <Box
          sx={{
            flex: 1,
            maxWidth: 400,
            minWidth: 200,
            display: { xs: "none", md: "block" },
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 0.5,
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: (theme) => theme.palette.heal.textTertiary }}
            >
              Progress
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: (theme) => theme.palette.heal.primary,
                fontWeight: 600,
              }}
            >
              {currentIndex + 1} / {totalCards}
            </Typography>
          </Box>
          <HealProgressBar value={progress} size="small" />
        </Box>

        {/* Right: Controls */}
        <Stack direction="row" alignItems="center" spacing={1}>
          {/* Navigation */}
          <Tooltip title="Previous card (←)">
            <span>
              <IconButton
                onClick={onPrevious}
                disabled={!canGoPrevious}
                sx={{
                  color: (theme) => theme.palette.heal.icon,
                  "&:hover": {
                    color: (theme) => theme.palette.heal.iconHover,
                    bgcolor: (theme) => theme.palette.heal.surface,
                  },
                  "&:disabled": {
                    color: (theme) => theme.palette.heal.textMuted,
                  },
                }}
              >
                <ChevronLeft />
              </IconButton>
            </span>
          </Tooltip>

          {/* Mobile Progress */}
          <Typography
            variant="body2"
            sx={{
              display: { xs: "block", md: "none" },
              color: (theme) => theme.palette.heal.primary,
              fontWeight: 600,
              minWidth: 60,
              textAlign: "center",
            }}
          >
            {currentIndex + 1}/{totalCards}
          </Typography>

          <Tooltip title="Next card (→)">
            <span>
              <IconButton
                onClick={onNext}
                disabled={!canGoNext}
                sx={{
                  color: (theme) => theme.palette.heal.icon,
                  "&:hover": {
                    color: (theme) => theme.palette.heal.iconHover,
                    bgcolor: (theme) => theme.palette.heal.surface,
                  },
                  "&:disabled": {
                    color: (theme) => theme.palette.heal.textMuted,
                  },
                }}
              >
                <ChevronRight />
              </IconButton>
            </span>
          </Tooltip>

          {/* Study Order Toggle */}
          <Tooltip
            title={
              studyOrder === "random"
                ? "Currently: Random order"
                : "Currently: Sequential order"
            }
          >
            <IconButton
              onClick={onToggleOrder}
              sx={{
                color: (theme) => theme.palette.heal.icon,
                "&:hover": {
                  color: (theme) => theme.palette.heal.primary,
                  bgcolor: (theme) => theme.palette.heal.surface,
                },
              }}
            >
              {studyOrder === "random" ? <Shuffle /> : <FormatListNumbered />}
            </IconButton>
          </Tooltip>
          {/* Bookmark Toggle */}
          {onToggleBookmark && (
            <Tooltip title={isBookmarked ? "Remove from Redo" : "Add to Redo"}>
              <IconButton
                onClick={onToggleBookmark}
                sx={{
                  color: isBookmarked
                    ? "#f59e0b"
                    : (theme) => theme.palette.heal.icon,
                  "&:hover": {
                    color: isBookmarked ? "#d97706" : "#f59e0b",
                    bgcolor: "rgba(245, 158, 11, 0.1)",
                  },
                }}
              >
                {isBookmarked ? <Bookmark /> : <BookmarkBorder />}
              </IconButton>
            </Tooltip>
          )}

          {/* Hint Button */}
          {hint && (
            <Tooltip
              title={
                <Box sx={{ p: 0.5 }}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 600, color: "#f59e0b" }}
                  >
                    Hint
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {hint}
                  </Typography>
                </Box>
              }
              arrow
              placement="bottom"
              slotProps={{
                tooltip: {
                  sx: {
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(13, 61, 45, 0.98)"
                        : "rgba(255, 255, 255, 0.98)",
                    color: (theme) => theme.palette.heal.textPrimary,
                    border: "1px solid",
                    borderColor: "#f59e0b",
                    backdropFilter: "blur(10px)",
                    maxWidth: 300,
                    p: 1.5,
                  },
                },
                arrow: {
                  sx: {
                    color: "#f59e0b",
                  },
                },
              }}
            >
              <IconButton
                sx={{
                  color: "#f59e0b",
                  "&:hover": {
                    bgcolor: "rgba(245, 158, 11, 0.15)",
                  },
                }}
              >
                <Lightbulb />
              </IconButton>
            </Tooltip>
          )}

          {/* Fullscreen Toggle */}
          {onToggleFullscreen && (
            <Tooltip title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}>
              <IconButton
                onClick={onToggleFullscreen}
                sx={{
                  color: (theme) => theme.palette.heal.icon,
                  "&:hover": {
                    color: (theme) => theme.palette.heal.iconHover,
                    bgcolor: (theme) => theme.palette.heal.surface,
                  },
                }}
              >
                {isFullscreen ? <FullscreenExit /> : <Fullscreen />}
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Box>
    </HealGlassCard>
  );
}
