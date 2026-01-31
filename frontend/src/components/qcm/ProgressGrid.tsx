"use client";

import { memo } from "react";
import { Box, Button } from "@mui/material";
import {
  type AnswerStatus,
  getStatusColor,
  getStatusBgColor,
} from "@/utils/qcm/answerStatus";

export interface ProgressGridProps {
  /** Total number of questions */
  total: number;
  /** Current question index (0-based) */
  current: number;
  /** Set of answered question indices */
  answered: Set<number>;
  /** Set of bookmarked question indices */
  bookmarked: Set<number>;
  /** Set of flagged question indices (optional, exam only) */
  flagged?: Set<number>;
  /** Set of revealed question indices (questions user has seen answer for) */
  revealedQuestions: Set<number>;
  /** Map of question index to answer status (only for revealed questions) */
  questionStatuses: Map<number, AnswerStatus>;
  /** Set of skipped question indices (questions user skipped without answering) */
  skippedQuestions?: Set<number>;
  /** Callback when a question is selected */
  onSelect: (index: number) => void;
}

/**
 * Progress Grid Component for QCM
 *
 * Displays a grid of question numbers with color-coded status:
 * - Green: Correct answer (all correct selected, no wrong)
 * - Yellow: Partial answer (some correct missing)
 * - Red: Incorrect answer (at least one wrong selected)
 *
 * Memoized for performance - only re-renders when props change.
 */
function ProgressGridComponent({
  total,
  current,
  answered,
  bookmarked,
  flagged = new Set(),
  revealedQuestions,
  questionStatuses,
  skippedQuestions = new Set(),
  onSelect,
}: ProgressGridProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(6, 1fr)",
        gap: 1,
      }}
    >
      {Array.from({ length: total }, (_, i) => {
        const isAnswered = answered.has(i);
        const isCurrent = i === current;
        const isBookmarked = bookmarked.has(i);
        const isFlagged = flagged.has(i);
        const isRevealed = revealedQuestions.has(i);
        const isSkipped = skippedQuestions.has(i);

        // Get status color only for revealed questions
        const status = isRevealed ? questionStatuses.get(i) : undefined;
        const statusColor = status ? getStatusColor(status) : undefined;
        const statusBgColor = status ? getStatusBgColor(status) : undefined;

        // Determine border color with priority:
        // 1. Status color (for revealed questions)
        // 2. Skipped (gray dashed)
        // 3. Bookmark (warning)
        // 4. Flagged (error)
        // 5. Current (primary)
        // 6. Answered (success/primary)
        // 7. Default (divider)
        const getBorderColor = () => {
          if (statusColor) return statusColor;
          if (isSkipped) return "text.disabled";
          if (isBookmarked) return "warning.main";
          if (isFlagged) return "error.main";
          if (isCurrent) return "primary.main";
          if (isAnswered) return "success.main";
          return "divider";
        };

        // Determine background color
        const getBgColor = () => {
          if (isCurrent) return undefined; // Current uses contained variant
          if (statusBgColor) return statusBgColor;
          if (isSkipped) return "action.disabledBackground";
          if (isAnswered) return "success.light";
          return undefined;
        };

        // Determine text color
        const getTextColor = () => {
          if (isCurrent) return "white";
          if (statusColor) return statusColor;
          if (isSkipped) return "text.disabled";
          if (isAnswered) return "success.main";
          return "text.secondary";
        };

        // Determine border style (dashed for skipped)
        const getBorderStyle = () => {
          if (isSkipped) return "dashed";
          return "solid";
        };

        return (
          <Button
            key={i}
            onClick={() => onSelect(i)}
            variant={isCurrent ? "contained" : "outlined"}
            size="small"
            sx={{
              minWidth: 40,
              height: 40,
              p: 0,
              borderRadius: 2,
              bgcolor: getBgColor(),
              borderColor: getBorderColor(),
              borderWidth: isBookmarked || isFlagged || statusColor || isSkipped ? 2 : 1,
              borderStyle: getBorderStyle(),
              color: getTextColor(),
              fontWeight: statusColor ? 600 : undefined,
              "&:hover": {
                bgcolor: isCurrent ? "primary.dark" : "action.hover",
              },
            }}
          >
            {i + 1}
          </Button>
        );
      })}
    </Box>
  );
}

// Memoized export for performance
export const ProgressGrid = memo(ProgressGridComponent);

export default ProgressGrid;
