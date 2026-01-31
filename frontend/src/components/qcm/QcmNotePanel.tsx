"use client";

import { useState, useEffect, useCallback } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Slide from "@mui/material/Slide";
import Paper from "@mui/material/Paper";
import Fade from "@mui/material/Fade";
import {
  Close,
  StickyNote2,
  CheckCircle,
  Schedule,
} from "@mui/icons-material";

interface QcmNotePanelProps {
  open: boolean;
  onClose: () => void;
  questionId: number;
  questionNumber: number;
}

const STORAGE_KEY_PREFIX = "qcm-notes-";

export default function QcmNotePanel({
  open,
  onClose,
  questionId,
  questionNumber,
}: QcmNotePanelProps) {
  // Load initial note from localStorage
  const getInitialNote = useCallback(() => {
    if (questionId) {
      const storageKey = `${STORAGE_KEY_PREFIX}${questionId}`;
      const savedNote = localStorage.getItem(storageKey);
      if (savedNote) {
        try {
          const parsed = JSON.parse(savedNote);
          return { content: parsed.content || "", timestamp: parsed.timestamp || null };
        } catch {
          return { content: "", timestamp: null };
        }
      }
    }
    return { content: "", timestamp: null };
  }, [questionId]);

  const [note, setNote] = useState(() => getInitialNote().content);
  const [isSaved, setIsSaved] = useState(true);
  const [lastSaved, setLastSaved] = useState<string | null>(() => getInitialNote().timestamp);

  // Reset note when questionId changes - this is intentional sync from external storage
  useEffect(() => {
    const initial = getInitialNote();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: syncing state from localStorage
    setNote(initial.content);
    setLastSaved(initial.timestamp);
    setIsSaved(true);
  }, [questionId, getInitialNote]);

  // Auto-save with debounce
  const saveNote = useCallback(() => {
    if (questionId) {
      const storageKey = `${STORAGE_KEY_PREFIX}${questionId}`;
      const timestamp = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      localStorage.setItem(
        storageKey,
        JSON.stringify({ content: note, timestamp })
      );
      setLastSaved(timestamp);
      setIsSaved(true);
    }
  }, [questionId, note]);

  useEffect(() => {
    if (!isSaved && note !== undefined) {
      const timer = setTimeout(() => {
        saveNote();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [note, isSaved, saveNote]);

  const handleNoteChange = (value: string) => {
    setNote(value);
    setIsSaved(false);
  };

  const handleManualSave = () => {
    saveNote();
  };

  return (
    <Slide direction="left" in={open} mountOnEnter unmountOnExit>
      <Paper
        elevation={8}
        sx={{
          position: "fixed",
          right: 0,
          top: 0,
          bottom: 0,
          width: { xs: "100%", sm: 380 },
          zIndex: 1300,
          display: "flex",
          flexDirection: "column",
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(13, 61, 45, 0.98)"
              : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderLeft: "1px solid",
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255, 255, 255, 0.1)"
              : "rgba(15, 157, 122, 0.15)",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "divider",
            background: (theme) =>
              theme.palette.mode === "dark"
                ? "linear-gradient(135deg, rgba(45, 212, 168, 0.15) 0%, rgba(45, 212, 168, 0.05) 100%)"
                : "linear-gradient(135deg, rgba(15, 157, 122, 0.1) 0%, rgba(15, 157, 122, 0.02) 100%)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: "primary.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StickyNote2 sx={{ color: "white", fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                Note Personnelle
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Question {questionNumber}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, p: 2.5, display: "flex", flexDirection: "column" }}>
          {/* Empty state or note input */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(0, 0, 0, 0.02)",
              borderRadius: 2,
              border: "1px dashed",
              borderColor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(0, 0, 0, 0.1)",
              p: 2,
            }}
          >
            {!note && (
              <Box sx={{ textAlign: "center", mb: 2 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="text.primary"
                  sx={{ mb: 0.5 }}
                >
                  C&apos;est vide ici pour l&apos;instant...
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Ajoutez une note maintenant. Elle sera automatiquement
                  enregistrée pour que vous puissiez la retrouver facilement.
                </Typography>
              </Box>
            )}

            <TextField
              multiline
              fullWidth
              minRows={6}
              maxRows={12}
              placeholder="Écrivez votre note personnelle ici..."
              value={note}
              onChange={(e) => handleNoteChange(e.target.value)}
              variant="standard"
              InputProps={{
                disableUnderline: true,
                sx: {
                  fontSize: "0.95rem",
                  lineHeight: 1.7,
                },
              }}
              sx={{
                flex: 1,
                "& .MuiInputBase-root": {
                  alignItems: "flex-start",
                },
              }}
            />
          </Box>

          {/* Save status */}
          <Box
            sx={{
              mt: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Fade in={isSaved && note.length > 0}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <CheckCircle sx={{ fontSize: 16, color: "success.main" }} />
                  <Typography variant="caption" color="success.main">
                    Sauvegardé
                  </Typography>
                </Box>
              </Fade>
              <Fade in={!isSaved}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Schedule sx={{ fontSize: 16, color: "text.secondary" }} />
                  <Typography variant="caption" color="text.secondary">
                    Sauvegarde en cours...
                  </Typography>
                </Box>
              </Fade>
            </Box>
            {lastSaved && (
              <Typography variant="caption" color="text.secondary">
                Dernière sauvegarde: {lastSaved}
              </Typography>
            )}
          </Box>

          {/* Save button */}
          <Box
            component="button"
            onClick={handleManualSave}
            disabled={isSaved}
            sx={{
              mt: 2,
              py: 1.5,
              px: 3,
              border: "none",
              borderRadius: 2,
              bgcolor: isSaved ? "action.disabledBackground" : "primary.main",
              color: isSaved ? "text.disabled" : "white",
              fontWeight: 600,
              fontSize: "0.875rem",
              cursor: isSaved ? "default" : "pointer",
              transition: "all 0.2s ease",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              "&:hover": {
                bgcolor: isSaved ? "action.disabledBackground" : "primary.dark",
              },
            }}
          >
            Sauvegarder
          </Box>
        </Box>
      </Paper>
    </Slide>
  );
}
