/**
 * Answer Status Calculation Utilities for QCM
 *
 * Calculates the correctness status of a user's answer selection:
 * - correct: All selected are correct AND all correct are selected
 * - partial: Selected only correct ones but missed some
 * - incorrect: At least one wrong answer selected
 */

export type AnswerStatus = 'unanswered' | 'correct' | 'partial' | 'incorrect';

export interface AnswerOption {
  id: number;
  isCorrect: boolean;
}

/**
 * Calculate the status of a user's answer selection
 * @param selectedIds - Array of answer IDs the user selected
 * @param answers - Array of all answer options with isCorrect flag
 * @returns The status of the answer
 */
export function calculateAnswerStatus(
  selectedIds: number[],
  answers: AnswerOption[]
): AnswerStatus {
  // No answer selected
  if (!selectedIds || selectedIds.length === 0) {
    return 'unanswered';
  }

  // Get correct answer IDs as a Set for O(1) lookup
  const correctAnswerIds = new Set(
    answers.filter(a => a.isCorrect).map(a => a.id)
  );

  // Check if any selected answer is wrong
  const hasWrongSelection = selectedIds.some(id => !correctAnswerIds.has(id));

  if (hasWrongSelection) {
    // Red - at least one wrong answer selected (regardless of correct ones)
    return 'incorrect';
  }

  // At this point, all selected answers are correct
  // Check if ALL correct answers are selected
  const selectedSet = new Set(selectedIds);
  const allCorrectSelected = [...correctAnswerIds].every(id => selectedSet.has(id));

  if (allCorrectSelected) {
    // Green - perfect answer (all correct selected, no wrong)
    return 'correct';
  }

  // Yellow - some correct answers are missing
  return 'partial';
}

/**
 * Get the border/text color for a status
 */
export function getStatusColor(status: AnswerStatus): string | undefined {
  switch (status) {
    case 'correct':
      return '#22c55e'; // Green
    case 'partial':
      return '#f59e0b'; // Yellow/Amber
    case 'incorrect':
      return '#ef4444'; // Red
    default:
      return undefined;
  }
}

/**
 * Get the background color (lighter variant) for a status
 */
export function getStatusBgColor(status: AnswerStatus): string | undefined {
  switch (status) {
    case 'correct':
      return 'rgba(34, 197, 94, 0.15)';
    case 'partial':
      return 'rgba(245, 158, 11, 0.15)';
    case 'incorrect':
      return 'rgba(239, 68, 68, 0.15)';
    default:
      return undefined;
  }
}
