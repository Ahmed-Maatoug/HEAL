"use client";

import Chip from "@mui/material/Chip";
import type { ChipProps } from "@mui/material/Chip";
import type { SxProps, Theme } from "@mui/material/styles";

export type StatusType =
  | "mastered"
  | "unmastered"
  | "due"
  | "new"
  | "easy"
  | "good"
  | "hard"
  | "again";

export interface HealStatusChipProps extends Omit<ChipProps, "color"> {
  status: StatusType;
}

const statusStyles: Record<StatusType, SxProps<Theme>> = {
  mastered: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(34, 197, 94, 0.2)"
        : "rgba(34, 197, 94, 0.15)",
    color: "#22c55e",
    fontWeight: 600,
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  unmastered: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(239, 68, 68, 0.2)"
        : "rgba(239, 68, 68, 0.15)",
    color: "#ef4444",
    fontWeight: 600,
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  due: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(245, 158, 11, 0.2)"
        : "rgba(245, 158, 11, 0.15)",
    color: "#f59e0b",
    fontWeight: 600,
    border: "1px solid rgba(245, 158, 11, 0.3)",
  },
  new: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(59, 130, 246, 0.2)"
        : "rgba(59, 130, 246, 0.15)",
    color: "#3b82f6",
    fontWeight: 600,
    border: "1px solid rgba(59, 130, 246, 0.3)",
  },
  easy: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(34, 197, 94, 0.2)"
        : "rgba(34, 197, 94, 0.15)",
    color: "#22c55e",
    fontWeight: 600,
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  good: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(59, 130, 246, 0.2)"
        : "rgba(59, 130, 246, 0.15)",
    color: "#3b82f6",
    fontWeight: 600,
    border: "1px solid rgba(59, 130, 246, 0.3)",
  },
  hard: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(245, 158, 11, 0.2)"
        : "rgba(245, 158, 11, 0.15)",
    color: "#f59e0b",
    fontWeight: 600,
    border: "1px solid rgba(245, 158, 11, 0.3)",
  },
  again: {
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(239, 68, 68, 0.2)"
        : "rgba(239, 68, 68, 0.15)",
    color: "#ef4444",
    fontWeight: 600,
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
};

export default function HealStatusChip({
  status,
  sx,
  ...props
}: HealStatusChipProps) {
  return (
    <Chip
      size="small"
      sx={[
        {
          borderRadius: 2,
          fontSize: "0.75rem",
          height: 24,
        },
        statusStyles[status],
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    />
  );
}
