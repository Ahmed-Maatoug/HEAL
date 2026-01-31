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
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  InputAdornment,
  Paper,
} from "@mui/material";
import {
  Close,
  Search,
  Add,
  ExpandMore,
  ChevronRight,
  Description,
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  StrikethroughS,
  FormatColorText,
  TableChart,
  FormatListNumbered,
  FormatListBulleted,
  FormatIndentDecrease,
  FormatIndentIncrease,
  Undo,
  Redo,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignRight,
  FormatAlignJustify,
  OpenInNew,
  CropSquare,
  LocalOffer,
} from "@mui/icons-material";

interface NotebookSection {
  id: string;
  title: string;
  children?: NotebookSection[];
}

interface AddToNotebookDialogProps {
  open: boolean;
  onClose: () => void;
  selectedText: string;
}

// Mock notebook structure
const notebookSections: NotebookSection[] = [
  {
    id: "step1",
    title: "STEP1",
    children: [
      {
        id: "getting-started",
        title: "Getting Started",
        children: [
          { id: "adding-content", title: "Adding Content" },
          {
            id: "personalizing",
            title: "Personalizi...",
            children: [{ id: "searching", title: "Searchi..." }],
          },
        ],
      },
    ],
  },
];

function NotebookTree({
  sections,
  selectedId,
  onSelect,
  level = 0,
}: {
  sections: NotebookSection[];
  selectedId: string;
  onSelect: (id: string) => void;
  level?: number;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    step1: true,
    "getting-started": true,
    personalizing: true,
  });

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <List dense disablePadding>
      {sections.map((section) => (
        <Box key={section.id}>
          <ListItem disablePadding>
            <ListItemButton
              selected={selectedId === section.id}
              onClick={() => {
                if (section.children) {
                  toggleExpand(section.id);
                }
                onSelect(section.id);
              }}
              sx={{
                pl: 1 + level * 2,
                py: 0.5,
                borderRadius: 1,
                "&.Mui-selected": {
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  "&:hover": { bgcolor: "primary.dark" },
                },
              }}
            >
              {section.children ? (
                <ListItemIcon sx={{ minWidth: 24 }}>
                  {expanded[section.id] ? (
                    <ExpandMore fontSize="small" />
                  ) : (
                    <ChevronRight fontSize="small" />
                  )}
                </ListItemIcon>
              ) : (
                <ListItemIcon sx={{ minWidth: 24 }}>
                  <Description fontSize="small" sx={{ opacity: 0.6 }} />
                </ListItemIcon>
              )}
              <ListItemText
                primary={section.title}
                primaryTypographyProps={{ fontSize: "0.8rem" }}
              />
            </ListItemButton>
          </ListItem>
          {section.children && (
            <Collapse in={expanded[section.id]} timeout="auto" unmountOnExit>
              <NotebookTree
                sections={section.children}
                selectedId={selectedId}
                onSelect={onSelect}
                level={level + 1}
              />
            </Collapse>
          )}
        </Box>
      ))}
    </List>
  );
}

export function AddToNotebookDialog({
  open,
  onClose,
  selectedText,
}: AddToNotebookDialogProps) {
  const [selectedSection, setSelectedSection] = useState("getting-started");
  const [noteContent, setNoteContent] = useState(
    "Welcome to the My Notebook feature of the UWorld QBank. With this tool, you can create a customizable, electronic notebook full of high-yield information to review at any time.\n\nHere are some helpful tips to get started:"
  );

  const handleAddContent = () => {
    setNoteContent((prev) => prev + "\n\n" + selectedText);
  };

  const handleSave = () => {
    // Save logic here
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: "80vh",
          maxHeight: 700,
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
          My Notebook
        </Typography>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <IconButton size="small" sx={{ color: "grey.400" }}>
            <OpenInNew fontSize="small" />
          </IconButton>
          <IconButton size="small" sx={{ color: "grey.400" }}>
            <CropSquare fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose} sx={{ color: "grey.400" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0, display: "flex", height: "100%" }}>
        {/* Left Sidebar */}
        <Box
          sx={{
            width: 240,
            borderRight: 1,
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
            bgcolor: "grey.50",
          }}
        >
          {/* Search */}
          <Box sx={{ p: 1.5 }}>
            <TextField
              size="small"
              placeholder="Search notes"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" sx={{ color: "grey.400" }} />
                  </InputAdornment>
                ),
                sx: { bgcolor: "white", fontSize: "0.875rem" },
              }}
            />
          </Box>

          {/* Create New Note */}
          <Box sx={{ px: 1.5, pb: 1 }}>
            <Button
              startIcon={<Add />}
              fullWidth
              sx={{
                justifyContent: "flex-start",
                color: "primary.main",
                fontWeight: 600,
                fontSize: "0.875rem",
              }}
            >
              Create New Note
            </Button>
          </Box>

          <Divider />

          {/* Notebook Tree */}
          <Box sx={{ flex: 1, overflow: "auto", py: 1 }}>
            <NotebookTree
              sections={notebookSections}
              selectedId={selectedSection}
              onSelect={setSelectedSection}
            />
          </Box>
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Note Title */}
          <Box sx={{ p: 2, pb: 1 }}>
            <Typography variant="h5" fontWeight={600}>
              Getting Started
            </Typography>
          </Box>

          {/* Toolbar */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              px: 2,
              py: 1,
              borderBottom: 1,
              borderColor: "divider",
              flexWrap: "wrap",
            }}
          >
            <TextField
              select
              size="small"
              defaultValue="normal"
              sx={{ width: 90 }}
              SelectProps={{ native: true }}
            >
              <option value="normal">Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
            </TextField>

            <TextField
              select
              size="small"
              defaultValue="14"
              sx={{ width: 70 }}
              SelectProps={{ native: true }}
            >
              <option value="12">12</option>
              <option value="14">Size</option>
              <option value="16">16</option>
            </TextField>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            <IconButton size="small">
              <FormatBold fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <FormatItalic fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <FormatUnderlined fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <StrikethroughS fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <FormatColorText fontSize="small" />
            </IconButton>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            <IconButton size="small">
              <TableChart fontSize="small" />
            </IconButton>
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

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            <IconButton size="small">
              <Undo fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <Redo fontSize="small" />
            </IconButton>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            <IconButton size="small">
              <FormatAlignLeft fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <FormatAlignCenter fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <FormatAlignRight fontSize="small" />
            </IconButton>
            <IconButton size="small">
              <FormatAlignJustify fontSize="small" />
            </IconButton>
          </Box>

          {/* Content Area */}
          <Box sx={{ flex: 1, p: 2, overflow: "auto" }}>
            <Typography variant="body1" paragraph>
              {noteContent}
            </Typography>

            <Box component="ul" sx={{ pl: 2, m: 0 }}>
              <li>
                <Typography variant="body1">
                  <strong>Accessing My Notebook:</strong> The My Notebook feature
                  is available on the main menu bar of the QBank, and within the
                  practice test interface.
                </Typography>
              </li>
              <li>
                <Typography variant="body1">
                  <strong>Adding Content to My Notebook:</strong> Copy text and
                  images from practice tests directly into your Notebook in just a
                  few easy clicks.
                </Typography>
              </li>
              <li>
                <Typography variant="body1">
                  <strong>Organizing My Notebook:</strong> Click-and-drag the
                  pages within the left navigation panel to adjust the order and
                  easily move pages between sections.
                </Typography>
              </li>
            </Box>

            <Typography variant="body1" sx={{ mt: 2 }}>
              We hope you enjoy using My Notebook as you prepare for your exams.
              Happy studying!
            </Typography>

            {selectedText && (
              <Paper
                elevation={0}
                sx={{
                  mt: 3,
                  p: 2,
                  bgcolor: "primary.50",
                  border: 1,
                  borderColor: "primary.200",
                  borderRadius: 1,
                }}
              >
                <Typography
                  variant="caption"
                  color="primary.main"
                  fontWeight={600}
                >
                  Selected text to add:
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {selectedText}
                </Typography>
              </Paper>
            )}
          </Box>

          {/* Tags */}
          <Box
            sx={{
              px: 2,
              py: 1,
              borderTop: 1,
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <LocalOffer fontSize="small" sx={{ color: "grey.400" }} />
            <Typography variant="body2" color="text.secondary">
              Click to add tags
            </Typography>
          </Box>

          {/* Footer */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 2,
              py: 1.5,
              borderTop: 1,
              borderColor: "divider",
              bgcolor: "grey.50",
            }}
          >
            <Button
              variant="contained"
              color="info"
              onClick={handleAddContent}
              disabled={!selectedText}
              sx={{ textTransform: "none" }}
            >
              Add your selected content to any note in the sidebar
            </Button>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button onClick={onClose} sx={{ textTransform: "none" }}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleSave}
                sx={{ textTransform: "none" }}
              >
                Save
              </Button>
            </Box>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
