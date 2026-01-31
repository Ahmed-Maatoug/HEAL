"use client";

import React from "react";
import {
  Box,
  Typography,
  Checkbox,
  Chip,
  Button,
  CircularProgress,
  useTheme,
  alpha,
} from "@mui/material";
import { CheckCircle, RadioButtonUnchecked } from "@mui/icons-material";
import type { CascadeSelectorProps } from "../../../types/planner-form";

export const CascadeSelector: React.FC<CascadeSelectorProps> = ({
  level,
  label,
  options,
  selected,
  onToggle,
  onSelectAll,
  onDeselectAll,
  disabled = false,
  loading = false,
  showCounts = true,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const allSelected =
    options.length > 0 && options.every((opt) => selected.includes(opt.id));
  const someSelected = options.some((opt) => selected.includes(opt.id));

  if (disabled) {
    return null;
  }

  return (
    <Box
      sx={{
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? "none" : "auto",
        animation: "cascadeIn 0.3s ease-out",
        "@keyframes cascadeIn": {
          from: {
            opacity: 0,
            transform: "translateY(-10px)",
          },
          to: {
            opacity: 1,
            transform: "translateY(0)",
          },
        },
      }}
    >
      {/* Header */}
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
          fontWeight={600}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              bgcolor: isDark ? "#2dd4a8" : "primary.main",
            }}
          />
          {label}
          {selected.length > 0 && (
            <Chip
              label={`${selected.length} selected`}
              size="small"
              color="primary"
              sx={{
                height: 20,
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          )}
        </Typography>

        {onSelectAll && onDeselectAll && options.length > 0 && (
          <Button
            size="small"
            variant="text"
            onClick={allSelected ? onDeselectAll : onSelectAll}
            sx={{
              fontSize: 11,
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            {allSelected ? "Deselect All" : "Select All"}
          </Button>
        )}
      </Box>

      {/* Loading State */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
          <CircularProgress size={24} />
        </Box>
      )}

      {/* Options Grid */}
      {!loading && options.length === 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ py: 2 }}>
          No options available. Select from the previous level first.
        </Typography>
      )}

      {!loading && options.length > 0 && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          {options.map((option) => {
            const isSelected = selected.includes(option.id);

            return (
              <Box
                key={option.id}
                onClick={() => onToggle(option.id)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: 1.5,
                  py: 0.75,
                  borderRadius: 1.5,
                  cursor: "pointer",
                  border: "1px solid",
                  borderColor: isSelected
                    ? option.color || (isDark ? "#2dd4a8" : "primary.main")
                    : isDark
                      ? "rgba(255,255,255,0.1)"
                      : "divider",
                  bgcolor: isSelected
                    ? alpha(
                        option.color ||
                          (isDark ? "#2dd4a8" : theme.palette.primary.main),
                        0.15
                      )
                    : "transparent",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    borderColor:
                      option.color || (isDark ? "#2dd4a8" : "primary.main"),
                    bgcolor: alpha(
                      option.color ||
                        (isDark ? "#2dd4a8" : theme.palette.primary.main),
                      isSelected ? 0.2 : 0.05
                    ),
                  },
                }}
              >
                <Checkbox
                  size="small"
                  checked={isSelected}
                  onChange={() => onToggle(option.id)}
                  onClick={(e) => e.stopPropagation()}
                  icon={
                    <RadioButtonUnchecked
                      sx={{
                        fontSize: 16,
                        color: isDark
                          ? "rgba(255,255,255,0.3)"
                          : "text.disabled",
                      }}
                    />
                  }
                  checkedIcon={
                    <CheckCircle
                      sx={{
                        fontSize: 16,
                        color:
                          option.color || (isDark ? "#2dd4a8" : "primary.main"),
                      }}
                    />
                  }
                  sx={{ p: 0 }}
                />

                {option.color && (
                  <Box
                    sx={{
                      width: 4,
                      height: 16,
                      borderRadius: 0.5,
                      bgcolor: option.color,
                    }}
                  />
                )}

                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: isSelected ? 600 : 500,
                    color: isSelected
                      ? option.color || (isDark ? "#2dd4a8" : "text.primary")
                      : "text.primary",
                  }}
                >
                  {option.name}
                </Typography>

                {showCounts && option.count !== undefined && (
                  <Chip
                    label={option.count}
                    size="small"
                    sx={{
                      height: 16,
                      fontSize: 10,
                      fontWeight: 600,
                      bgcolor: isDark ? "rgba(255,255,255,0.1)" : "grey.100",
                      ml: 0.5,
                    }}
                  />
                )}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default CascadeSelector;
