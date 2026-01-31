"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  Button,
  useTheme,
} from "@mui/material";
import { Warning as WarningIcon } from "@mui/icons-material";
import type { Task } from "../../../types";

interface CollisionConfirmDialogProps {
  open: boolean;
  conflictingTask: Task | null;
  conflictingTaskTime: string;
  onClose: () => void;
  onMoveDown: () => void;
  onChangeTime: () => void;
}

export const CollisionConfirmDialog: React.FC<CollisionConfirmDialogProps> = ({
  open,
  conflictingTask,
  conflictingTaskTime,
  onClose,
  onMoveDown,
  onChangeTime,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  if (!conflictingTask) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: isDark ? "rgba(30, 41, 59, 0.98)" : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "2px solid",
          borderColor: "#f59e0b",
          borderRadius: 3,
          boxShadow: isDark
            ? "0 8px 32px rgba(245, 158, 11, 0.2), 0 0 0 1px rgba(245, 158, 11, 0.1)"
            : "0 8px 32px rgba(245, 158, 11, 0.15), 0 4px 12px rgba(0,0,0,0.1)",
          overflow: "visible",
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(4px)",
          },
        },
      }}
    >
      <DialogContent sx={{ p: 4, textAlign: "center" }}>
        {/* Pulsing Warning Icon Badge */}
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            bgcolor: "rgba(245, 158, 11, 0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2.5,
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              inset: -4,
              borderRadius: "50%",
              border: "2px solid rgba(245, 158, 11, 0.3)",
              animation: "pulse-ring 2s ease-out infinite",
            },
            "@keyframes pulse-ring": {
              "0%": {
                transform: "scale(1)",
                opacity: 1,
              },
              "100%": {
                transform: "scale(1.3)",
                opacity: 0,
              },
            },
          }}
        >
          <WarningIcon
            sx={{
              fontSize: 36,
              color: "#f59e0b",
              animation: "subtle-bounce 2s ease-in-out infinite",
              "@keyframes subtle-bounce": {
                "0%, 100%": { transform: "translateY(0)" },
                "50%": { transform: "translateY(-2px)" },
              },
            }}
          />
        </Box>

        {/* Title */}
        <Typography
          variant="h6"
          sx={{
            color: isDark ? "#f1f5f9" : "text.primary",
            fontWeight: 700,
            mb: 1,
          }}
        >
          Schedule Conflict
        </Typography>

        {/* Description */}
        <Typography
          variant="body2"
          sx={{
            color: isDark ? "#94a3b8" : "text.secondary",
            mb: 2.5,
          }}
        >
          A task is already scheduled at this time slot
        </Typography>

        {/* Conflicting Task Card */}
        <Box
          sx={{
            bgcolor: isDark
              ? "rgba(245, 158, 11, 0.08)"
              : "rgba(245, 158, 11, 0.06)",
            borderRadius: 2,
            p: 2,
            border: "1px solid",
            borderColor: isDark
              ? "rgba(245, 158, 11, 0.25)"
              : "rgba(245, 158, 11, 0.3)",
            mb: 3,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 600,
              color: "#f59e0b",
              mb: 0.5,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {conflictingTask.title}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: isDark ? "#94a3b8" : "text.secondary",
              display: "block",
            }}
          >
            {conflictingTaskTime}
          </Typography>
        </Box>

        {/* Question */}
        <Typography
          variant="body2"
          sx={{
            color: isDark ? "#cbd5e1" : "text.primary",
            fontWeight: 500,
            mb: 3,
          }}
        >
          Would you like to move the existing task down?
        </Typography>

        {/* Action Buttons */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            justifyContent: "center",
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <Button
            variant="outlined"
            onClick={onChangeTime}
            sx={{
              flex: 1,
              minWidth: 130,
              fontWeight: 600,
              borderColor: isDark ? "rgba(148, 163, 184, 0.3)" : "divider",
              color: isDark ? "#94a3b8" : "text.secondary",
              py: 1.25,
              "&:hover": {
                borderColor: isDark
                  ? "rgba(148, 163, 184, 0.5)"
                  : "text.secondary",
                bgcolor: isDark ? "rgba(148, 163, 184, 0.1)" : "action.hover",
              },
            }}
          >
            Change Time
          </Button>
          <Button
            variant="contained"
            onClick={onMoveDown}
            sx={{
              flex: 1,
              minWidth: 130,
              bgcolor: "#f59e0b",
              color: "#000",
              fontWeight: 600,
              py: 1.25,
              boxShadow: "0 4px 14px rgba(245, 158, 11, 0.4)",
              "&:hover": {
                bgcolor: "#d97706",
                boxShadow: "0 6px 20px rgba(245, 158, 11, 0.5)",
              },
            }}
          >
            Move It Down
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default CollisionConfirmDialog;
