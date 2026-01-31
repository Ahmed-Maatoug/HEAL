/**
 * QCM Session Types
 * Defines the data structures for exam session management,
 * enabling resume, restart, and auto-save functionality.
 */

export type ExamType = "EXAM" | "CERTIFICATION_SERIES" | "OBJECTIVE_SERIES";
export type SessionStatus = "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
export type ExamMode = "standard" | "timed";

/**
 * Represents an active or completed exam session
 */
export interface ExamSession {
  sessionId: string;
  examType: ExamType;
  examId: number | null;
  seriesId: number | null;
  studentId: number;
  mode: ExamMode;
  status: SessionStatus;
  startedAt: string;
  timeLimitMinutes: number | null;
  elapsedSeconds: number;
  currentQuestionIndex: number;
  totalQuestions: number;
  answers: Record<number, number[]>; // questionIndex -> selectedAnswerIds
  bookmarks: number[]; // bookmarked question indices
  notes: Record<number, string>; // questionId -> note content
  lastUpdatedAt: string;
}

/**
 * Parameters for creating a new session
 */
export interface CreateSessionParams {
  examType: ExamType;
  examId?: number;
  seriesId?: number;
  studentId: number;
  mode: ExamMode;
  totalQuestions: number;
  timeLimitMinutes?: number;
}

/**
 * Parameters for updating an existing session
 */
export interface UpdateSessionParams {
  sessionId: string;
  currentQuestionIndex?: number;
  answers?: Record<number, number[]>;
  bookmarks?: number[];
  notes?: Record<number, string>;
  elapsedSeconds?: number;
}

/**
 * Parameters for querying an active session
 */
export interface GetActiveSessionParams {
  examType: ExamType;
  examId?: number;
  seriesId?: number;
  studentId: number;
}

/**
 * Parameters for completing/submitting a session
 */
export interface CompleteSessionParams {
  sessionId: string;
  answers: SubmissionAnswer[];
}

/**
 * Individual answer for submission
 */
export interface SubmissionAnswer {
  questionId: number;
  selectedAnswerIds: number[];
  timeSpentSeconds?: number;
}

/**
 * API response wrapper
 */
export interface SessionApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
