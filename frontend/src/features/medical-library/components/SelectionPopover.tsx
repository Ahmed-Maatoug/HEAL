"use client";

import { useState, useEffect, useRef } from "react";
import {
  Box,
  Paper,
  IconButton,
  TextField,
  Button,
  Tooltip,
  Fade,
} from "@mui/material";
import {
  Close as CloseIcon,
  Delete as DeleteIcon,
  NoteAdd as NoteAddIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  addHighlight,
  removeHighlight,
  updateHighlight,
} from "@/store/slices/medicalLibrarySlice";
import type { HighlightColor } from "@/features/medical-library/types/article";
// crypto.randomUUID() is used instead of uuid package to reduce dependencies

interface SelectionInfo {
  text: string;
  range: Range;
  rect: DOMRect;
  sectionId: string;
  startOffset: number;
  endOffset: number;
}

/**
 * SelectionPopover - Text selection floating menu
 * Features:
 * - 4 color buttons (yellow, blue, green, pink)
 * - Add note capability
 * - Remove highlight option
 * - Smart positioning (above/below selection)
 */
export default function SelectionPopover() {
  const dispatch = useAppDispatch();
  const currentArticle = useAppSelector(
    (state) => state.medicalLibrary.currentArticle
  );
  const highlights = useAppSelector((state) => state.medicalLibrary.highlights);
  const showHighlights = useAppSelector(
    (state) => state.medicalLibrary.showHighlights
  );

  const [selectionInfo, setSelectionInfo] = useState<SelectionInfo | null>(
    null
  );
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [existingHighlightId, setExistingHighlightId] = useState<string | null>(
    null
  );
  const popoverRef = useRef<HTMLDivElement>(null);

  // Color options
  const colors: { value: HighlightColor; bg: string; border: string }[] = [
    { value: "yellow", bg: "rgba(255, 235, 59, 0.4)", border: "#FDD835" },
    { value: "blue", bg: "rgba(63, 81, 181, 0.2)", border: "#3F51B5" },
    { value: "green", bg: "rgba(76, 175, 80, 0.2)", border: "#4CAF50" },
    { value: "pink", bg: "rgba(233, 30, 99, 0.15)", border: "#E91E63" },
  ];

  // Handle text selection
  useEffect(() => {
    const processSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelectionInfo(null);
        setShowNoteInput(false);
        setNoteText("");
        setExistingHighlightId(null);
        return;
      }

      const range = selection.getRangeAt(0);
      const text = selection.toString().trim();

      // Allow any character count (1 or more)
      if (text.length < 1) {
        setSelectionInfo(null);
        return;
      }

      // Find section ID - handle Text nodes which don't have dataset
      let node: Node | null = range.commonAncestorContainer;
      let element: HTMLElement | null = null;

      // If it's a text node, start from its parent
      if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
      }

      while (node && node !== document.body) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          if (el.dataset?.sectionId) {
            element = el;
            break;
          }
        }
        node = node.parentElement;
      }

      const sectionId = element?.dataset?.sectionId || "";
      if (!sectionId) {
        setSelectionInfo(null);
        return;
      }

      // Calculate offsets
      const startOffset = range.startOffset;
      const endOffset = range.endOffset;

      // Check if selection is already highlighted
      const existingHighlight = highlights.find(
        (h) =>
          h.sectionId === sectionId &&
          h.text === text &&
          h.startOffset === startOffset &&
          h.endOffset === endOffset
      );

      if (existingHighlight) {
        setExistingHighlightId(existingHighlight.id);
        setNoteText(existingHighlight.note || "");
      } else {
        setExistingHighlightId(null);
        setNoteText("");
      }

      const rect = range.getBoundingClientRect();
      setSelectionInfo({
        text,
        range,
        rect,
        sectionId,
        startOffset,
        endOffset,
      });
    };

    const handleMouseUp = () => {
      // Small delay to ensure selection is complete
      setTimeout(processSelection, 50);
    };

    const handleDoubleClick = () => {
      // Double-click selects a word, process it immediately
      setTimeout(processSelection, 50);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Handle keyboard selection (Shift + Arrow keys)
      if (e.shiftKey) {
        setTimeout(processSelection, 50);
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("dblclick", handleDoubleClick);
    document.addEventListener("keyup", handleKeyUp);

    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("dblclick", handleDoubleClick);
      document.removeEventListener("keyup", handleKeyUp);
    };
  }, [highlights]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setSelectionInfo(null);
        setShowNoteInput(false);
        setNoteText("");
      }
    };

    if (selectionInfo) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [selectionInfo]);

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectionInfo(null);
        setShowNoteInput(false);
        setNoteText("");
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const handleColorClick = (color: HighlightColor) => {
    if (!selectionInfo || !currentArticle) return;

    if (existingHighlightId) {
      // Update existing highlight
      dispatch(
        updateHighlight({
          id: existingHighlightId,
          updates: { color, note: noteText || undefined },
        })
      );
    } else {
      // Create new highlight
      // eslint-disable-next-line react-hooks/purity
      const timestamp = Date.now();
      const highlight = {
        id: crypto.randomUUID(),
        articleId: currentArticle.id,
        sectionId: selectionInfo.sectionId,
        text: selectionInfo.text,
        color,
        startOffset: selectionInfo.startOffset,
        endOffset: selectionInfo.endOffset,
        note: noteText || undefined,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      dispatch(addHighlight(highlight));
    }

    // Clear selection and close popover
    window.getSelection()?.removeAllRanges();
    setSelectionInfo(null);
    setShowNoteInput(false);
    setNoteText("");
    setExistingHighlightId(null);
  };

  const handleRemoveHighlight = () => {
    if (!existingHighlightId) return;

    dispatch(removeHighlight(existingHighlightId));
    window.getSelection()?.removeAllRanges();
    setSelectionInfo(null);
    setShowNoteInput(false);
    setNoteText("");
    setExistingHighlightId(null);
  };

  const handleSaveNote = () => {
    if (!selectionInfo || !currentArticle) return;

    if (existingHighlightId) {
      // Update existing highlight with note
      dispatch(
        updateHighlight({
          id: existingHighlightId,
          updates: { note: noteText || undefined },
        })
      );
    }

    setShowNoteInput(false);
  };

  if (!selectionInfo || !showHighlights) return null;

  // Calculate popover position
  const viewportHeight = window.innerHeight;
  const spaceAbove = selectionInfo.rect.top;
  const spaceBelow = viewportHeight - selectionInfo.rect.bottom;
  const showAbove = spaceAbove > 200 || spaceAbove > spaceBelow;

  const popoverStyle: React.CSSProperties = {
    position: "fixed",
    left: `${Math.max(10, Math.min(selectionInfo.rect.left, window.innerWidth - 310))}px`,
    [showAbove ? "bottom" : "top"]: showAbove
      ? `${viewportHeight - selectionInfo.rect.top + 10}px`
      : `${selectionInfo.rect.bottom + 10}px`,
    zIndex: 2000,
  };

  return (
    <Fade in={true} timeout={200}>
      <Paper
        ref={popoverRef}
        elevation={3}
        sx={{
          ...popoverStyle,
          minWidth: 300,
          maxWidth: 400,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          borderRadius: "6px",
          overflow: "hidden",
          transform: "scale(1)",
          transformOrigin: showAbove ? "bottom left" : "top left",
          animation: "scaleIn 200ms ease-out",
          "@keyframes scaleIn": {
            from: {
              transform: "scale(0.95)",
              opacity: 0,
            },
            to: {
              transform: "scale(1)",
              opacity: 1,
            },
          },
        }}
      >
        {/* Color buttons */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            p: 1.5,
            borderBottom: showNoteInput ? "1px solid" : "none",
            borderColor: "divider",
          }}
        >
          {/* Color swatches */}
          {colors.map((color) => (
            <Tooltip key={color.value} title={`Highlight ${color.value}`}>
              <IconButton
                onClick={() => handleColorClick(color.value)}
                sx={{
                  width: 36,
                  height: 36,
                  backgroundColor: color.bg,
                  border: "2px solid",
                  borderColor: color.border,
                  "&:hover": {
                    backgroundColor: color.bg,
                    borderColor: color.border,
                    transform: "scale(1.1)",
                  },
                  transition: "transform 150ms ease-out",
                }}
              />
            </Tooltip>
          ))}

          <Box sx={{ flexGrow: 1 }} />

          {/* Add note button */}
          <Tooltip title={showNoteInput ? "Hide note" : "Add note"}>
            <IconButton
              onClick={() => setShowNoteInput(!showNoteInput)}
              size="small"
              sx={{
                color: showNoteInput ? "primary.main" : "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 102, 204, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              <NoteAddIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Remove highlight button (only if existing) */}
          {existingHighlightId && (
            <Tooltip title="Remove highlight">
              <IconButton
                onClick={handleRemoveHighlight}
                size="small"
                sx={{
                  color: "error.main",
                  "&:hover": {
                    backgroundColor: "rgba(231, 76, 60, 0.08)",
                  },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* Close button */}
          <Tooltip title="Close">
            <IconButton
              onClick={() => {
                setSelectionInfo(null);
                setShowNoteInput(false);
                setNoteText("");
              }}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 0, 0, 0.08)",
                },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Note input */}
        {showNoteInput && (
          <Box sx={{ p: 1.5 }}>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="Add a note..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              variant="outlined"
              size="small"
              sx={{ mb: 1 }}
            />
            <Button
              fullWidth
              variant="contained"
              size="small"
              onClick={handleSaveNote}
            >
              Save Note
            </Button>
          </Box>
        )}
      </Paper>
    </Fade>
  );
}
