"use client";

import React from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { Add as Plus } from "@mui/icons-material";

interface AddTaskButtonProps {
  onClick: () => void;
  compact?: boolean;
  label?: string;
  fullWidth?: boolean;
  sx?: object;
}

export const AddTaskButton: React.FC<AddTaskButtonProps> = ({
  onClick,
  compact = false,
  label = "Add",
  fullWidth = false,
  sx: extraSx = {},
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const accentColor = isDark ? "#2dd4a8" : "#0f9d7a";
  const bgHover = isDark
    ? "rgba(45, 212, 168, 0.15)"
    : "rgba(15, 157, 122, 0.1)";
  const bgDefault = isDark
    ? "rgba(45, 212, 168, 0.05)"
    : "rgba(15, 157, 122, 0.03)";
  const borderColor = isDark
    ? "rgba(45, 212, 168, 0.25)"
    : "rgba(15, 157, 122, 0.2)";
  const borderHover = isDark
    ? "rgba(45, 212, 168, 0.5)"
    : "rgba(15, 157, 122, 0.4)";

  return (
    <Box
      onClick={onClick}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 0.75,
        width: fullWidth ? "100%" : "auto",
        height: "100%",
        minHeight: compact ? 36 : 44,
        px: 2,
        py: compact ? 0.75 : 1,
        border: "2px dashed",
        borderRadius: 3,
        borderColor: borderColor,
        bgcolor: bgDefault,
        cursor: "pointer",
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          bgcolor: bgHover,
          borderColor: borderHover,
          transform: "translateY(-1px)",
          boxShadow: isDark
            ? "0 4px 12px rgba(45, 212, 168, 0.15)"
            : "0 4px 12px rgba(15, 157, 122, 0.1)",
          "& .add-icon": {
            transform: "rotate(90deg)",
            color: accentColor,
          },
          "& .add-label": {
            color: accentColor,
          },
        },
        "&:active": {
          transform: "translateY(0)",
        },
        ...extraSx,
      }}
    >
      <Plus
        className="add-icon"
        sx={{
          fontSize: compact ? 16 : 18,
          color: "text.disabled",
          transition: "all 0.2s ease-in-out",
        }}
      />
      <Typography
        className="add-label"
        variant="body2"
        sx={{
          fontSize: compact ? 12 : 13,
          fontWeight: 500,
          color: "text.disabled",
          transition: "color 0.2s ease-in-out",
        }}
      >
        {label}
      </Typography>
    </Box>
  );
};
