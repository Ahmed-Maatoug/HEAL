"use client";

import { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import {
  Close,
  Description,
  ContentCopy,
  Quiz,
  FormatListBulleted,
} from "@mui/icons-material";

interface ReportDialogProps {
  open: boolean;
  onClose: () => void;
  questionId: number;
  questionNumber: number;
}

type ReportCategory =
  | "explanation"
  | "statement"
  | "duplicate"
  | "answers"
  | null;

const categories = [
  {
    id: "explanation" as const,
    label: "Explication",
    icon: Description,
    description: "L'explication fournie est incorrecte ou incomplète",
  },
  {
    id: "statement" as const,
    label: "L'énoncé",
    icon: Quiz,
    description: "L'énoncé de la question contient une erreur",
  },
  {
    id: "duplicate" as const,
    label: "Question dupliquée",
    icon: ContentCopy,
    description: "Cette question apparaît plusieurs fois",
  },
  {
    id: "answers" as const,
    label: "Les réponses",
    icon: FormatListBulleted,
    description: "Les réponses proposées sont incorrectes",
  },
];

export default function ReportDialog({
  open,
  onClose,
  questionNumber,
}: ReportDialogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory>(null);
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = () => {
    // UI only for now - just show success message
    setShowSuccess(true);
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setSelectedCategory(null);
    setAdditionalInfo("");
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(13, 61, 45, 0.98)"
                : "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(15, 157, 122, 0.15)",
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
            pb: 1,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Signaler une erreur
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Question {questionNumber}
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {/* Category Selection */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 1.5,
              mb: 3,
            }}
          >
            {categories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.id;

              return (
                <Box
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: "2px solid",
                    borderColor: isSelected ? "primary.main" : "divider",
                    bgcolor: isSelected
                      ? (theme) =>
                          theme.palette.mode === "dark"
                            ? "rgba(45, 212, 168, 0.1)"
                            : "rgba(15, 157, 122, 0.05)"
                      : "transparent",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    textAlign: "center",
                    "&:hover": {
                      borderColor: isSelected ? "primary.main" : "text.secondary",
                      bgcolor: isSelected
                        ? undefined
                        : (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255, 255, 255, 0.03)"
                              : "rgba(0, 0, 0, 0.02)",
                    },
                  }}
                >
                  <Icon
                    sx={{
                      fontSize: 28,
                      color: isSelected ? "primary.main" : "text.secondary",
                      mb: 1,
                    }}
                  />
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color={isSelected ? "primary.main" : "text.primary"}
                  >
                    {category.label}
                  </Typography>
                </Box>
              );
            })}
          </Box>

          {/* Additional Information */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1,
              p: 1.5,
              borderRadius: 2,
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(0, 0, 0, 0.02)",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                width: 20,
                height: 20,
                borderRadius: 0.5,
                border: "2px solid",
                borderColor: additionalInfo ? "primary.main" : "divider",
                bgcolor: additionalInfo ? "primary.main" : "transparent",
                flexShrink: 0,
                mt: 0.5,
              }}
            />
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Fournissez plus d&apos;informations sur l&apos;erreur pour nous
                aider à la corriger.
              </Typography>
              <TextField
                multiline
                fullWidth
                minRows={3}
                maxRows={5}
                placeholder="Décrivez l'erreur en détail (optionnel)..."
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                variant="outlined"
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "background.paper",
                  },
                }}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{
              flex: 1,
              borderColor: "divider",
              color: "text.primary",
              "&:hover": {
                borderColor: "text.secondary",
                bgcolor: "action.hover",
              },
            }}
          >
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!selectedCategory}
            sx={{
              flex: 1,
              bgcolor: "error.main",
              "&:hover": {
                bgcolor: "error.dark",
              },
              "&:disabled": {
                bgcolor: "action.disabledBackground",
              },
            }}
          >
            Confirmer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={4000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setShowSuccess(false)}
          severity="success"
          sx={{
            bgcolor: "success.main",
            color: "white",
            "& .MuiAlert-icon": { color: "white" },
          }}
        >
          Votre signalement a été enregistré. Merci !
        </Alert>
      </Snackbar>
    </>
  );
}
