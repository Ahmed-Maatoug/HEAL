"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  TextField,
  Button,
  Chip,
  Paper,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Close,
  TableChart,
  CropSquare,
  KeyboardArrowDown,
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatListNumbered,
  FormatListBulleted,
  FormatIndentDecrease,
  FormatIndentIncrease,
  SwapHoriz,
  LocalOffer,
} from "@mui/icons-material";

interface AddToFlashcardDialogProps {
  open: boolean;
  onClose: () => void;
  selectedText: string;
}

const MAX_CHARACTERS = 2000;

export function AddToFlashcardDialog({
  open,
  onClose,
  selectedText,
}: AddToFlashcardDialogProps) {
  const [frontContent, setFrontContent] = useState(selectedText);
  const [backContent, setBackContent] = useState("");
  const [tags, setTags] = useState<string[]>(["Allergy & Immunology"]);
  const [tagInput, setTagInput] = useState("");
  const [deckAnchor, setDeckAnchor] = useState<null | HTMLElement>(null);

  const handleSave = () => {
    // Save flashcard logic
    onClose();
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // Reset content when dialog opens with new text
  useState(() => {
    if (open) {
      setFrontContent(selectedText);
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 1,
          overflow: "hidden",
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          bgcolor: "grey.800",
          color: "white",
          px: 2,
          py: 1,
        }}
      >
        <Typography variant="subtitle1" fontWeight={500}>
          Flashcards
        </Typography>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <IconButton size="small" sx={{ color: "grey.400" }}>
            <TableChart fontSize="small" />
          </IconButton>
          <IconButton size="small" sx={{ color: "grey.400" }}>
            <CropSquare fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose} sx={{ color: "grey.400" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        {/* Deck Selector */}
        <Box sx={{ mb: 3 }}>
          <Button
            onClick={(e) => setDeckAnchor(e.currentTarget)}
            endIcon={<KeyboardArrowDown />}
            sx={{
              color: "success.main",
              textTransform: "none",
              fontWeight: 500,
              fontSize: "1rem",
              p: 0.5,
              "&:hover": { bgcolor: "transparent" },
            }}
          >
            <Box
              component="span"
              sx={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                bgcolor: "success.main",
                color: "white",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                mr: 1,
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              N
            </Box>
            Notes
          </Button>
          <Menu
            anchorEl={deckAnchor}
            open={Boolean(deckAnchor)}
            onClose={() => setDeckAnchor(null)}
          >
            <MenuItem onClick={() => setDeckAnchor(null)}>Notes</MenuItem>
            <MenuItem onClick={() => setDeckAnchor(null)}>AVC Course</MenuItem>
            <MenuItem onClick={() => setDeckAnchor(null)}>
              Create New Deck
            </MenuItem>
          </Menu>
        </Box>

        {/* Cards Container */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "stretch",
            mb: 3,
          }}
        >
          {/* Front Card */}
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="subtitle2"
              fontWeight={600}
              sx={{ mb: 1, textAlign: "center" }}
            >
              Front
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                minHeight: 280,
                display: "flex",
                flexDirection: "column",
                borderRadius: 1,
              }}
            >
              <TextField
                multiline
                fullWidth
                variant="standard"
                placeholder="Enter front content..."
                value={frontContent}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_CHARACTERS) {
                    setFrontContent(e.target.value);
                  }
                }}
                InputProps={{
                  disableUnderline: true,
                  sx: { fontSize: "0.9rem", lineHeight: 1.6 },
                }}
                sx={{ flex: 1 }}
              />

              {/* Toolbar */}
              <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  borderTop: 1,
                  borderColor: "divider",
                  pt: 1,
                  mt: 1,
                }}
              >
                <IconButton size="small">
                  <FormatBold fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatItalic fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatUnderlined fontSize="small" />
                </IconButton>
                <Box sx={{ mx: 0.5, borderLeft: 1, borderColor: "divider" }} />
                <IconButton size="small">
                  <FormatListNumbered fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatListBulleted fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatIndentDecrease fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatIndentIncrease fontSize="small" />
                </IconButton>
              </Box>
            </Paper>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5 }}
            >
              Max {MAX_CHARACTERS} <em>characters allowed</em>
            </Typography>
          </Box>

          {/* Swap Button */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              pt: 4,
            }}
          >
            <IconButton
              onClick={() => {
                const temp = frontContent;
                setFrontContent(backContent);
                setBackContent(temp);
              }}
              sx={{ color: "grey.500" }}
            >
              <SwapHoriz />
            </IconButton>
          </Box>

          {/* Back Card */}
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="subtitle2"
              fontWeight={600}
              sx={{ mb: 1, textAlign: "center" }}
            >
              Back
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                minHeight: 280,
                display: "flex",
                flexDirection: "column",
                borderRadius: 1,
                bgcolor: "grey.100",
              }}
            >
              <TextField
                multiline
                fullWidth
                variant="standard"
                placeholder="Enter back content..."
                value={backContent}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_CHARACTERS) {
                    setBackContent(e.target.value);
                  }
                }}
                InputProps={{
                  disableUnderline: true,
                  sx: { fontSize: "0.9rem", lineHeight: 1.6 },
                }}
                sx={{ flex: 1 }}
              />

              {/* Toolbar */}
              <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  borderTop: 1,
                  borderColor: "divider",
                  pt: 1,
                  mt: 1,
                }}
              >
                <IconButton size="small">
                  <FormatBold fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatItalic fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatUnderlined fontSize="small" />
                </IconButton>
                <Box sx={{ mx: 0.5, borderLeft: 1, borderColor: "divider" }} />
                <IconButton size="small">
                  <FormatListNumbered fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatListBulleted fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatIndentDecrease fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <FormatIndentIncrease fontSize="small" />
                </IconButton>
              </Box>
            </Paper>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5 }}
            >
              Max {MAX_CHARACTERS} <em>characters allowed</em>
            </Typography>
          </Box>
        </Box>

        {/* Tags */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            p: 1.5,
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
            mb: 3,
          }}
        >
          <LocalOffer fontSize="small" sx={{ color: "grey.400" }} />
          {tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              onDelete={() => handleRemoveTag(tag)}
              sx={{ bgcolor: "grey.100" }}
            />
          ))}
          <TextField
            size="small"
            variant="standard"
            placeholder="Tag name, comma separated"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={handleAddTag}
            InputProps={{ disableUnderline: true }}
            sx={{ flex: 1 }}
          />
        </Box>

        {/* Footer */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Button
            onClick={onClose}
            sx={{ textTransform: "none", color: "text.primary" }}
          >
            Cancel
          </Button>
          <Button
            variant="text"
            onClick={handleSave}
            disabled={!frontContent.trim()}
            sx={{ textTransform: "none", color: "text.primary" }}
          >
            Save
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
