"use client";

import { useState, useEffect, useCallback } from "react";
import { Box, IconButton, Paper, Tooltip, Fade } from "@mui/material";
import {
  Book,
  Style,
  FormatColorFill,
  ContentCopy,
} from "@mui/icons-material";

interface SelectionToolbarProps {
  onAddToNotebook: (text: string) => void;
  onAddToFlashcard: (text: string) => void;
}

interface Position {
  top: number;
  left: number;
}

export function SelectionToolbar({
  onAddToNotebook,
  onAddToFlashcard,
}: SelectionToolbarProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<Position>({ top: 0, left: 0 });
  const [selectedText, setSelectedText] = useState("");

  const handleSelectionChange = useCallback(() => {
    const selection = window.getSelection();
    const text = selection?.toString().trim() || "";

    if (text.length > 0) {
      const range = selection?.getRangeAt(0);
      if (range) {
        const rect = range.getBoundingClientRect();
        setPosition({
          top: rect.top + window.scrollY - 50,
          left: rect.left + window.scrollX + rect.width / 2 - 80,
        });
        setSelectedText(text);
        setVisible(true);
      }
    } else {
      setVisible(false);
      setSelectedText("");
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mouseup", handleSelectionChange);
    document.addEventListener("keyup", handleSelectionChange);

    return () => {
      document.removeEventListener("mouseup", handleSelectionChange);
      document.removeEventListener("keyup", handleSelectionChange);
    };
  }, [handleSelectionChange]);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedText);
    setVisible(false);
    window.getSelection()?.removeAllRanges();
  };

  const handleNotebook = () => {
    onAddToNotebook(selectedText);
    setVisible(false);
    window.getSelection()?.removeAllRanges();
  };

  const handleFlashcard = () => {
    onAddToFlashcard(selectedText);
    setVisible(false);
    window.getSelection()?.removeAllRanges();
  };

  if (!visible) return null;

  return (
    <Fade in={visible}>
      <Paper
        elevation={8}
        sx={{
          position: "absolute",
          top: position.top,
          left: position.left,
          zIndex: 1300,
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          p: 0.5,
          borderRadius: 2,
          bgcolor: "grey.900",
          "&::after": {
            content: '""',
            position: "absolute",
            bottom: -8,
            left: "50%",
            transform: "translateX(-50%)",
            borderLeft: "8px solid transparent",
            borderRight: "8px solid transparent",
            borderTop: "8px solid",
            borderTopColor: "grey.900",
          },
        }}
      >
        <Tooltip title="Copy">
          <IconButton
            size="small"
            onClick={handleCopy}
            sx={{ color: "grey.300", "&:hover": { color: "white" } }}
          >
            <ContentCopy fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Highlight">
          <IconButton
            size="small"
            sx={{ color: "warning.main", "&:hover": { color: "warning.light" } }}
          >
            <FormatColorFill fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Add to Flashcard">
          <IconButton
            size="small"
            onClick={handleFlashcard}
            sx={{ color: "info.main", "&:hover": { color: "info.light" } }}
          >
            <Style fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Add to Notebook">
          <IconButton
            size="small"
            onClick={handleNotebook}
            sx={{ color: "primary.main", "&:hover": { color: "primary.light" } }}
          >
            <Book fontSize="small" />
          </IconButton>
        </Tooltip>
      </Paper>
    </Fade>
  );
}
