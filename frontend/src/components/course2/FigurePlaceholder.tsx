"use client";

import { Box, Typography, Chip } from "@mui/material";
import { Image as ImageIcon } from "@mui/icons-material";
import { useFocusMode } from "@/contexts/FocusModeContext";

interface FigurePlaceholderProps {
  number: string;
  caption: string;
  description?: string;
  height?: number | string;
}

export function FigurePlaceholder({
  number,
  caption,
  description,
  height = 250,
}: FigurePlaceholderProps) {
  const { isFullFocusMode } = useFocusMode();

  return (
    <Box sx={{ my: 4 }}>
      <Box
        sx={{
          height: isFullFocusMode ? (typeof height === 'number' ? height * 1.5 : height) : height,
          minHeight: 250,
          border: "2px dashed",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "action.hover",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          transition: "all 0.2s",
          "&:hover": {
            borderColor: "primary.main",
            bgcolor: "action.selected",
          },
        }}
      >
        <Chip
          label={`Figure ${number}`}
          size="medium"
          sx={{
            position: "absolute",
            top: 12,
            left: 12,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            fontWeight: 700,
            px: 1,
            "& .MuiChip-label": {
               fontSize: "0.85rem"
            }
          }}
        />
        <ImageIcon sx={{ fontSize: isFullFocusMode ? 80 : 64, color: "text.disabled", mb: 2 }} />
        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ px: 4, textAlign: "center", fontSize: "1rem" }}
          >
            {description}
          </Typography>
        )}
      </Box>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mt: 2,
          textAlign: "center",
          fontStyle: "italic",
          fontSize: "0.95rem",
        }}
      >
        <strong>Figure {number}:</strong> {caption}
      </Typography>
    </Box>
  );
}
