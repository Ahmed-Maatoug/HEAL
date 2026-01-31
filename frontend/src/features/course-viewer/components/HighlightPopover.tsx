"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  Box,
  IconButton,
  TextField,
  Button,
  Typography,
  Divider,
  alpha,
  Tooltip,
  useTheme,
  Paper,
} from "@mui/material";
import {
  Close as CloseIcon,
  FormatColorFill as HighlightIcon,
  StickyNote2 as NoteIcon,
  FlashOn as FlashcardIcon,
  MenuBook as NotebookIcon,
  RecordVoiceOver as ReadAloudIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  addHighlight,
  removeHighlight as removeHighlightFromStore,
  addAnnotation,
  addFlashcard,
  addToNotebook,
  addHighlightOptimistic,
  removeHighlightOptimistic,
  createHighlightAsync,
  deleteHighlightAsync,
  type HighlightColor,
} from "@/store/slices/highlightSlice";
import { setReadingSpeed } from "@/store/slices/settingsSlice";

interface HighlightPopoverProps {
  anchorPosition: { top: number; left: number; bottom?: number } | null;
  selectedText: string;
  sectionId: string;
  startOffset: number;
  endOffset: number;
  onClose: () => void;
  onHighlightApplied?: (color: HighlightColor, highlightId: string) => void;
}

const HIGHLIGHT_COLORS: {
  color: HighlightColor;
  hex: string;
  label: string;
}[] = [
  { color: "yellow", hex: "#FFEB3B", label: "Yellow" },
  { color: "green", hex: "#A5D6A7", label: "Green" },
  { color: "cyan", hex: "#80DEEA", label: "Cyan" },
  { color: "pink", hex: "#F48FB1", label: "Pink" },
  { color: "orange", hex: "#FFCC80", label: "Orange" },
];

// Blue color for notes
const NOTE_HIGHLIGHT_COLOR = "rgba(63, 131, 248, 0.3)";

const HighlightPopover: React.FC<HighlightPopoverProps> = ({
  anchorPosition,
  selectedText,
  sectionId,
  startOffset,
  endOffset,
  onClose,
  onHighlightApplied,
}) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { defaultColor, multicolorEnabled, highlights, currentCourse } = useAppSelector(
    (state) => state.highlights
  );
  const {
    addToFlashcardEnabled,
    addToNotebookEnabled,
    readingSpeed,
    readingVoice,
  } = useAppSelector((state) => state.settings);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const [showAnnotation, setShowAnnotation] = useState(false);
  const [showReader, setShowReader] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [annotationText, setAnnotationText] = useState("");
  const [selectedColor] = useState<HighlightColor>(defaultColor);

  // Store existing highlight info captured when popover opens (selection is still active)
  const [existingHighlightInfo, setExistingHighlightInfo] = useState<{
    element: HTMLElement;
    color: HighlightColor;
  } | null>(null);

  // Capture highlight info ONCE when popover opens (selection is still active at this point)
  // This is critical because window.getSelection() becomes empty after clicking a button
  useEffect(() => {
    const checkExistingHighlight = (): {
      element: HTMLElement;
      color: HighlightColor;
    } | null => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return null;

      const range = selection.getRangeAt(0);

      // Check multiple potential nodes: commonAncestor, startContainer, and endContainer
      const nodesToCheck = [
        range.commonAncestorContainer,
        range.startContainer,
        range.endContainer,
      ];

      for (const startNode of nodesToCheck) {
        let node: Node | null = startNode;

        // Walk up the DOM tree to find a highlight mark element
        while (node && node !== document.body) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as HTMLElement;
            if (
              element.tagName === "MARK" &&
              element.classList.contains("user-highlight")
            ) {
              const bgColor = element.style.backgroundColor;
              const colorMap: Record<string, HighlightColor> = {
                "rgb(255, 235, 59)": "yellow",
                "#FFEB3B": "yellow",
                "rgb(165, 214, 167)": "green",
                "#A5D6A7": "green",
                "rgb(128, 222, 234)": "cyan",
                "#80DEEA": "cyan",
                "rgb(244, 143, 177)": "pink",
                "#F48FB1": "pink",
                "rgb(255, 204, 128)": "orange",
                "#FFCC80": "orange",
              };
              const color = colorMap[bgColor] || "yellow";
              return { element, color };
            }
          }
          node = node.parentNode;
        }
      }
      return null;
    };

    // Capture on mount when selection is still active
    setExistingHighlightInfo(checkExistingHighlight());
  }, []); // Empty deps - run once on mount

  const removeHighlightFromDOM = useCallback(
    (element: HTMLElement) => {
      // Get text content before any DOM manipulation
      const text = element.textContent || "";
      const trimmedText = text.trim();
      const normalizedText = trimmedText.toLowerCase();

      // 1. FIRST: Perform DOM cleanup for IMMEDIATE visual feedback
      const parent = element.parentNode;
      if (parent) {
        const textNode = document.createTextNode(text);
        parent.replaceChild(textNode, element);
        // Normalize to merge adjacent text nodes
        parent.normalize();
      }

      // 2. Clear selection to prevent stale references
      window.getSelection()?.removeAllRanges();

      // 3. THEN: Remove from Redux/localStorage and backend for persistence
      // Try multiple matching strategies for robustness
      let matchingHighlight = highlights.find((h) => h.text === text);
      if (!matchingHighlight) {
        matchingHighlight = highlights.find(
          (h) => h.text.trim() === trimmedText
        );
      }
      if (!matchingHighlight) {
        // Case-insensitive fallback for edge cases
        matchingHighlight = highlights.find(
          (h) => h.text.trim().toLowerCase() === normalizedText
        );
      }

      if (matchingHighlight) {
        // Check if it has a backend ID (not optimistic)
        if (matchingHighlight.id && !matchingHighlight.id.startsWith("hl-")) {
          // Has backend ID - delete from backend (also removes from Redux)
          dispatch(deleteHighlightAsync(matchingHighlight.id));
        } else {
          // Optimistic ID or localStorage only - just remove from local state
          dispatch(removeHighlightOptimistic(matchingHighlight.id));
        }
      }
    },
    [highlights, dispatch]
  );

  const handleHighlight = useCallback(
    (color: HighlightColor) => {
      // Use the STORED highlight info (captured when popover opened)
      // NOT window.getSelection() which is empty by the time user clicks

      if (existingHighlightInfo && existingHighlightInfo.color === color) {
        // Same color clicked - remove the highlight (toggle off)
        removeHighlightFromDOM(existingHighlightInfo.element);
        onClose();
        return;
      }

      // If different color on existing highlight, remove old and apply new
      if (existingHighlightInfo) {
        removeHighlightFromDOM(existingHighlightInfo.element);
      }

      // Generate optimistic ID for instant UI feedback
      const optimisticId = `hl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Create highlight object with course context
      const newHighlight = {
        id: optimisticId,
        userId,
        certificationSlug: currentCourse.certificationSlug || undefined,
        objectiveSlug: currentCourse.objectiveSlug || undefined,
        courseId: currentCourse.courseId || undefined,
        text: selectedText,
        color,
        sectionId,
        startOffset,
        endOffset,
        createdAt: new Date().toISOString(),
      };

      // Add optimistically for instant UI feedback
      dispatch(addHighlightOptimistic(newHighlight));

      // Sync with backend in background if authenticated and course context is available
      if (isAuthenticated && currentCourse.certificationSlug && currentCourse.objectiveSlug) {
        dispatch(
          createHighlightAsync({
            optimisticId, // Pass the optimistic ID for reliable matching after server response
            certificationSlug: currentCourse.certificationSlug,
            objectiveSlug: currentCourse.objectiveSlug,
            courseId: currentCourse.courseId || undefined,
            sectionId,
            text: selectedText,
            startOffset,
            endOffset,
            color,
          })
        );
      }

      onHighlightApplied?.(color, optimisticId);
      onClose();
    },
    [
      dispatch,
      userId,
      isAuthenticated,
      currentCourse,
      selectedText,
      sectionId,
      startOffset,
      endOffset,
      onHighlightApplied,
      onClose,
      existingHighlightInfo,
      removeHighlightFromDOM,
    ]
  );

  const handleQuickHighlight = useCallback(() => {
    handleHighlight(selectedColor);
  }, [handleHighlight, selectedColor]);

  // Store the original selection range when opening the annotation view
  const [savedSelectionRange, setSavedSelectionRange] = useState<Range | null>(
    null
  );

  const applyNoteHighlight = useCallback(
    (note: string, noteId: string, range: Range | null) => {
      if (!range) {
        console.log("No selection range available for note highlight");
        return;
      }

      try {
        const highlightSpan = document.createElement("mark");
        // Use CSS class for styling (blue underline) - no inline styles needed
        highlightSpan.className = "note-highlight";
        highlightSpan.setAttribute("data-note-id", noteId);
        highlightSpan.setAttribute("data-note-content", note);

        range.surroundContents(highlightSpan);
        window.getSelection()?.removeAllRanges();
      } catch {
        console.log("Could not apply note highlight to complex selection");
      }
    },
    []
  );

  const handleAddAnnotation = useCallback(() => {
    if (!annotationText.trim()) return;

    const noteId = `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Only store the annotation (no highlight - we just want blue underline)
    dispatch(
      addAnnotation({
        highlightId: noteId,
        content: annotationText,
      })
    );

    // Apply blue underline note highlight visually (no background color)
    applyNoteHighlight(annotationText, noteId, savedSelectionRange);

    onClose();
  }, [
    annotationText,
    dispatch,
    applyNoteHighlight,
    savedSelectionRange,
    onClose,
  ]);

  const handleAddToFlashcard = () => {
    dispatch(
      addHighlight({
        text: selectedText,
        color: selectedColor,
        sectionId,
        startOffset,
        endOffset,
      })
    );
    const flashcardHighlightId = `hl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    dispatch(
      addFlashcard({
        highlightId: flashcardHighlightId,
        front: selectedText,
        back: "",
      })
    );
    onHighlightApplied?.(selectedColor, flashcardHighlightId);
    onClose();
  };

  const handleAddToNotebook = () => {
    dispatch(
      addHighlight({
        text: selectedText,
        color: selectedColor,
        sectionId,
        startOffset,
        endOffset,
      })
    );
    const notebookHighlightId = `hl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    dispatch(
      addToNotebook({
        highlightId: notebookHighlightId,
        content: selectedText,
      })
    );
    onHighlightApplied?.(selectedColor, notebookHighlightId);
    onClose();
  };

  // Reader Logic
  const handleSpeak = useCallback(() => {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(selectedText);

    // Find voice
    if (readingVoice) {
      const voices = window.speechSynthesis.getVoices();
      const selectedVoice = voices.find(
        (v) => v.name === readingVoice || v.voiceURI === readingVoice
      );
      if (selectedVoice) utterance.voice = selectedVoice;
    }

    utterance.rate = readingSpeed;

    utterance.onend = () => setIsReading(false);
    utterance.onerror = () => setIsReading(false);

    setIsReading(true);
    window.speechSynthesis.speak(utterance);
  }, [selectedText, readingSpeed, readingVoice]);

  const handleStopReading = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsReading(false);
    setShowReader(false);
  };

  const handleTogglePlay = () => {
    if (isReading) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsReading(false);
    } else {
      handleSpeak();
    }
  };

  // Effect to clean up speech on unmount
  React.useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const open = Boolean(anchorPosition);

  // Calculate smart positioning - show above or below based on available space
  const getPopoverStyle = (): React.CSSProperties => {
    if (!anchorPosition) return { display: "none" };

    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const popoverHeight = showAnnotation || showReader ? 280 : 60; // Estimated heights
    const popoverWidth = showAnnotation || showReader ? 320 : 260;

    // Get the selection's viewport position (anchorPosition.top is already viewport-relative when using getBoundingClientRect)
    const selectionTop = anchorPosition.top - window.scrollY; // Convert to viewport coords if needed
    const selectionBottom = anchorPosition.bottom
      ? anchorPosition.bottom - window.scrollY
      : selectionTop + 20;

    // Check if there's enough space above the selection
    const spaceAbove = selectionTop;
    const spaceBelow = viewportHeight - selectionBottom;
    const showAbove =
      spaceAbove > popoverHeight + 10 || spaceAbove > spaceBelow;

    // Calculate horizontal position (centered on selection, clamped to viewport)
    let left = anchorPosition.left - popoverWidth / 2;
    left = Math.max(10, Math.min(left, viewportWidth - popoverWidth - 10));

    return {
      position: "fixed" as const,
      left: `${left}px`,
      ...(showAbove
        ? { top: `${selectionTop - popoverHeight - 10}px` }
        : { top: `${selectionBottom + 10}px` }),
      zIndex: 1150, // Above backdrop (1100) but below sidebar (1300)
    };
  };

  // Don't render if not open
  if (!open) return null;

  return (
    <>
      {/* Invisible backdrop to catch clicks outside - z-index must be below sidebar (1300) */}
      <Box
        onClick={onClose}
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1100, // Below sidebar (1300) and header (1200) to not block navigation
        }}
      />
      <Paper
        data-highlight-popover
        elevation={8}
        sx={{
          ...getPopoverStyle(),
          borderRadius: 2,
          boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
          border: "1px solid",
          borderColor: "divider",
          minWidth: showAnnotation || showReader ? 320 : "auto",
          overflow: "visible",
          bgcolor: "background.paper",
        }}
      >
        {showAnnotation ? (
          <Box sx={{ overflow: "hidden", borderRadius: 2 }}>
            {/* Header - Dark teal style */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 2,
                py: 1.5,
                bgcolor: "#1a3a34",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <NoteIcon sx={{ fontSize: 18, color: "#0f9d7a" }} />
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, color: "white" }}
                >
                  Add Note
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => {
                  setShowAnnotation(false);
                  setSavedSelectionRange(null);
                }}
                sx={{
                  color: "rgba(255,255,255,0.7)",
                  "&:hover": {
                    bgcolor: "rgba(255,255,255,0.1)",
                    color: "white",
                  },
                }}
              >
                <CloseIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Box>

            <Box sx={{ p: 2 }}>
              {/* Selected text preview - Teal accent */}
              <Box
                sx={{
                  p: 1.5,
                  mb: 2,
                  borderRadius: 1.5,
                  bgcolor: "rgba(15, 157, 122, 0.08)",
                  border: "1px solid rgba(15, 157, 122, 0.2)",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.primary",
                    fontStyle: "italic",
                    fontSize: "0.85rem",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  &quot;{selectedText}&quot;
                </Typography>
              </Box>

              {/* Text input */}
              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={6}
                placeholder="Write your note here..."
                value={annotationText}
                onChange={(e) => setAnnotationText(e.target.value)}
                autoFocus
                inputProps={{ maxLength: 1000 }}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    fontSize: "0.9rem",
                    borderRadius: 1.5,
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
                sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}
              >
                <Button
                  variant="text"
                  size="small"
                  onClick={() => {
                    setShowAnnotation(false);
                    setSavedSelectionRange(null);
                  }}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    color: "text.secondary",
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleAddAnnotation}
                  disabled={!annotationText.trim()}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    bgcolor: "#0f9d7a",
                    "&:hover": {
                      bgcolor: "#0d8a6b",
                    },
                    "&:disabled": {
                      bgcolor: "rgba(15, 157, 122, 0.3)",
                    },
                  }}
                >
                  Save Note
                </Button>
              </Box>
            </Box>
          </Box>
        ) : showReader ? (
          <Box sx={{ p: 2 }}>
            {/* Reader View */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 2,
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <ReadAloudIcon fontSize="small" color="primary" /> Reader
                Control
              </Typography>
              <IconButton size="small" onClick={handleStopReading}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            {/* Speed Control */}
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 1, display: "block" }}
              >
                Reading Speed
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                {[0.5, 0.75, 1, 1.25, 1.5, 2.0].map((speed) => (
                  <Box
                    key={speed}
                    onClick={() => {
                      dispatch(setReadingSpeed(speed));
                      // Restart speech if active to apply speed
                      if (isReading) {
                        setTimeout(handleSpeak, 50);
                      }
                    }}
                    sx={{
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      bgcolor:
                        readingSpeed === speed
                          ? "primary.main"
                          : "action.hover",
                      color:
                        readingSpeed === speed
                          ? "primary.contrastText"
                          : "text.primary",
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      fontWeight: 500,
                      "&:hover": {
                        bgcolor:
                          readingSpeed === speed
                            ? "primary.dark"
                            : "action.selected",
                      },
                    }}
                  >
                    {speed}x
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Playback Controls */}
            <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
              <IconButton
                onClick={handleTogglePlay}
                color="primary"
                sx={{ border: "1px solid", borderColor: "divider" }}
              >
                {isReading ? <PauseIcon /> : <PlayIcon />}
              </IconButton>
              <IconButton
                onClick={handleStopReading}
                color="error"
                sx={{ border: "1px solid", borderColor: "divider" }}
              >
                <StopIcon />
              </IconButton>
            </Box>
          </Box>
        ) : (
          <Box sx={{ p: 1.5, display: "flex", alignItems: "center", gap: 0.5 }}>
            {/* Main Menu - Color options */}
            {multicolorEnabled ? (
              HIGHLIGHT_COLORS.map(({ color, hex, label }) => (
                <Tooltip key={color} title={label} arrow>
                  <Box
                    onClick={() => handleHighlight(color)}
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      backgroundColor: hex,
                      cursor: "pointer",
                      border: "2px solid",
                      borderColor: "background.paper",
                      boxShadow: 1,
                      transition: "all 0.15s ease",
                      "&:hover": {
                        transform: "scale(1.15)",
                        boxShadow: 2,
                      },
                    }}
                  />
                </Tooltip>
              ))
            ) : (
              <Tooltip title="Highlight" arrow>
                <Box
                  onClick={handleQuickHighlight}
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    backgroundColor: HIGHLIGHT_COLORS.find(
                      (c) => c.color === defaultColor
                    )?.hex,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px solid",
                    borderColor: "background.paper",
                    boxShadow: 1,
                    transition: "all 0.15s ease",
                    "&:hover": {
                      transform: "scale(1.15)",
                    },
                  }}
                >
                  <HighlightIcon sx={{ fontSize: 14, color: "text.primary" }} />
                </Box>
              </Tooltip>
            )}

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            {/* Add Note - Blue highlight */}
            <Tooltip title="Add note (blue highlight)" arrow>
              <IconButton
                size="small"
                onClick={() => {
                  // Save the current selection range before showing annotation UI
                  const selection = window.getSelection();
                  if (selection && selection.rangeCount > 0) {
                    setSavedSelectionRange(
                      selection.getRangeAt(0).cloneRange()
                    );
                  }
                  setShowAnnotation(true);
                }}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    color: "primary.main",
                  },
                }}
              >
                <NoteIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>

            {addToFlashcardEnabled && (
              <Tooltip title="Add to flashcard" arrow>
                <IconButton
                  size="small"
                  onClick={handleAddToFlashcard}
                  sx={{
                    color: "text.secondary",
                    "&:hover": {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      color: "primary.main",
                    },
                  }}
                >
                  <FlashcardIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            )}

            {addToNotebookEnabled && (
              <Tooltip title="Add to notebook" arrow>
                <IconButton
                  size="small"
                  onClick={handleAddToNotebook}
                  sx={{
                    color: "text.secondary",
                    "&:hover": {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      color: "primary.main",
                    },
                  }}
                >
                  <NotebookIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            )}

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            {/* Read Aloud button */}
            <Tooltip title="Read aloud" arrow>
              <IconButton
                size="small"
                onClick={() => {
                  setShowReader(true);
                  handleSpeak();
                }}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.success.main, 0.1),
                    color: "success.main",
                  },
                }}
              >
                <ReadAloudIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Paper>
    </>
  );
};

export default HighlightPopover;
