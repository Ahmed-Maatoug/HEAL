"use client";

import React from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Switch,
  Divider,
  alpha,
} from "@mui/material";
import {
  Close as CloseIcon,
  Remove as MinusIcon,
  Add as PlusIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  increaseFontSize,
  decreaseFontSize,
  setColorTheme,
  toggleShowDefinitions,
  toggleShowMediaGallery,
  toggleAddToFlashcard,
  toggleAddToNotebook,
} from "@/store/slices/settingsSlice";
import {
  setDefaultColor,
  setMulticolorEnabled,
  type HighlightColor,
} from "@/store/slices/highlightSlice";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

const HIGHLIGHT_COLORS: { color: HighlightColor; hex: string }[] = [
  { color: "yellow", hex: "#FFEB3B" },
  { color: "green", hex: "#A5D6A7" },
  { color: "cyan", hex: "#80DEEA" },
  { color: "pink", hex: "#F48FB1" },
  { color: "orange", hex: "#FFCC80" },
];

const SettingsPanel: React.FC<SettingsPanelProps> = ({ open, onClose }) => {
  const dispatch = useAppDispatch();
  const {
    fontSize,
    colorTheme,
    showDefinitions,
    showMediaGallery,
    addToFlashcardEnabled,
    addToNotebookEnabled,
  } = useAppSelector((state) => state.settings);
  const { defaultColor, multicolorEnabled } = useAppSelector(
    (state) => state.highlights
  );

  // No voices needed for now

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 320,
          p: 0,
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, color: "text.primary" }}>
          Settings
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "text.primary" }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Content */}
      <Box sx={{ p: 2 }}>
        {/* Display Options Section */}
        <Typography
          variant="overline"
          sx={{ color: "primary.main", fontWeight: 600, mb: 2, display: "block" }}
        >
          Display Options
        </Typography>

        {/* Font Size */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Font Size
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => dispatch(decreaseFontSize())}
              disabled={fontSize === "small"}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                color: "text.primary",
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              <MinusIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <Typography
              variant="body2"
              sx={{
                minWidth: 40,
                textAlign: "center",
                fontWeight: 500,
                color: "text.primary",
              }}
            >
              Aa
            </Typography>
            <IconButton
              size="small"
              onClick={() => dispatch(increaseFontSize())}
              disabled={fontSize === "large"}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                color: "text.primary",
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              <PlusIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Box>

        {/* Color Theme */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Color Theme
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            {(["light", "dark", "sepia"] as const).map((theme) => (
              <Box
                key={theme}
                onClick={() => dispatch(setColorTheme(theme))}
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  cursor: "pointer",
                  border:
                    colorTheme === theme
                      ? "2px solid"
                      : "1px solid",
                  borderColor: colorTheme === theme ? "primary.main" : "divider",
                  backgroundColor:
                    theme === "light"
                      ? "#ffffff"
                      : theme === "dark"
                        ? "#212529"
                        : "#f5e6d3",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    transform: "scale(1.1)",
                  },
                }}
              />
            ))}
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Features Section */}
        <Typography
          variant="overline"
          sx={{ color: "primary.main", fontWeight: 600, mb: 2, display: "block" }}
        >
          Features
        </Typography>

        {/* Default Highlighter */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Default Highlighter
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            {HIGHLIGHT_COLORS.map(({ color, hex }) => (
              <Box
                key={color}
                onClick={() => dispatch(setDefaultColor(color))}
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  cursor: "pointer",
                  backgroundColor: hex,
                  border:
                    defaultColor === color
                      ? "2px solid"
                      : "1px solid transparent",
                  borderColor: defaultColor === color ? "primary.main" : "transparent",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    transform: "scale(1.1)",
                  },
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Multicolor Highlighting */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Multicolor Highlighting
          </Typography>
          <Switch
            checked={multicolorEnabled}
            onChange={() => dispatch(setMulticolorEnabled(!multicolorEnabled))}
            size="small"
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "primary.main",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "primary.main",
              },
            }}
          />
        </Box>

        {/* Add To Flashcard */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Add To Flashcard
          </Typography>
          <Switch
            checked={addToFlashcardEnabled}
            onChange={() => dispatch(toggleAddToFlashcard())}
            size="small"
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "primary.main",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "primary.main",
              },
            }}
          />
        </Box>

        {/* Add To Notebook */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Add To Notebook
          </Typography>
          <Switch
            checked={addToNotebookEnabled}
            onChange={() => dispatch(toggleAddToNotebook())}
            size="small"
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "primary.main",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "primary.main",
              },
            }}
          />
        </Box>

        {/* Show Definitions */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.disabled" }}>
            Show Definitions
          </Typography>
          <Switch
            checked={showDefinitions}
            onChange={() => dispatch(toggleShowDefinitions())}
            size="small"
            disabled
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "primary.main",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "primary.main",
              },
            }}
          />
        </Box>

        {/* Show Media Gallery */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: "text.primary" }}>
            Show Media Gallery
          </Typography>
          <Switch
            checked={showMediaGallery}
            onChange={() => dispatch(toggleShowMediaGallery())}
            size="small"
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "primary.main",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "primary.main",
              },
            }}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Typography Section */}
        <Typography
          variant="overline"
          sx={{ color: "primary.main", fontWeight: 600, mb: 2, display: "block" }}
        >
          Typography
        </Typography>

        {/* Font Family */}
        {/* Note: This is a simplified dropdown. For production, use Select/MenuItem */}
        {/* For now, assuming sticking to clean/simple UI or just toggle */}

        {/* Text Settings */}
        {/* Line Height */}
        {/* Letter Spacing */}

        <Divider sx={{ my: 2 }} />
      </Box>
    </Drawer>
  );
};

export default SettingsPanel;
