"use client";

import React, { useState } from "react";
import { Box, Typography, IconButton, Chip, alpha } from "@mui/material";
import {
  FormatClear as HideHighlightsIcon,
  CheckCircleOutline as MarkAsReadIcon,
  Settings as SettingsIcon,
  ChevronLeft as BackIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { toggleHideHighlights } from "@/store/slices/highlightSlice";
import { markSectionAsRead } from "@/store/slices/progressSlice";
import SettingsPanel from "./SettingsPanel";

interface ContentToolbarProps {
  title: string;
  category?: string;
  sectionId?: string;
  onBack?: () => void;
}

const ContentToolbar: React.FC<ContentToolbarProps> = ({
  title,
  category,
  sectionId,
  onBack,
}) => {
  const dispatch = useAppDispatch();
  const { hideHighlights } = useAppSelector((state) => state.highlights);
  const { readSections } = useAppSelector((state) => state.progress);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isRead = sectionId ? readSections.includes(sectionId) : false;

  const handleToggleHighlights = () => {
    dispatch(toggleHideHighlights());
  };

  const handleMarkAsRead = () => {
    if (sectionId) {
      dispatch(markSectionAsRead(sectionId));
    }
  };

  return (
    <>
      <Box
        sx={{
          position: "sticky",
          top: 56,
          zIndex: 40,
          backgroundColor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
          px: { xs: 2, md: 4 },
          py: 1.5,
        }}
      >
        {/* Back link */}
        {onBack && (
          <Box
            onClick={onBack}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.5,
              color: "#007BFF",
              fontSize: "0.875rem",
              cursor: "pointer",
              mb: 1,
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            <BackIcon sx={{ fontSize: 18 }} />
            Back to Previous Page
          </Box>
        )}

        {/* Title */}
        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: "text.primary",
            fontSize: { xs: "1.25rem", md: "1.5rem" },
            mb: 1.5,
          }}
        >
          {title}
        </Typography>

        {/* Category tag and actions */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          {/* Category chip */}
          {category && (
            <Chip
              label={category}
              size="small"
              sx={{
                backgroundColor: "#f8f9fa",
                color: "#495057",
                fontWeight: 500,
                fontSize: "0.75rem",
                border: "1px solid #e9ecef",
                borderRadius: "16px",
                "& .MuiChip-label": {
                  px: 1.5,
                },
              }}
            />
          )}

          {/* Actions */}
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1, ml: "auto" }}
          >
            {/* Hide Highlights */}
            <Box
              onClick={handleToggleHighlights}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                color: hideHighlights ? "#6c757d" : "#007BFF",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
                px: 1,
                py: 0.5,
                borderRadius: 1,
                transition: "all 0.15s ease",
                "&:hover": {
                  backgroundColor: alpha("#007BFF", 0.08),
                },
              }}
            >
              <HideHighlightsIcon sx={{ fontSize: 18 }} />
              {hideHighlights ? "Show Highlights" : "Hide Highlights"}
            </Box>

            {/* Mark as Read */}
            <Box
              onClick={handleMarkAsRead}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                color: isRead ? "#28a745" : "#007BFF",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
                px: 1,
                py: 0.5,
                borderRadius: 1,
                transition: "all 0.15s ease",
                "&:hover": {
                  backgroundColor: alpha("#007BFF", 0.08),
                },
              }}
            >
              <MarkAsReadIcon sx={{ fontSize: 18 }} />
              {isRead ? "Read" : "Mark as Read"}
            </Box>

            {/* Settings */}
            <IconButton
              size="small"
              onClick={() => setSettingsOpen(true)}
              sx={{
                color: "#6c757d",
                "&:hover": {
                  backgroundColor: alpha("#007BFF", 0.08),
                  color: "#007BFF",
                },
              }}
            >
              <SettingsIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
};

export default ContentToolbar;
