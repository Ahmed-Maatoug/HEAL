import { useMemo } from 'react';
import {
  calculateAnswerStatus,
  type AnswerStatus,
  type AnswerOption,
} from '@/utils/qcm/answerStatus';

interface Question {
  id: number;
}

/**
 * Memoized hook to calculate answer statuses for revealed questions
 *
 * Only calculates status for questions that have been revealed (user clicked Next),
 * optimized for performance with proper memoization.
 *
 * @param selectedAnswers - Record of question index to selected answer IDs
 * @param allAnswers - Array of all answer options (all questions)
 * @param questions - Array of questions
 * @param revealedQuestions - Set of question indices that have been revealed
 * @returns Map of question index to answer status
 */
export function useAnswerStatuses(
  selectedAnswers: Record<number, number[]>,
  allAnswers: AnswerOption[] | undefined,
  questions: Question[] | undefined,
  revealedQuestions: Set<number>
): Map<number, AnswerStatus> {
  return useMemo(() => {
    const statusMap = new Map<number, AnswerStatus>();

    if (!questions || !allAnswers || revealedQuestions.size === 0) {
      return statusMap;
    }

    // Pre-index answers by questionId for O(1) lookup
    const answersByQuestionId = new Map<number, AnswerOption[]>();
    for (const answer of allAnswers) {
      const questionId = (answer as AnswerOption & { questionId: number }).questionId;
      if (!answersByQuestionId.has(questionId)) {
        answersByQuestionId.set(questionId, []);
      }
      answersByQuestionId.get(questionId)!.push(answer);
    }

    // Calculate status only for revealed questions
    revealedQuestions.forEach((questionIndex) => {
      const question = questions[questionIndex];
      if (!question) return;

      const questionAnswers = answersByQuestionId.get(question.id) || [];
      const selected = selectedAnswers[questionIndex] || [];

      statusMap.set(questionIndex, calculateAnswerStatus(selected, questionAnswers));
    });

    return statusMap;
  }, [selectedAnswers, allAnswers, questions, revealedQuestions]);
}
