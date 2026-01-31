"use client";

import { Box, Typography, IconButton, Divider, Chip } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setNotesPanelOpen } from "@/store/slices/medicalLibrarySlice";

/**
 * NotesPanel - Right sidebar showing all highlights and notes
 */
export default function NotesPanel() {
  const dispatch = useAppDispatch();
  const highlights = useAppSelector((state) => state.medicalLibrary.highlights);

  const colorMap = {
    yellow: {
      bg: "rgba(255, 235, 59, 0.4)",
      border: "#FDD835",
      label: "Yellow",
    },
    blue: { bg: "rgba(63, 81, 181, 0.2)", border: "#3F51B5", label: "Blue" },
    green: { bg: "rgba(76, 175, 80, 0.2)", border: "#4CAF50", label: "Green" },
    pink: { bg: "rgba(233, 30, 99, 0.15)", border: "#E91E63", label: "Pink" },
  };

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "14px" }}>
          Notes & Highlights
        </Typography>

        <IconButton
          onClick={() => dispatch(setNotesPanelOpen(false))}
          size="small"
          sx={{
            color: "text.secondary",
            "&:hover": {
              backgroundColor: "rgba(0, 102, 204, 0.08)",
              color: "primary.main",
            },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Highlights list */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
        {highlights.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: "center", mt: 4 }}
          >
            No highlights yet. Select text to create highlights.
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {highlights.map((highlight) => (
              <Box
                key={highlight.id}
                sx={{
                  p: 1.5,
                  borderRadius: "4px",
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: "background.paper",
                  "&:hover": {
                    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  },
                }}
              >
                {/* Color indicator */}
                <Chip
                  label={colorMap[highlight.color].label}
                  size="small"
                  sx={{
                    mb: 1,
                    height: 20,
                    fontSize: "11px",
                    backgroundColor: colorMap[highlight.color].bg,
                    border: "1px solid",
                    borderColor: colorMap[highlight.color].border,
                  }}
                />

                {/* Highlighted text */}
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: "13px",
                    lineHeight: 1.5,
                    color: "text.primary",
                    mb: 1,
                    fontStyle: "italic",
                  }}
                >
                  &quot;{highlight.text}&quot;
                </Typography>

                {/* Note */}
                {highlight.note && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "12px",
                        lineHeight: 1.4,
                        color: "text.secondary",
                      }}
                    >
                      {highlight.note}
                    </Typography>
                  </>
                )}

                {/* Timestamp */}
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mt: 1,
                    fontSize: "11px",
                    color: "text.tertiary",
                  }}
                >
                  {new Date(highlight.createdAt).toLocaleDateString()}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
