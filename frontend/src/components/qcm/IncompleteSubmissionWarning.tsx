"use client";

import { memo } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Button,
} from "@mui/material";
import { Warning, ArrowBack, HelpOutline } from "@mui/icons-material";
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

interface IncompleteSubmissionWarningProps {
  open: boolean;
  onClose: () => void;
  onGoToUnanswered: () => void;
  unansweredCount: number;
  unansweredIndices: number[];
}

const IncompleteSubmissionWarning = memo(function IncompleteSubmissionWarning({
  open,
  onClose,
  onGoToUnanswered,
  unansweredCount,
  unansweredIndices,
}: IncompleteSubmissionWarningProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(30, 10, 10, 0.95)"
              : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "2px solid",
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(239, 68, 68, 0.6)"
              : "rgba(220, 38, 38, 0.4)",
          borderRadius: 4,
          overflow: "hidden",
          animation: `${pulseAnimation} 2s ease-in-out infinite`,
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(8px)",
          },
        },
      }}
    >
      {/* Animated warning header */}
      <Box
        sx={{
          bgcolor: "error.main",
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
            width: 48,
            height: 48,
            borderRadius: "50%",
            bgcolor: "rgba(255, 255, 255, 0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: `${glowAnimation} 1.5s ease-in-out infinite`,
          }}
        >
          <Warning sx={{ fontSize: 28 }} />
        </Box>
        <Typography variant="h5" fontWeight={700}>
          Questions non repondues !
        </Typography>
      </Box>

      <DialogContent sx={{ pt: 4, pb: 2, textAlign: "center" }}>
        {/* Large icon badge */}
        <Box
          sx={{
            width: 90,
            height: 90,
            borderRadius: "50%",
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(239, 68, 68, 0.2)"
                : "rgba(239, 68, 68, 0.1)",
            border: "3px solid",
            borderColor: "error.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 3,
          }}
        >
          <HelpOutline sx={{ fontSize: 50, color: "error.main" }} />
        </Box>

        {/* Count display */}
        <Typography
          variant="h3"
          fontWeight={800}
          color="error.main"
          sx={{ mb: 1 }}
        >
          {unansweredCount}
        </Typography>
        <Typography
          variant="h6"
          fontWeight={600}
          color="text.primary"
          sx={{ mb: 2 }}
        >
          question{unansweredCount > 1 ? "s" : ""} non repondue
          {unansweredCount > 1 ? "s" : ""}
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ mb: 3, lineHeight: 1.6 }}
        >
          Vous devez repondre a toutes les questions avant de terminer l&apos;examen.
        </Typography>

        {/* Visual grid of unanswered question numbers */}
        <Box
          sx={{
            p: 2.5,
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(239, 68, 68, 0.15)"
                : "rgba(239, 68, 68, 0.08)",
            borderRadius: 3,
            border: "1px solid",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(239, 68, 68, 0.4)"
                : "rgba(239, 68, 68, 0.2)",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mb: 1.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}
          >
            Questions a completer
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              justifyContent: "center",
            }}
          >
            {unansweredIndices.slice(0, 12).map((idx) => (
              <Box
                key={idx}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: "error.main",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  boxShadow: "0 2px 8px rgba(239, 68, 68, 0.3)",
                }}
              >
                {idx + 1}
              </Box>
            ))}
            {unansweredIndices.length > 12 && (
              <Box
                sx={{
                  px: 2,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="body2"
                  color="error.main"
                  fontWeight={700}
                >
                  +{unansweredIndices.length - 12} autres
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", gap: 2, px: 3, pb: 3 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            flex: 1,
            borderRadius: 2,
            py: 1.25,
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
          Fermer
        </Button>
        <Button
          variant="contained"
          onClick={onGoToUnanswered}
          startIcon={<ArrowBack />}
          sx={{
            flex: 1,
            borderRadius: 2,
            py: 1.25,
            textTransform: "none",
            fontWeight: 700,
            bgcolor: "error.main",
            "&:hover": { bgcolor: "error.dark" },
          }}
        >
          Aller a la premiere
        </Button>
      </DialogActions>
    </Dialog>
  );
});

export default IncompleteSubmissionWarning;
