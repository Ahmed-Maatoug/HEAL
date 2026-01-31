"use client";

import { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import { Close, Download, Code, TableChart } from "@mui/icons-material";
import { HealButton } from "../common";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: (format: "json" | "csv") => void;
  cardCount: number;
  isLoading?: boolean;
}

export default function ExportDialog({
  open,
  onClose,
  onExport,
  cardCount,
  isLoading,
}: ExportDialogProps) {
  const [format, setFormat] = useState<"json" | "csv">("json");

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
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid",
          borderColor: (theme) => theme.palette.heal.border,
          pb: 2,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: (theme) => theme.palette.heal.textPrimary,
            fontWeight: 600,
          }}
        >
          Export Flashcards
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: (theme) => theme.palette.heal.icon,
            "&:hover": {
              color: (theme) => theme.palette.heal.iconHover,
            },
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Typography
          variant="body2"
          sx={{
            color: (theme) => theme.palette.heal.textTertiary,
            mb: 3,
          }}
        >
          Export your {cardCount} flashcards to use in other applications.
        </Typography>

        <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
          <Box
            onClick={() => setFormat("json")}
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              border: "2px solid",
              borderColor:
                format === "json"
                  ? (theme) => theme.palette.heal.primary
                  : "transparent",
              bgcolor: (theme) =>
                format === "json"
                  ? theme.palette.heal.primarySubtle
                  : theme.palette.heal.surface,
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: (theme) =>
                  format === "json"
                    ? theme.palette.heal.primarySubtle
                    : theme.palette.heal.surfaceHover,
              },
            }}
          >
            <Code
              sx={{
                fontSize: 32,
                color:
                  format === "json"
                    ? (theme) => theme.palette.heal.primary
                    : (theme) => theme.palette.heal.icon,
                mb: 1,
              }}
            />
            <Typography
              variant="subtitle2"
              sx={{
                color: (theme) =>
                  format === "json"
                    ? theme.palette.heal.primary
                    : theme.palette.heal.textPrimary,
                fontWeight: 600,
              }}
            >
              JSON
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: (theme) => theme.palette.heal.textMuted }}
            >
              For developers
            </Typography>
          </Box>

          <Box
            onClick={() => setFormat("csv")}
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              border: "2px solid",
              borderColor:
                format === "csv"
                  ? (theme) => theme.palette.heal.primary
                  : "transparent",
              bgcolor: (theme) =>
                format === "csv"
                  ? theme.palette.heal.primarySubtle
                  : theme.palette.heal.surface,
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: (theme) =>
                  format === "csv"
                    ? theme.palette.heal.primarySubtle
                    : theme.palette.heal.surfaceHover,
              },
            }}
          >
            <TableChart
              sx={{
                fontSize: 32,
                color:
                  format === "csv"
                    ? (theme) => theme.palette.heal.primary
                    : (theme) => theme.palette.heal.icon,
                mb: 1,
              }}
            />
            <Typography
              variant="subtitle2"
              sx={{
                color: (theme) =>
                  format === "csv"
                    ? theme.palette.heal.primary
                    : theme.palette.heal.textPrimary,
                fontWeight: 600,
              }}
            >
              CSV
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: (theme) => theme.palette.heal.textMuted }}
            >
              For spreadsheets
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          borderTop: "1px solid",
          borderColor: (theme) => theme.palette.heal.border,
          px: 3,
          py: 2,
        }}
      >
        <HealButton healVariant="ghost" onClick={onClose}>
          Cancel
        </HealButton>
        <HealButton
          healVariant="primary"
          onClick={() => onExport(format)}
          disabled={isLoading}
          startIcon={<Download />}
        >
          {isLoading ? "Exporting..." : `Download ${format.toUpperCase()}`}
        </HealButton>
      </DialogActions>
    </Dialog>
  );
}
