"use client";

import { memo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Button,
  TextField,
  CircularProgress,
} from "@mui/material";
import {
  Warning,
  DeleteForever,
  Check,
  Close,
  RestartAlt,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";

// Pulse animation for emphasis
const pulseAnimation = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.02); opacity: 0.95; }
`;

// Glow animation for the warning badge
const glowAnimation = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(239, 68, 68, 0.4); }
  50% { box-shadow: 0 0 35px rgba(239, 68, 68, 0.7); }
`;

// Shake animation for warning
const shakeAnimation = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
  20%, 40%, 60%, 80% { transform: translateX(2px); }
`;

interface AccountResetWarningDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  userEmail: string;
  isResetting: boolean;
}

const AccountResetWarningDialog = memo(function AccountResetWarningDialog({
  open,
  onClose,
  onConfirm,
  userEmail,
  isResetting,
}: AccountResetWarningDialogProps) {
  const [confirmEmail, setConfirmEmail] = useState("");
  const [emailError, setEmailError] = useState(false);

  const handleConfirm = async () => {
    if (confirmEmail !== userEmail) {
      setEmailError(true);
      return;
    }
    setEmailError(false);
    await onConfirm();
  };

  const handleClose = () => {
    setConfirmEmail("");
    setEmailError(false);
    onClose();
  };

  const dataToDelete = [
    { icon: "📊", text: "Q-Bank question history" },
    { icon: "📝", text: "Exam submissions and results" },
    { icon: "📚", text: "Lesson progress" },
    { icon: "🔥", text: "Learning streak" },
    { icon: "📈", text: "Series progress" },
  ];

  const dataToPreserve = [
    { icon: "🗂️", text: "Flashcards and decks" },
    { icon: "📒", text: "Notes and highlights" },
    { icon: "👤", text: "Your account and subscription" },
  ];

  return (
    <Dialog
      open={open}
      onClose={isResetting ? undefined : handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(30, 10, 10, 0.98)"
              : "rgba(255, 250, 250, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "3px solid",
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(239, 68, 68, 0.7)"
              : "rgba(220, 38, 38, 0.5)",
          borderRadius: 4,
          overflow: "hidden",
          animation: `${pulseAnimation} 3s ease-in-out infinite`,
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(8px)",
          },
        },
      }}
    >
      {/* Animated danger header */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #dc2626 0%, #991b1b 100%)",
          color: "white",
          py: 3,
          px: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "rgba(255, 255, 255, 0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: `${glowAnimation} 1.5s ease-in-out infinite, ${shakeAnimation} 0.5s ease-in-out`,
          }}
        >
          <Warning sx={{ fontSize: 32 }} />
        </Box>
        <Box>
          <Typography variant="h5" fontWeight={800}>
            DANGER ZONE
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            Account Reset Confirmation
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ pt: 4, pb: 2 }}>
        {/* Warning alert */}
        <Box
          sx={{
            p: 2.5,
            mb: 3,
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(239, 68, 68, 0.15)"
                : "rgba(239, 68, 68, 0.1)",
            borderRadius: 3,
            border: "2px solid",
            borderColor: "error.main",
            display: "flex",
            alignItems: "flex-start",
            gap: 2,
          }}
        >
          <DeleteForever sx={{ color: "error.main", fontSize: 28, mt: 0.5 }} />
          <Box>
            <Typography variant="subtitle1" fontWeight={700} color="error.main">
              This action is IRREVERSIBLE!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              All your learning progress will be permanently deleted. You will be logged out after the reset completes.
            </Typography>
          </Box>
        </Box>

        {/* Data sections */}
        <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
          {/* Data to DELETE */}
          <Box
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(239, 68, 68, 0.1)"
                  : "rgba(239, 68, 68, 0.05)",
              border: "1px solid",
              borderColor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(239, 68, 68, 0.3)"
                  : "rgba(239, 68, 68, 0.2)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <Close sx={{ color: "error.main", fontSize: 20 }} />
              <Typography
                variant="subtitle2"
                fontWeight={700}
                color="error.main"
                sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
              >
                Will be deleted
              </Typography>
            </Box>
            {dataToDelete.map((item, idx) => (
              <Box
                key={idx}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  py: 0.75,
                }}
              >
                <Typography fontSize={16}>{item.icon}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.text}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Data to PRESERVE */}
          <Box
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(34, 197, 94, 0.1)"
                  : "rgba(34, 197, 94, 0.05)",
              border: "1px solid",
              borderColor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(34, 197, 94, 0.3)"
                  : "rgba(34, 197, 94, 0.2)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <Check sx={{ color: "success.main", fontSize: 20 }} />
              <Typography
                variant="subtitle2"
                fontWeight={700}
                color="success.main"
                sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
              >
                Will be preserved
              </Typography>
            </Box>
            {dataToPreserve.map((item, idx) => (
              <Box
                key={idx}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  py: 0.75,
                }}
              >
                <Typography fontSize={16}>{item.icon}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.text}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Email confirmation */}
        <Box
          sx={{
            p: 2.5,
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.03)"
                : "rgba(0, 0, 0, 0.02)",
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ mb: 1.5 }}
          >
            Type your email to confirm: <strong>{userEmail}</strong>
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder={userEmail}
            value={confirmEmail}
            onChange={(e) => {
              setConfirmEmail(e.target.value);
              setEmailError(false);
            }}
            error={emailError}
            helperText={emailError ? "Email does not match" : ""}
            disabled={isResetting}
            sx={{
              "& .MuiOutlinedInput-root": {
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(0, 0, 0, 0.2)"
                    : "white",
              },
            }}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", gap: 2, px: 3, pb: 3 }}>
        <Button
          variant="outlined"
          onClick={handleClose}
          disabled={isResetting}
          sx={{
            flex: 1,
            borderRadius: 2,
            py: 1.5,
            textTransform: "none",
            fontWeight: 600,
            borderColor: "divider",
            color: "text.primary",
            "&:hover": {
              borderColor: "text.secondary",
              bgcolor: "action.hover",
            },
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={isResetting || confirmEmail !== userEmail}
          startIcon={
            isResetting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <RestartAlt />
            )
          }
          sx={{
            flex: 1,
            borderRadius: 2,
            py: 1.5,
            textTransform: "none",
            fontWeight: 700,
            bgcolor: "error.main",
            "&:hover": { bgcolor: "error.dark" },
            "&:disabled": {
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(239, 68, 68, 0.3)"
                  : "rgba(239, 68, 68, 0.5)",
            },
          }}
        >
          {isResetting ? "Resetting..." : "Reset Now"}
        </Button>
      </DialogActions>
    </Dialog>
  );
});

export default AccountResetWarningDialog;
