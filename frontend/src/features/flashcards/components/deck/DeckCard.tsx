"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Stack from "@mui/material/Stack";
import {
  PlayArrow,
  Edit,
  DeleteOutline,
  ContentCopy,
  Schedule,
  Style,
  CheckCircle,
  ReportProblem,
  Settings,
} from "@mui/icons-material";
import Link from "next/link";
import { HealGlassCard, HealStatusChip, HealProgressBar } from "../common";
import type { Deck } from "../../types";

interface DeckCardProps {
  deck: Deck;
  isOwner: boolean;
  unmasteredThreshold: number;
  onStudy: (deckId: number) => void;
  onEdit?: (deck: Deck) => void;
  onDelete?: (deckId: number) => void;
  onCopy?: (deckId: number) => void;
  isCopying?: boolean;
}

function formatRelativeTime(dateString: string | null | undefined): string {
  if (!dateString) return "Never";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / (1000 * 60));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    // Past
    if (diffMins > -60) return `${Math.abs(diffMins)}m ago`;
    if (diffHours > -24) return `${Math.abs(diffHours)}h ago`;
    return `${Math.abs(diffDays)}d ago`;
  } else {
    // Future
    if (diffMins < 60) return `in ${diffMins}m`;
    if (diffHours < 24) return `in ${diffHours}h`;
    return `in ${diffDays}d`;
  }
}

export default function DeckCard({
  deck,
  isOwner,
  unmasteredThreshold,
  onStudy,
  onEdit,
  onDelete,
  onCopy,
  isCopying,
}: DeckCardProps) {
  const progress =
    deck.cardCount > 0 ? (deck.masteredCount / deck.cardCount) * 100 : 0;
  const isMastered =
    deck.cardCount > 0 && deck.masteredCount === deck.cardCount;
  const isUnmastered =
    (deck.deckAgainHardCount ?? 0) >= unmasteredThreshold &&
    unmasteredThreshold > 0;
  const isDue =
    deck.deckNextReviewAt && new Date(deck.deckNextReviewAt) <= new Date();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "EASY":
        return "#22c55e";
      case "MEDIUM":
        return "#f59e0b";
      case "HARD":
        return "#ef4444";
      default:
        return "#3b82f6";
    }
  };

  return (
    <HealGlassCard variant="interactive" sx={{ height: "100%" }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          gap: 2,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Link
              href={`/flashcards/${deck.id}`}
              style={{ textDecoration: "none" }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: (theme) => theme.palette.heal.textPrimary,
                  fontWeight: 600,
                  mb: 0.5,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  "&:hover": {
                    color: (theme) => theme.palette.heal.primary,
                  },
                  transition: "color 0.2s ease",
                }}
              >
                {deck.title}
              </Typography>
            </Link>
            {deck.description && (
              <Typography
                variant="body2"
                sx={{
                  color: (theme) => theme.palette.heal.textTertiary,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {deck.description}
              </Typography>
            )}
          </Box>

          {/* Status Chips */}
          <Stack direction="row" spacing={0.5} sx={{ ml: 1, flexShrink: 0 }}>
            {isMastered && (
              <HealStatusChip status="mastered" label="Mastered" />
            )}
            {isUnmastered && (
              <HealStatusChip status="unmastered" label="Unmastered" />
            )}
            {isDue && <HealStatusChip status="due" label="Due" />}
          </Stack>
        </Box>

        {/* Info Row */}
        <Stack
          direction="row"
          spacing={2}
          sx={{ color: (theme) => theme.palette.heal.textTertiary }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Style sx={{ fontSize: 16 }} />
            <Typography variant="caption">{deck.cardCount} cards</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <CheckCircle sx={{ fontSize: 16, color: "#22c55e" }} />
            <Typography variant="caption">{deck.masteredCount}</Typography>
          </Box>
          {deck.dueCount > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Schedule sx={{ fontSize: 16, color: "#f59e0b" }} />
              <Typography variant="caption">{deck.dueCount} due</Typography>
            </Box>
          )}
          {isUnmastered && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <ReportProblem sx={{ fontSize: 16, color: "#ef4444" }} />
              <Typography variant="caption">
                {deck.deckAgainHardCount}x
              </Typography>
            </Box>
          )}
        </Stack>

        {/* Progress */}
        <Box>
          <HealProgressBar
            value={progress}
            showLabel
            labelPosition="top"
            size="small"
          />
        </Box>

        {/* Tags */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {deck.specialtyTitle && (
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                bgcolor: (theme) => theme.palette.heal.primarySubtle,
                color: (theme) => theme.palette.heal.primary,
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              {deck.specialtyTitle}
            </Box>
          )}
          {deck.moduleTitle && (
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                bgcolor: (theme) => theme.palette.heal.surfaceSubtle,
                color: (theme) => theme.palette.heal.textSecondary,
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              {deck.moduleTitle}
            </Box>
          )}
          <Box
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
              bgcolor: `${getDifficultyColor(deck.difficulty)}20`,
              color: getDifficultyColor(deck.difficulty),
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          >
            {deck.difficulty}
          </Box>
        </Stack>

        {/* Next Review */}
        {deck.deckNextReviewAt && (
          <Typography
            variant="caption"
            sx={{ color: (theme) => theme.palette.heal.textMuted }}
          >
            Next review: {formatRelativeTime(deck.deckNextReviewAt)}
          </Typography>
        )}

        {/* Actions */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: "auto",
            pt: 1,
            borderTop: "1px solid",
            borderColor: (theme) => theme.palette.heal.border,
          }}
        >
          <IconButton
            onClick={() => onStudy(deck.id)}
            disabled={deck.cardCount === 0}
            sx={{
              color: (theme) => theme.palette.heal.primary,
              bgcolor: (theme) => theme.palette.heal.primarySubtle,
              "&:hover": {
                bgcolor: (theme) => theme.palette.heal.primary,
                color: "#0a2a1f",
              },
              "&:disabled": {
                bgcolor: "transparent",
                color: (theme) => theme.palette.heal.textMuted,
              },
            }}
          >
            <PlayArrow />
          </IconButton>

          <Stack direction="row" spacing={0.5}>
            {isOwner && (
              <Tooltip title="Manage cards">
                <IconButton
                  size="small"
                  component={Link}
                  href={`/flashcards/${deck.id}`}
                  sx={{
                    color: (theme) => theme.palette.heal.icon,
                    "&:hover": {
                      color: (theme) => theme.palette.heal.primary,
                      bgcolor: (theme) => theme.palette.heal.primarySubtle,
                    },
                  }}
                >
                  <Settings fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {isOwner && onEdit && (
              <Tooltip title="Edit deck">
                <IconButton
                  size="small"
                  onClick={() => onEdit(deck)}
                  sx={{
                    color: (theme) => theme.palette.heal.icon,
                    "&:hover": {
                      color: (theme) => theme.palette.heal.iconHover,
                      bgcolor: (theme) => theme.palette.heal.surface,
                    },
                  }}
                >
                  <Edit fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {!isOwner && onCopy && (
              <Tooltip title="Copy to my decks">
                <IconButton
                  size="small"
                  onClick={() => onCopy(deck.id)}
                  disabled={isCopying}
                  sx={{
                    color: (theme) => theme.palette.heal.icon,
                    "&:hover": {
                      color: (theme) => theme.palette.heal.iconHover,
                      bgcolor: (theme) => theme.palette.heal.surface,
                    },
                  }}
                >
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {isOwner && onDelete && (
              <Tooltip title="Delete deck">
                <IconButton
                  size="small"
                  onClick={() => onDelete(deck.id)}
                  sx={{
                    color: (theme) => theme.palette.heal.icon,
                    "&:hover": {
                      color: "#ef4444",
                      bgcolor: "rgba(239, 68, 68, 0.1)",
                    },
                  }}
                >
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Box>
      </Box>
    </HealGlassCard>
  );
}
