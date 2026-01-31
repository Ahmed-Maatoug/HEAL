"use client";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { Warning } from "@mui/icons-material";
import { HealButton } from "../common";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info";
  isLoading?: boolean;
}

const variantConfig = {
  danger: {
    color: "#ef4444",
    bgColor: "rgba(239, 68, 68, 0.15)",
    buttonVariant: "danger" as const,
  },
  warning: {
    color: "#f59e0b",
    bgColor: "rgba(245, 158, 11, 0.15)",
    buttonVariant: "primary" as const,
  },
  info: {
    color: "#3b82f6",
    bgColor: "rgba(59, 130, 246, 0.15)",
    buttonVariant: "primary" as const,
  },
};

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  isLoading,
}: ConfirmDialogProps) {
  const config = variantConfig[variant];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(13, 61, 45, 0.95)"
              : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid",
          borderColor: (theme) => theme.palette.heal.border,
          borderRadius: 3,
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
      <DialogTitle sx={{ textAlign: "center", pt: 4, pb: 2 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: config.bgColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <Warning sx={{ fontSize: 32, color: config.color }} />
        </Box>
        <Typography
          variant="h6"
          sx={{
            color: (theme) => theme.palette.heal.textPrimary,
            fontWeight: 600,
          }}
        >
          {title}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ textAlign: "center", pb: 2 }}>
        <Typography
          variant="body2"
          sx={{ color: (theme) => theme.palette.heal.textTertiary }}
        >
          {message}
        </Typography>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: "center",
          gap: 2,
          px: 3,
          pb: 3,
        }}
      >
        <HealButton
          healVariant="ghost"
          onClick={onClose}
          disabled={isLoading}
          sx={{ flex: 1 }}
        >
          {cancelText}
        </HealButton>
        <HealButton
          healVariant={config.buttonVariant}
          onClick={onConfirm}
          disabled={isLoading}
          sx={{ flex: 1 }}
        >
          {isLoading ? "Processing..." : confirmText}
        </HealButton>
      </DialogActions>
    </Dialog>
  );
}
