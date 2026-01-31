"use client";

import { memo, useCallback } from "react";
import { Box, Chip, Skeleton, Typography, Card, Tooltip } from "@mui/material";
import {
  RadioButtonUnchecked,
  CheckCircle,
  Cancel,
  Bookmark,
  SkipNext,
} from "@mui/icons-material";
import type { StudyStatus, StudyStatusCounts } from "@/api/qbankApi";

// ==========================================
// Configuration
// ==========================================

interface StatusConfig {
  id: StudyStatus;
  label: string;
  labelFr: string;
  icon: React.ReactNode;
  colors: {
    bg: string;
    bgSelected: string;
    border: string;
    borderSelected: string;
    text: string;
    textSelected: string;
    chip: string;
    chipText: string;
  };
}

const STATUS_CONFIG: StatusConfig[] = [
  {
    id: "unused",
    label: "Unused",
    labelFr: "Non fait",
    icon: <RadioButtonUnchecked sx={{ fontSize: 16 }} />,
    colors: {
      bg: "transparent",
      bgSelected: "rgba(156, 163, 175, 0.15)",
      border: "rgba(156, 163, 175, 0.3)",
      borderSelected: "rgb(156, 163, 175)",
      text: "rgba(255, 255, 255, 0.7)",
      textSelected: "rgb(209, 213, 219)",
      chip: "rgba(156, 163, 175, 0.25)",
      chipText: "rgb(156, 163, 175)",
    },
  },
  {
    id: "correct",
    label: "Correct",
    labelFr: "Correct",
    icon: <CheckCircle sx={{ fontSize: 16 }} />,
    colors: {
      bg: "transparent",
      bgSelected: "rgba(16, 185, 129, 0.15)",
      border: "rgba(16, 185, 129, 0.3)",
      borderSelected: "rgb(16, 185, 129)",
      text: "rgba(255, 255, 255, 0.7)",
      textSelected: "rgb(52, 211, 153)",
      chip: "rgba(16, 185, 129, 0.25)",
      chipText: "rgb(16, 185, 129)",
    },
  },
  {
    id: "incorrect",
    label: "Incorrect",
    labelFr: "Incorrect",
    icon: <Cancel sx={{ fontSize: 16 }} />,
    colors: {
      bg: "transparent",
      bgSelected: "rgba(244, 63, 94, 0.15)",
      border: "rgba(244, 63, 94, 0.3)",
      borderSelected: "rgb(244, 63, 94)",
      text: "rgba(255, 255, 255, 0.7)",
      textSelected: "rgb(251, 113, 133)",
      chip: "rgba(244, 63, 94, 0.25)",
      chipText: "rgb(244, 63, 94)",
    },
  },
  {
    id: "marked",
    label: "Marked",
    labelFr: "Marqué",
    icon: <Bookmark sx={{ fontSize: 16 }} />,
    colors: {
      bg: "transparent",
      bgSelected: "rgba(245, 158, 11, 0.15)",
      border: "rgba(245, 158, 11, 0.3)",
      borderSelected: "rgb(245, 158, 11)",
      text: "rgba(255, 255, 255, 0.7)",
      textSelected: "rgb(251, 191, 36)",
      chip: "rgba(245, 158, 11, 0.25)",
      chipText: "rgb(245, 158, 11)",
    },
  },
  {
    id: "omitted",
    label: "Omitted",
    labelFr: "Omis",
    icon: <SkipNext sx={{ fontSize: 16 }} />,
    colors: {
      bg: "transparent",
      bgSelected: "rgba(99, 102, 241, 0.15)",
      border: "rgba(99, 102, 241, 0.3)",
      borderSelected: "rgb(99, 102, 241)",
      text: "rgba(255, 255, 255, 0.7)",
      textSelected: "rgb(129, 140, 248)",
      chip: "rgba(99, 102, 241, 0.25)",
      chipText: "rgb(99, 102, 241)",
    },
  },
];

// ==========================================
// Props
// ==========================================

interface StudyStatusFilterProps {
  selectedStatuses: StudyStatus[];
  onStatusChange: (statuses: StudyStatus[]) => void;
  counts?: StudyStatusCounts;
  isLoading?: boolean;
  disabled?: boolean;
  showCard?: boolean;
  title?: string;
}

// ==========================================
// Component
// ==========================================

function StudyStatusFilterComponent({
  selectedStatuses,
  onStatusChange,
  counts,
  isLoading = false,
  disabled = false,
  showCard = true,
  title = "STUDY STATUS",
}: StudyStatusFilterProps) {
  const handleToggle = useCallback(
    (statusId: StudyStatus) => {
      if (disabled) return;

      const isSelected = selectedStatuses.includes(statusId);
      if (isSelected) {
        // Remove from selection
        onStatusChange(selectedStatuses.filter((s) => s !== statusId));
      } else {
        // Add to selection
        onStatusChange([...selectedStatuses, statusId]);
      }
    },
    [selectedStatuses, onStatusChange, disabled]
  );

  const handleSelectAll = useCallback(() => {
    if (disabled) return;
    const allStatuses: StudyStatus[] = STATUS_CONFIG.map((s) => s.id);
    onStatusChange(allStatuses);
  }, [onStatusChange, disabled]);

  const handleClearAll = useCallback(() => {
    if (disabled) return;
    onStatusChange([]);
  }, [onStatusChange, disabled]);

  const totalSelected = selectedStatuses.length;
  const totalStatuses = STATUS_CONFIG.length;

  const content = (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1.5,
        }}
      >
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight={600}
          sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
        >
          {title}
          <Typography
            component="span"
            variant="caption"
            color="text.disabled"
            sx={{ ml: 0.5 }}
          >
            ({totalSelected}/{totalStatuses})
          </Typography>
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Typography
            component="button"
            variant="caption"
            onClick={handleSelectAll}
            disabled={disabled || totalSelected === totalStatuses}
            sx={{
              background: "none",
              border: "none",
              cursor:
                disabled || totalSelected === totalStatuses
                  ? "default"
                  : "pointer",
              color:
                disabled || totalSelected === totalStatuses
                  ? "text.disabled"
                  : "primary.main",
              fontWeight: 600,
              fontSize: 11,
              "&:hover": {
                textDecoration:
                  disabled || totalSelected === totalStatuses
                    ? "none"
                    : "underline",
              },
            }}
          >
            Select All
          </Typography>
          <Typography
            component="button"
            variant="caption"
            onClick={handleClearAll}
            disabled={disabled || totalSelected === 0}
            sx={{
              background: "none",
              border: "none",
              cursor: disabled || totalSelected === 0 ? "default" : "pointer",
              color:
                disabled || totalSelected === 0
                  ? "text.disabled"
                  : "error.main",
              fontWeight: 600,
              fontSize: 11,
              "&:hover": {
                textDecoration:
                  disabled || totalSelected === 0 ? "none" : "underline",
              },
            }}
          >
            Clear
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {STATUS_CONFIG.map((status) => {
          const isSelected = selectedStatuses.includes(status.id);
          const count = counts?.[status.id] ?? 0;

          if (isLoading) {
            return (
              <Skeleton
                key={status.id}
                variant="rounded"
                width={120}
                height={32}
                sx={{ borderRadius: 1 }}
              />
            );
          }

          return (
            <Tooltip
              key={status.id}
              title={`${status.label}: ${count} questions`}
              arrow
              placement="top"
            >
              <Chip
                icon={
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      color: isSelected
                        ? status.colors.textSelected
                        : status.colors.text,
                    }}
                  >
                    {status.icon}
                  </Box>
                }
                label={
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                  >
                    <span>{status.labelFr}</span>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minWidth: 20,
                        height: 18,
                        px: 0.5,
                        borderRadius: 0.5,
                        fontSize: 11,
                        fontWeight: 700,
                        bgcolor: isSelected
                          ? status.colors.chip
                          : "rgba(255, 255, 255, 0.1)",
                        color: isSelected
                          ? status.colors.chipText
                          : "text.secondary",
                      }}
                    >
                      {count}
                    </Box>
                  </Box>
                }
                onClick={() => handleToggle(status.id)}
                disabled={disabled}
                size="small"
                sx={{
                  height: 32,
                  borderRadius: 1,
                  bgcolor: isSelected
                    ? status.colors.bgSelected
                    : status.colors.bg,
                  border: "1px solid",
                  borderColor: isSelected
                    ? status.colors.borderSelected
                    : status.colors.border,
                  color: isSelected
                    ? status.colors.textSelected
                    : status.colors.text,
                  fontWeight: 500,
                  transition: "all 0.2s ease",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.5 : 1,
                  "& .MuiChip-icon": {
                    marginLeft: "8px",
                    marginRight: "-4px",
                  },
                  "&:hover": {
                    borderColor: status.colors.borderSelected,
                    bgcolor: isSelected
                      ? status.colors.bgSelected
                      : `${status.colors.bgSelected}50`,
                  },
                }}
              />
            </Tooltip>
          );
        })}
      </Box>

      {/* Summary text */}
      {counts && !isLoading && (
        <Typography
          variant="caption"
          color="text.disabled"
          sx={{ mt: 1.5, display: "block" }}
        >
          Total:{" "}
          {Object.values(counts).reduce((sum, count) => sum + count, 0) -
            (counts.marked || 0)}{" "}
          questions
          {counts.marked > 0 && ` (${counts.marked} marked for review)`}
        </Typography>
      )}
    </>
  );

  if (!showCard) {
    return content;
  }

  return (
    <Card
      className="heal-glass-card"
      sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}
    >
      {content}
    </Card>
  );
}

export const StudyStatusFilter = memo(StudyStatusFilterComponent);

// ==========================================
// Compact Variant (for smaller spaces)
// ==========================================

interface StudyStatusChipsProps {
  selectedStatuses: StudyStatus[];
  onStatusChange: (statuses: StudyStatus[]) => void;
  counts?: StudyStatusCounts;
  isLoading?: boolean;
}

function StudyStatusChipsComponent({
  selectedStatuses,
  onStatusChange,
  counts,
  isLoading = false,
}: StudyStatusChipsProps) {
  const handleToggle = useCallback(
    (statusId: StudyStatus) => {
      const isSelected = selectedStatuses.includes(statusId);
      if (isSelected) {
        onStatusChange(selectedStatuses.filter((s) => s !== statusId));
      } else {
        onStatusChange([...selectedStatuses, statusId]);
      }
    },
    [selectedStatuses, onStatusChange]
  );

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
      {STATUS_CONFIG.map((status) => {
        const isSelected = selectedStatuses.includes(status.id);
        const count = counts?.[status.id] ?? 0;

        if (isLoading) {
          return (
            <Skeleton
              key={status.id}
              variant="rounded"
              width={80}
              height={24}
              sx={{ borderRadius: 0.5 }}
            />
          );
        }

        return (
          <Chip
            key={status.id}
            label={`${status.labelFr} (${count})`}
            onClick={() => handleToggle(status.id)}
            size="small"
            sx={{
              height: 24,
              fontSize: 11,
              borderRadius: 0.5,
              bgcolor: isSelected ? status.colors.bgSelected : "transparent",
              border: "1px solid",
              borderColor: isSelected
                ? status.colors.borderSelected
                : "rgba(255, 255, 255, 0.1)",
              color: isSelected ? status.colors.textSelected : "text.secondary",
              "&:hover": {
                borderColor: status.colors.borderSelected,
              },
            }}
          />
        );
      })}
    </Box>
  );
}

export const StudyStatusChips = memo(StudyStatusChipsComponent);

// ==========================================
// Hook for easy integration
// ==========================================

export { STATUS_CONFIG };
export type { StatusConfig };
