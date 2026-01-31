/**
 * Mock Data Provider for Development
 *
 * Provides mock data when NEXT_PUBLIC_USE_MOCK_DATA=true
 *
 * Usage:
 * - Set NEXT_PUBLIC_USE_MOCK_DATA=true in .env.local
 * - The provider automatically intercepts API calls and returns mock data
 */

import {
  getMockExams,
  getMockExamById,
  getMockQuestionsByExamId,
  getMockAnswersByQuestionIds,
  gradeMockSubmission,
  type MockExam,
  type MockQuestion,
  type MockAnswer,
} from "@/data/mockExamData";
import {
  getExamsByModule as getObjectiveExamsByModule,
  type MockExam as ObjectiveMockExam,
} from "@/mocks/data/objectiveMockData";
import type {
  Exam,
  Question,
  Answer,
  GradingResult,
  QuestionResult,
  ExamSubmissionWithAnswers,
} from "./assessmentApi";

/**
 * Check if mock data mode is enabled
 * ALWAYS enabled on localhost unless explicitly disabled
 */
export function isMockDataEnabled(): boolean {
  // Explicitly disabled
  if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "false") {
    return false;
  }

  // Client-side: check if on localhost
  if (typeof window !== "undefined") {
    const isLocalhost = window.location.hostname === "localhost" ||
                        window.location.hostname === "127.0.0.1";
    return isLocalhost;
  }

  // Server-side
  return process.env.NODE_ENV === "development";
}

/**
 * Transform mock exam to API format
 */
function transformMockExam(mockExam: MockExam): Exam {
  return {
    id: mockExam.id,
    title: mockExam.title,
    description: mockExam.description,
    specialtyId: mockExam.specialtyId,
    duration: mockExam.duration,
    questionCount: mockExam.questionCount,
    passingScore: mockExam.passingScore,
    isPublished: mockExam.isPublished,
    timeLimitMinutes: mockExam.timeLimitMinutes,
    moduleId: mockExam.moduleId,
    createdAt: mockExam.createdAt,
  };
}

/**
 * Transform mock question to API format
 */
function transformMockQuestion(mockQuestion: MockQuestion): Question {
  return {
    id: mockQuestion.id,
    examId: mockQuestion.examId,
    questionText: mockQuestion.questionText,
    questionType: mockQuestion.questionType,
    difficulty: mockQuestion.difficulty,
    points: mockQuestion.points,
    sequence: mockQuestion.sequence,
    lessonId: mockQuestion.lessonId,
  };
}

/**
 * Transform mock answer to API format
 */
function transformMockAnswer(mockAnswer: MockAnswer): Answer {
  return {
    id: mockAnswer.id,
    questionId: mockAnswer.questionId,
    answerText: mockAnswer.answerText,
    isCorrect: mockAnswer.isCorrect,
    sequence: mockAnswer.sequence,
    explanation: mockAnswer.explanation,
  };
}

/**
 * Transform objective mock exam to API format
 */
function transformObjectiveMockExam(mockExam: ObjectiveMockExam): Exam {
  return {
    id: mockExam.id,
    title: mockExam.title,
    description: undefined,
    specialtyId: mockExam.specialtyId,
    duration: mockExam.duration,
    questionCount: mockExam.questionCount,
    passingScore: 60,
    isPublished: true,
    timeLimitMinutes: mockExam.timeLimitMinutes,
    moduleId: mockExam.moduleId,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Get all exams (mock)
 */
export function getMockExamsForApi(): Exam[] {
  return getMockExams().map(transformMockExam);
}

/**
 * Get exams by module ID (mock) - for objective series
 */
export function getMockExamsByModuleForApi(moduleId: number): Exam[] {
  return getObjectiveExamsByModule(moduleId).map(transformObjectiveMockExam);
}

/**
 * Get exam by ID (mock)
 */
export function getMockExamByIdForApi(
  id: number
): (Exam & { questions: Question[] }) | undefined {
  const mockExam = getMockExamById(id);
  if (!mockExam) return undefined;

  const questions = getMockQuestionsByExamId(id).map(transformMockQuestion);

  return {
    ...transformMockExam(mockExam),
    questions,
  };
}

/**
 * Get questions by exam ID (mock)
 */
export function getMockQuestionsByExamIdForApi(examId: number): Question[] {
  return getMockQuestionsByExamId(examId).map(transformMockQuestion);
}

/**
 * Get answers by question IDs (mock)
 */
export function getMockAnswersByQuestionIdsForApi(
  questionIds: number[]
): Answer[] {
  return getMockAnswersByQuestionIds(questionIds).map(transformMockAnswer);
}

/**
 * Submit exam and get grading result (mock)
 */
export function submitMockExamForApi(
  submission: ExamSubmissionWithAnswers
): GradingResult {
  const result = gradeMockSubmission(submission.examId, submission.answers);
  const questions = getMockQuestionsByExamId(submission.examId);
  const allAnswers = getMockAnswersByQuestionIds(questions.map((q) => q.id));

  // Build detailed question results
  const questionResults: QuestionResult[] = questions.map((q) => {
    const userAnswer = submission.answers.find((a) => a.questionId === q.id);
    const questionAnswers = allAnswers.filter((a) => a.questionId === q.id);
    const correctAnswerIds = questionAnswers
      .filter((a) => a.isCorrect)
      .map((a) => a.id);
    const selectedIds = userAnswer?.selectedAnswerIds || [];

    const isCorrect =
      selectedIds.length === correctAnswerIds.length &&
      selectedIds.every((id) => correctAnswerIds.includes(id));

    const correctAnswer = questionAnswers.find((a) => a.isCorrect);

    return {
      questionId: q.id,
      questionText: q.questionText,
      selectedAnswerIds: selectedIds,
      correctAnswerIds,
      isCorrect,
      points: q.points,
      earnedPoints: isCorrect ? q.points : 0,
      timeSpentSeconds: userAnswer?.timeSpentSeconds || 0,
      explanation: correctAnswer?.explanation,
      lessonId: q.lessonId,
      difficulty: q.difficulty,
    };
  });

  return {
    submissionId: result.submissionId,
    examId: result.examId,
    studentId: submission.studentId,
    score: result.score,
    maxScore: result.maxScore,
    passed: result.passed,
    correctAnswers: result.correctAnswers,
    totalQuestions: result.totalQuestions,
    questionResults,
  };
}

/**
 * Get graded submission by ID (mock)
 * Note: This returns the last submitted result for the exam
 */
export function getMockGradedSubmissionForApi(
  submissionId: number
): GradingResult | undefined {
  // In mock mode, we store the last submission in sessionStorage
  if (typeof window !== "undefined") {
    const stored = sessionStorage.getItem(`mock-submission-${submissionId}`);
    if (stored) {
      return JSON.parse(stored);
    }
  }
  return undefined;
}

/**
 * Store mock submission result
 */
export function storeMockSubmissionResult(result: GradingResult): void {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(
      `mock-submission-${result.submissionId}`,
      JSON.stringify(result)
    );
  }
}

/**
 * Get question counts by specialty (mock)
 */
export function getMockQuestionCountsBySpecialtyForApi(): {
  specialtyId: number;
  totalQuestions: number;
}[] {
  const exams = getMockExams();
  const countsBySpecialty: Record<number, number> = {};

  exams.forEach((exam) => {
    if (!countsBySpecialty[exam.specialtyId]) {
      countsBySpecialty[exam.specialtyId] = 0;
    }
    countsBySpecialty[exam.specialtyId] += exam.questionCount;
  });

  return Object.entries(countsBySpecialty).map(
    ([specialtyId, totalQuestions]) => ({
      specialtyId: parseInt(specialtyId),
      totalQuestions,
    })
  );
}

/**
 * Simulate API delay for realistic behavior
 */
export function simulateApiDelay(minMs: number = 100, maxMs: number = 300): Promise<void> {
  const delay = Math.random() * (maxMs - minMs) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
}
