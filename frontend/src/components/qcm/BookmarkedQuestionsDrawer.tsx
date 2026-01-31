"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Divider from "@mui/material/Divider";
import {
  Close,
  Bookmark,
  BookmarkRemove,
  NavigateNext,
} from "@mui/icons-material";

interface BookmarkedQuestionsDrawerProps {
  open: boolean;
  onClose: () => void;
  bookmarkedQuestions: Set<number>;
  totalQuestions: number;
  currentQuestion: number;
  onNavigate: (questionIndex: number) => void;
  onRemoveBookmark: (questionIndex: number) => void;
}

export default function BookmarkedQuestionsDrawer({
  open,
  onClose,
  bookmarkedQuestions,
  totalQuestions,
  currentQuestion,
  onNavigate,
  onRemoveBookmark,
}: BookmarkedQuestionsDrawerProps) {
  const bookmarkedArray = Array.from(bookmarkedQuestions).sort((a, b) => a - b);

  const handleNavigate = (index: number) => {
    onNavigate(index);
    onClose();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 340 },
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(13, 61, 45, 0.98)"
              : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(2px)",
          },
        },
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
              ? "linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(245, 158, 11, 0.05) 100%)"
              : "linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.02) 100%)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Bookmark sx={{ color: "white", fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              Questions signalées
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {bookmarkedArray.length} sur {totalQuestions} questions
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: "auto" }}>
        {bookmarkedArray.length === 0 ? (
          <Box
            sx={{
              p: 4,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(0, 0, 0, 0.03)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Bookmark
                sx={{ fontSize: 40, color: "text.disabled", opacity: 0.5 }}
              />
            </Box>
            <Box>
              <Typography
                variant="body1"
                fontWeight={600}
                color="text.primary"
                sx={{ mb: 0.5 }}
              >
                Aucune question signalée
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Cliquez sur l&apos;icône signet pour marquer des questions à
                réviser plus tard.
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box sx={{ p: 1 }}>
            {bookmarkedArray.map((questionIndex, idx) => (
              <Box key={questionIndex}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor:
                      currentQuestion === questionIndex
                        ? (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(45, 212, 168, 0.1)"
                              : "rgba(15, 157, 122, 0.05)"
                        : "transparent",
                    border: "1px solid",
                    borderColor:
                      currentQuestion === questionIndex
                        ? "primary.main"
                        : "transparent",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(255, 255, 255, 0.03)"
                          : "rgba(0, 0, 0, 0.02)",
                    },
                  }}
                >
                  {/* Question Number */}
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 1.5,
                      bgcolor: "#f59e0b",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{ color: "white" }}
                    >
                      {questionIndex + 1}
                    </Typography>
                  </Box>

                  {/* Question Info */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>
                      Question {questionIndex + 1}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {currentQuestion === questionIndex
                        ? "Question actuelle"
                        : "Cliquez pour y aller"}
                    </Typography>
                  </Box>

                  {/* Actions */}
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveBookmark(questionIndex);
                      }}
                      sx={{
                        color: "text.secondary",
                        "&:hover": { color: "error.main" },
                      }}
                    >
                      <BookmarkRemove fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleNavigate(questionIndex)}
                      sx={{ color: "primary.main" }}
                    >
                      <NavigateNext fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
                {idx < bookmarkedArray.length - 1 && (
                  <Divider sx={{ my: 0.5, mx: 1.5 }} />
                )}
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* Footer */}
      {bookmarkedArray.length > 0 && (
        <Box
          sx={{
            p: 2,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Button
            fullWidth
            variant="contained"
            onClick={() => {
              if (bookmarkedArray.length > 0) {
                handleNavigate(bookmarkedArray[0]);
              }
            }}
            sx={{
              bgcolor: "#f59e0b",
              color: "white",
              "&:hover": { bgcolor: "#d97706" },
            }}
          >
            Aller à la première question signalée
          </Button>
        </Box>
      )}
    </Drawer>
  );
}
