"use client";

import { memo } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Slide,
  Button,
  Divider,
  CircularProgress,
} from "@mui/material";
import { Close, Info, MenuBook, CheckCircle, HelpOutline } from "@mui/icons-material";
import Link from "next/link";

interface ExplanationPanelProps {
  open: boolean;
  onClose: () => void;
  explanationContent: string;
  lessonId?: number;
  courseUrl?: string;
  questionNumber?: number;
  // Enhanced props for finish flow
  isLastQuestion?: boolean;
  onFinish?: () => void;
  isSkipped?: boolean;
  isSubmitting?: boolean;
}

// POC hardcoded course URL - will be dynamic in production
const DEFAULT_COURSE_URL = "/courses/cardiologie-ccv/ischemie-aigue-des-membres";

const ExplanationPanel = memo(function ExplanationPanel({
  open,
  onClose,
  explanationContent,
  lessonId,
  courseUrl = DEFAULT_COURSE_URL,
  questionNumber,
  isLastQuestion = false,
  onFinish,
  isSkipped = false,
  isSubmitting = false,
}: ExplanationPanelProps) {
  return (
    <Slide direction="left" in={open} mountOnEnter unmountOnExit>
      <Paper
        elevation={3}
        sx={{
          position: "fixed",
          right: 0,
          top: 0,
          width: { xs: "100%", sm: 380, md: 420 },
          height: "100vh",
          borderLeft: 1,
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          bgcolor: "background.paper",
          zIndex: 1200,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "primary.main",
            color: "white",
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Info />
            <Typography variant="h6" fontWeight={600}>
              Explication
              {questionNumber !== undefined && (
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ ml: 1, opacity: 0.9 }}
                >
                  (Q{questionNumber})
                </Typography>
              )}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={onClose}
            sx={{ color: "white", "&:hover": { bgcolor: "rgba(255,255,255,0.1)" } }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ p: 3, flex: 1, overflow: "auto" }}>
          {isSkipped ? (
            /* Skipped question - no explanation shown */
            <Box
              sx={{
                textAlign: "center",
                py: 6,
                px: 2,
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  bgcolor: "warning.light",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mx: "auto",
                  mb: 3,
                }}
              >
                <HelpOutline sx={{ fontSize: 40, color: "warning.main" }} />
              </Box>
              <Typography
                variant="h6"
                color="warning.main"
                fontWeight={700}
                gutterBottom
              >
                Question non repondue
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ maxWidth: 280, mx: "auto", lineHeight: 1.6 }}
              >
                Vous n&apos;avez pas selectionne de reponse pour cette question.
                Vous pourrez y revenir plus tard.
              </Typography>
            </Box>
          ) : (
            /* Answered question - show explanation */
            <>
              <Typography
                variant="body1"
                sx={{
                  lineHeight: 1.8,
                  whiteSpace: "pre-wrap",
                  color: "text.primary",
                }}
              >
                {explanationContent || "Aucune explication disponible pour cette question."}
              </Typography>

              {/* Course Reference Section */}
              <Box sx={{ mt: 4 }}>
                <Divider sx={{ mb: 3 }} />
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ mb: 2, fontWeight: 600 }}
                >
                  Ressources
                </Typography>

                {/* View Course Button - POC hardcoded URL */}
                <Button
                  component={Link}
                  href={courseUrl}
                  target="_blank"
                  variant="contained"
                  startIcon={<MenuBook />}
                  fullWidth
                  sx={{
                    justifyContent: "flex-start",
                    textTransform: "none",
                    borderRadius: 2,
                    py: 1.5,
                    mb: 2,
                    fontWeight: 600,
                  }}
                >
                  Voir le cours associe
                </Button>

                {/* Lesson Reference (optional) */}
                {lessonId && (
                  <Button
                    component={Link}
                    href={`/lessons/${lessonId}`}
                    target="_blank"
                    variant="outlined"
                    fullWidth
                    sx={{
                      justifyContent: "flex-start",
                      textTransform: "none",
                      borderRadius: 2,
                      color: "text.secondary",
                      borderColor: "divider",
                      "&:hover": {
                        borderColor: "primary.main",
                        bgcolor: "action.hover",
                      },
                    }}
                  >
                    Reference: Voir la lecon #{lessonId}
                  </Button>
                )}
              </Box>
            </>
          )}
        </Box>

        {/* Footer with action button */}
        <Box
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: "divider",
            bgcolor: "background.default",
            flexShrink: 0,
          }}
        >
          {isLastQuestion && onFinish ? (
            <Button
              onClick={onFinish}
              variant="contained"
              color="success"
              fullWidth
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <CheckCircle />
                )
              }
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 700,
                py: 1.25,
                fontSize: "1rem",
              }}
            >
              {isSubmitting ? "Soumission..." : "Terminer"}
            </Button>
          ) : (
            <Button
              onClick={onClose}
              variant="outlined"
              fullWidth
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Continuer
            </Button>
          )}
        </Box>
      </Paper>
    </Slide>
  );
});

export default ExplanationPanel;
