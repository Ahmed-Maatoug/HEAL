"use client";

import { memo } from "react";
import { Box, Paper, Typography, Checkbox, Radio } from "@mui/material";
import { CheckCircle, Cancel } from "@mui/icons-material";

interface AnswerOptionProps {
  letter: string;
  text: string;
  isSelected: boolean;
  isMultiSelect: boolean;
  onSelect: () => void;
  // Reveal-related props
  isRevealed?: boolean;
  isCorrect?: boolean;
  showCorrectHighlight?: boolean;
}

const AnswerOption = memo(
  function AnswerOption({
    letter,
    text,
    isSelected,
    isMultiSelect,
    onSelect,
    isRevealed = false,
    isCorrect = false,
    showCorrectHighlight = true,
  }: AnswerOptionProps) {
    // Determine border color based on reveal state
    const getBorderColor = () => {
      if (!isRevealed) {
        return isSelected ? "primary.main" : "transparent";
      }
      // During reveal
      if (isCorrect) return "success.main"; // Green for correct answers
      if (isSelected && !isCorrect) return "error.main"; // Red for wrong selection
      return "transparent";
    };

    // Determine background color based on reveal state
    const getBgColor = () => {
      if (!isRevealed) {
        return isSelected ? "rgba(45, 212, 168, 0.08)" : "background.paper";
      }
      // During reveal
      if (isCorrect && isSelected) return "rgba(76, 175, 80, 0.15)"; // Green bg for correct selection
      if (!isCorrect && isSelected) return "rgba(244, 67, 54, 0.15)"; // Red bg for wrong selection
      if (isCorrect && showCorrectHighlight) return "rgba(76, 175, 80, 0.08)"; // Light green for missed correct
      return "background.paper";
    };

    // Get text color for letter
    const getLetterColor = () => {
      if (!isRevealed) {
        return isSelected ? "primary.main" : "text.secondary";
      }
      if (isCorrect) return "success.main";
      if (isSelected && !isCorrect) return "error.main";
      return "text.secondary";
    };

    return (
      <Paper
        onClick={isRevealed ? undefined : onSelect}
        sx={{
          p: 2,
          cursor: isRevealed ? "default" : "pointer",
          border: 2,
          borderColor: getBorderColor(),
          bgcolor: getBgColor(),
          borderRadius: 2,
          transition: "all 0.3s ease",
          position: "relative",
          "&:hover": isRevealed
            ? {}
            : {
                borderColor: isSelected ? "primary.main" : "action.hover",
                bgcolor: isSelected
                  ? "rgba(45, 212, 168, 0.12)"
                  : "action.hover",
              },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
          {/* Selection control */}
          {isMultiSelect ? (
            <Checkbox
              checked={isSelected}
              disabled={isRevealed}
              sx={{
                p: 0,
                mt: -0.5,
                color: isRevealed
                  ? isCorrect
                    ? "success.main"
                    : isSelected
                      ? "error.main"
                      : "action.disabled"
                  : undefined,
                "&.Mui-checked": {
                  color: isRevealed
                    ? isCorrect
                      ? "success.main"
                      : "error.main"
                    : "primary.main",
                },
              }}
              onClick={(e) => e.stopPropagation()}
              onChange={isRevealed ? undefined : onSelect}
            />
          ) : (
            <Radio
              checked={isSelected}
              disabled={isRevealed}
              sx={{
                p: 0,
                mt: -0.5,
                color: isRevealed
                  ? isCorrect
                    ? "success.main"
                    : isSelected
                      ? "error.main"
                      : "action.disabled"
                  : undefined,
                "&.Mui-checked": {
                  color: isRevealed
                    ? isCorrect
                      ? "success.main"
                      : "error.main"
                    : "primary.main",
                },
              }}
              onClick={(e) => e.stopPropagation()}
              onChange={isRevealed ? undefined : onSelect}
            />
          )}

          {/* Letter label */}
          <Typography
            variant="body1"
            fontWeight={700}
            color={getLetterColor()}
            sx={{ minWidth: 24 }}
          >
            {letter}-
          </Typography>

          {/* Answer text */}
          <Typography
            variant="body1"
            color="text.primary"
            sx={{ flex: 1, lineHeight: 1.6 }}
          >
            {text}
          </Typography>

          {/* Reveal indicator icons */}
          {isRevealed && (
            <Box sx={{ display: "flex", alignItems: "center", ml: 1 }}>
              {isCorrect && (
                <CheckCircle
                  sx={{
                    color: "success.main",
                    fontSize: 22,
                  }}
                />
              )}
              {!isCorrect && isSelected && (
                <Cancel
                  sx={{
                    color: "error.main",
                    fontSize: 22,
                  }}
                />
              )}
            </Box>
          )}
        </Box>
      </Paper>
    );
  },
  // Custom comparison for performance
  (prevProps, nextProps) => {
    return (
      prevProps.letter === nextProps.letter &&
      prevProps.text === nextProps.text &&
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.isMultiSelect === nextProps.isMultiSelect &&
      prevProps.isRevealed === nextProps.isRevealed &&
      prevProps.isCorrect === nextProps.isCorrect &&
      prevProps.showCorrectHighlight === nextProps.showCorrectHighlight
    );
  }
);

export default AnswerOption;
