"use client";

import { useState, useEffect } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import { Close } from "@mui/icons-material";
import { HealButton, HealInput } from "../common";
import type { FlashCard } from "../../types";

interface CardDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CardFormData) => void;
  card?: FlashCard | null;
  isLoading?: boolean;
}

export interface CardFormData {
  frontContent: string;
  backContent: string;
  hint: string;
}

export default function CardDialog({
  open,
  onClose,
  onSubmit,
  card,
  isLoading,
}: CardDialogProps) {
  const [formData, setFormData] = useState<CardFormData>({
    frontContent: "",
    backContent: "",
    hint: "",
  });

  const isEditing = Boolean(card);

  useEffect(() => {
    if (card) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        frontContent: card.frontContent,
        backContent: card.backContent,
        hint: card.hint || "",
      });
    } else {
      setFormData({
        frontContent: "",
        backContent: "",
        hint: "",
      });
    }
  }, [card, open]);

  const handleSubmit = () => {
    if (!formData.frontContent.trim() || !formData.backContent.trim()) return;
    onSubmit(formData);
  };

  const isValid = formData.frontContent.trim() && formData.backContent.trim();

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
          {isEditing ? "Edit Card" : "Add New Card"}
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
        <Stack spacing={3}>
          <HealInput
            label="Front (Question)"
            value={formData.frontContent}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, frontContent: e.target.value }))
            }
            required
            fullWidth
            multiline
            rows={3}
            placeholder="Enter the question or term..."
          />

          <HealInput
            label="Back (Answer)"
            value={formData.backContent}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, backContent: e.target.value }))
            }
            required
            fullWidth
            multiline
            rows={3}
            placeholder="Enter the answer or definition..."
          />

          <HealInput
            label="Hint (Optional)"
            value={formData.hint}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, hint: e.target.value }))
            }
            fullWidth
            multiline
            rows={2}
            placeholder="Optional hint to help remember..."
          />
        </Stack>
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
          onClick={handleSubmit}
          disabled={!isValid || isLoading}
        >
          {isLoading ? "Saving..." : isEditing ? "Save Changes" : "Add Card"}
        </HealButton>
      </DialogActions>
    </Dialog>
  );
}
