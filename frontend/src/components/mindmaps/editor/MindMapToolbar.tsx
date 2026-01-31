"use client";

import { Box, IconButton, Typography, Tooltip, Chip, CircularProgress } from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  Refresh as RefreshIcon,
  CloudDone as CloudDoneIcon,
  CloudSync as CloudSyncIcon,
} from "@mui/icons-material";

interface MindMapToolbarProps {
  title: string;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  canUndo: boolean;
  canRedo: boolean;
  hasChanges: boolean;
  isSaving: boolean;
  lastSavedAt: Date | null;
  isFavoriteLoading?: boolean;
}

export default function MindMapToolbar({
  title,
  isFavorite,
  onBack,
  onToggleFavorite,
  onUndo,
  onRedo,
  onReset,
  canUndo,
  canRedo,
  hasChanges,
  isSaving,
  lastSavedAt,
  isFavoriteLoading,
}: MindMapToolbarProps) {
  const formatLastSaved = (date: Date | null): string => {
    if (!date) return "";
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <Box
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 56,
        px: 2,
        display: "flex",
        alignItems: "center",
        gap: 2,
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
        zIndex: 10,
      }}
    >
      {/* Back button */}
      <Tooltip title="Back to constellation">
        <IconButton onClick={onBack} size="small">
          <ArrowBackIcon />
        </IconButton>
      </Tooltip>

      {/* Title */}
      <Typography
        variant="h6"
        sx={{
          flex: 1,
          fontWeight: 600,
          color: "#1e293b",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </Typography>

      {/* Save status */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {isSaving ? (
          <>
            <CloudSyncIcon sx={{ fontSize: 18, color: "#3b82f6" }} />
            <Typography variant="caption" sx={{ color: "#64748b" }}>
              Saving...
            </Typography>
          </>
        ) : hasChanges ? (
          <Chip
            label="Unsaved"
            size="small"
            sx={{
              height: 24,
              backgroundColor: "#fef3c7",
              color: "#92400e",
              fontSize: "0.7rem",
            }}
          />
        ) : lastSavedAt ? (
          <>
            <CloudDoneIcon sx={{ fontSize: 18, color: "#22c55e" }} />
            <Typography variant="caption" sx={{ color: "#64748b" }}>
              {formatLastSaved(lastSavedAt)}
            </Typography>
          </>
        ) : null}
      </Box>

      {/* Action buttons */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <Tooltip title="Undo (Ctrl+Z)">
          <span>
            <IconButton onClick={onUndo} size="small" disabled={!canUndo}>
              <UndoIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="Redo (Ctrl+Shift+Z)">
          <span>
            <IconButton onClick={onRedo} size="small" disabled={!canRedo}>
              <RedoIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Box sx={{ width: 1, height: 24, backgroundColor: "#e2e8f0", mx: 1 }} />

        <Tooltip title="Reset to original">
          <span>
            <IconButton onClick={onReset} size="small" disabled={!hasChanges}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title={isFavorite ? "Remove from favorites" : "Add to favorites"}>
          <IconButton
            onClick={onToggleFavorite}
            size="small"
            disabled={isFavoriteLoading}
          >
            {isFavoriteLoading ? (
              <CircularProgress size={18} />
            ) : isFavorite ? (
              <StarIcon sx={{ color: "#f59e0b" }} />
            ) : (
              <StarBorderIcon />
            )}
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}
