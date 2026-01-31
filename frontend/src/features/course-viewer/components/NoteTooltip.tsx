"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Paper,
  Fade,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  StickyNote2 as NoteIcon,
} from "@mui/icons-material";

interface NoteData {
  id: string;
  content: string;
  element: HTMLElement;
  highlightedText: string;
}

const NoteTooltip: React.FC = () => {
  const theme = useTheme();
  const [hoveredNote, setHoveredNote] = useState<NoteData | null>(null);
  const [editingNote, setEditingNote] = useState<NoteData | null>(null);
  const [editContent, setEditContent] = useState("");
  const [tooltipPosition, setTooltipPosition] = useState<{
    top: number;
    left: number;
    showAbove: boolean;
  } | null>(null);
  const [editPosition, setEditPosition] = useState<{
    top: number;
    left: number;
    showAbove: boolean;
  } | null>(null);

  // Calculate smart positioning
  const calculatePosition = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const popoverHeight = 200; // Estimated height
    const popoverWidth = 320;

    const spaceAbove = rect.top;
    const spaceBelow = viewportHeight - rect.bottom;
    const showAbove =
      spaceAbove > popoverHeight + 20 || spaceAbove > spaceBelow;

    // Center horizontally on the element, clamped to viewport
    let left = rect.left + rect.width / 2;
    left = Math.max(
      popoverWidth / 2 + 10,
      Math.min(left, viewportWidth - popoverWidth / 2 - 10)
    );

    return {
      top: showAbove ? rect.top - 10 : rect.bottom + 10,
      left,
      showAbove,
    };
  };

  // Handle mouse events on note highlights
  useEffect(() => {
    let hoverTimeout: NodeJS.Timeout | null = null;

    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.classList?.contains("note-highlight") || editingNote) return;

      const noteId = target.getAttribute("data-note-id");
      const noteContent = target.getAttribute("data-note-content");

      if (noteId && noteContent) {
        // Small delay before showing tooltip
        hoverTimeout = setTimeout(() => {
          const position = calculatePosition(target);
          setTooltipPosition(position);
          setHoveredNote({
            id: noteId,
            content: noteContent,
            element: target,
            highlightedText: target.textContent || "",
          });
        }, 150);
      }
    };

    const handleMouseLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const relatedTarget = e.relatedTarget as HTMLElement | null;

      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
        hoverTimeout = null;
      }

      if (target?.classList?.contains("note-highlight")) {
        // Don't hide if moving to the tooltip itself
        if (!relatedTarget?.closest(".note-tooltip-popover")) {
          setTimeout(() => {
            const tooltipHovered = document.querySelector(
              ".note-tooltip-popover:hover"
            );
            if (!tooltipHovered) {
              setHoveredNote(null);
              setTooltipPosition(null);
            }
          }, 100);
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.classList?.contains("note-highlight")) return;

      e.preventDefault();
      e.stopPropagation();

      const noteId = target.getAttribute("data-note-id");
      const noteContent = target.getAttribute("data-note-content");

      if (noteId && noteContent) {
        const position = calculatePosition(target);
        setEditPosition(position);
        setEditingNote({
          id: noteId,
          content: noteContent,
          element: target,
          highlightedText: target.textContent || "",
        });
        setEditContent(noteContent);
        setHoveredNote(null);
        setTooltipPosition(null);
      }
    };

    // Use bubble phase for click (false) to allow navigation clicks to work
    // Capture phase (true) for mouseenter/leave is fine since they don't block navigation
    document.addEventListener("mouseenter", handleMouseEnter, true);
    document.addEventListener("mouseleave", handleMouseLeave, true);
    document.addEventListener("click", handleClick, false);

    return () => {
      if (hoverTimeout) clearTimeout(hoverTimeout);
      document.removeEventListener("mouseenter", handleMouseEnter, true);
      document.removeEventListener("mouseleave", handleMouseLeave, true);
      document.removeEventListener("click", handleClick, false);
    };
  }, [editingNote]);

  const handleSaveEdit = useCallback(() => {
    if (editingNote && editContent.trim()) {
      // Update the data attribute on the element
      editingNote.element.setAttribute("data-note-content", editContent);
      editingNote.element.setAttribute("title", editContent);

      // TODO: Also update in Redux store if persisting notes
    }
    setEditingNote(null);
    setEditPosition(null);
    setEditContent("");
  }, [editingNote, editContent]);

  const handleDeleteNote = useCallback(() => {
    if (editingNote) {
      // Remove the highlight and restore original text
      const parent = editingNote.element.parentNode;
      if (parent) {
        const textNode = document.createTextNode(
          editingNote.element.textContent || ""
        );
        parent.replaceChild(textNode, editingNote.element);
      }

      // TODO: Also remove from Redux store if persisting notes
    }
    setEditingNote(null);
    setEditPosition(null);
    setEditContent("");
  }, [editingNote]);

  const handleCloseEdit = () => {
    setEditingNote(null);
    setEditPosition(null);
    setEditContent("");
  };

  // Handle escape key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editingNote) {
          handleCloseEdit();
        } else if (hoveredNote) {
          setHoveredNote(null);
          setTooltipPosition(null);
        }
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [editingNote, hoveredNote]);

  return (
    <>
      {/* Hover Tooltip - Expandable popup matching app style */}
      {hoveredNote && tooltipPosition && (
        <Fade in={true} timeout={200}>
          <Paper
            className="note-tooltip-popover"
            elevation={8}
            sx={{
              position: "fixed",
              top: tooltipPosition.showAbove
                ? "auto"
                : `${tooltipPosition.top}px`,
              bottom: tooltipPosition.showAbove
                ? `${window.innerHeight - tooltipPosition.top + 10}px`
                : "auto",
              left: `${tooltipPosition.left}px`,
              transform: "translateX(-50%)",
              zIndex: 1500,
              maxWidth: 380,
              minWidth: 240,
              maxHeight: "60vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              borderRadius: 3,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "rgba(15, 157, 122, 0.2)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
            }}
            onMouseLeave={() => {
              setHoveredNote(null);
              setTooltipPosition(null);
            }}
          >
          {/* Header - Dark teal style matching app */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 1.5,
              bgcolor: "#1a3a34",
              color: "white",
              flexShrink: 0,
            }}
          >
            <NoteIcon sx={{ fontSize: 18, color: "#0f9d7a" }} />
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: "#0f9d7a",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                fontSize: "0.75rem",
              }}
            >
              Note
            </Typography>
          </Box>

          {/* Note content - Scrollable for long notes */}
          <Box
            sx={{
              p: 2,
              flex: 1,
              overflowY: "auto",
              minHeight: 60,
              "&::-webkit-scrollbar": {
                width: 6,
              },
              "&::-webkit-scrollbar-track": {
                bgcolor: "transparent",
              },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: "rgba(0,0,0,0.2)",
                borderRadius: 3,
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontSize: "0.9rem",
                lineHeight: 1.7,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {hoveredNote?.content}
            </Typography>
          </Box>

          {/* Footer hint */}
          <Box
            sx={{
              px: 2,
              py: 1,
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: alpha(theme.palette.action.hover, 0.3),
              flexShrink: 0,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontStyle: "italic",
                display: "flex",
                alignItems: "center",
                gap: 0.5,
              }}
            >
              <EditIcon sx={{ fontSize: 12 }} />
              Click to edit
            </Typography>
          </Box>
          </Paper>
        </Fade>
      )}

      {/* Edit Popup - Centered modal matching app style */}
      {editingNote && (
        <>
          {/* Backdrop */}
          <Box
            onClick={handleCloseEdit}
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              bgcolor: "rgba(0, 0, 0, 0.5)",
              backdropFilter: "blur(4px)",
              zIndex: 1599,
            }}
          />

          {/* Edit Panel - Centered */}
          <Paper
            elevation={24}
            sx={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 1600,
              width: 440,
              maxWidth: "94vw",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              borderRadius: 3,
              overflow: "hidden",
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "rgba(15, 157, 122, 0.2)",
              boxShadow: "0 25px 80px rgba(0, 0, 0, 0.35)",
            }}
          >
            {/* Header - Dark teal style */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 3,
                py: 2,
                bgcolor: "#1a3a34",
                flexShrink: 0,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: "rgba(15, 157, 122, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <EditIcon sx={{ fontSize: 20, color: "#0f9d7a" }} />
                </Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 600, color: "white", fontSize: "1.1rem" }}
                >
                  Edit Note
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={handleCloseEdit}
                sx={{
                  color: "rgba(255,255,255,0.7)",
                  "&:hover": {
                    bgcolor: "rgba(255,255,255,0.1)",
                    color: "white",
                  },
                }}
              >
                <CloseIcon sx={{ fontSize: 22 }} />
              </IconButton>
            </Box>

            <Box sx={{ p: 3, flex: 1, overflowY: "auto" }}>
              {/* Highlighted text preview - Teal accent */}
              <Box
                sx={{
                  p: 2.5,
                  mb: 3,
                  borderRadius: 2,
                  bgcolor: "rgba(15, 157, 122, 0.08)",
                  border: "1px solid rgba(15, 157, 122, 0.2)",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: "#0f9d7a",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    display: "block",
                    mb: 1,
                    fontSize: "0.7rem",
                  }}
                >
                  Highlighted Text
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.primary",
                    fontStyle: "italic",
                    lineHeight: 1.6,
                    fontSize: "0.95rem",
                  }}
                >
                  &quot;{editingNote.highlightedText}&quot;
                </Typography>
              </Box>

              {/* Note input */}
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  display: "block",
                  mb: 1.5,
                  fontSize: "0.7rem",
                }}
              >
                Your Note
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={5}
                maxRows={12}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Write your note here..."
                autoFocus
                sx={{
                  mb: 3,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    fontSize: "0.95rem",
                    lineHeight: 1.6,
                    border: "1px solid",
                    borderColor: "rgba(15, 157, 122, 0.3)",
                    "&:hover": {
                      borderColor: "rgba(15, 157, 122, 0.5)",
                    },
                    "&.Mui-focused": {
                      borderColor: "#0f9d7a",
                      boxShadow: "0 0 0 3px rgba(15, 157, 122, 0.1)",
                    },
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    border: "none",
                  },
                }}
              />

              {/* Actions */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Button
                  variant="text"
                  size="medium"
                  color="error"
                  startIcon={<DeleteIcon sx={{ fontSize: 20 }} />}
                  onClick={handleDeleteNote}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    px: 2,
                    "&:hover": {
                      bgcolor: alpha(theme.palette.error.main, 0.1),
                    },
                  }}
                >
                  Delete Note
                </Button>
                <Box sx={{ display: "flex", gap: 2 }}>
                  <Button
                    variant="text"
                    size="medium"
                    onClick={handleCloseEdit}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      color: "text.secondary",
                      px: 3,
                      "&:hover": {
                        bgcolor: alpha(theme.palette.action.hover, 0.5),
                      },
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    size="medium"
                    onClick={handleSaveEdit}
                    disabled={!editContent.trim()}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      px: 3,
                      py: 1,
                      bgcolor: "#0f9d7a",
                      "&:hover": {
                        bgcolor: "#0d8a6b",
                      },
                      "&:disabled": {
                        bgcolor: alpha("#0f9d7a", 0.3),
                      },
                    }}
                  >
                    Save Note
                  </Button>
                </Box>
              </Box>
            </Box>
          </Paper>
        </>
      )}
    </>
  );
};

export default NoteTooltip;
