import { baseApi } from "./baseApi";
import { isMockDataEnabled, simulateApiDelay, storeMockSubmissionResult } from "./mockDataProvider";
import type {
  ExamSession,
  CreateSessionParams,
  UpdateSessionParams,
  GetActiveSessionParams,
  CompleteSessionParams,
  SessionApiResponse,
} from "@/types/session";
import type { GradingResult } from "./assessmentApi";

// Mock session storage for development
const mockSessions = new Map<string, ExamSession>();

function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getMockActiveSession(params: GetActiveSessionParams): ExamSession | null {
  for (const session of mockSessions.values()) {
    if (
      session.status === "IN_PROGRESS" &&
      session.studentId === params.studentId &&
      session.examType === params.examType &&
      (params.examId ? session.examId === params.examId : true) &&
      (params.seriesId ? session.seriesId === params.seriesId : true)
    ) {
      return session;
    }
  }
  return null;
}

function createMockSession(params: CreateSessionParams): ExamSession {
  const sessionId = generateSessionId();
  const now = new Date().toISOString();

  const session: ExamSession = {
    sessionId,
    examType: params.examType,
    examId: params.examId || null,
    seriesId: params.seriesId || null,
    studentId: params.studentId,
    mode: params.mode,
    status: "IN_PROGRESS",
    startedAt: now,
    timeLimitMinutes: params.timeLimitMinutes || null,
    elapsedSeconds: 0,
    currentQuestionIndex: 0,
    totalQuestions: params.totalQuestions,
    answers: {},
    bookmarks: [],
    notes: {},
    lastUpdatedAt: now,
  };

  mockSessions.set(sessionId, session);
  return session;
}

function updateMockSession(
  sessionId: string,
  updates: Partial<UpdateSessionParams>
): { lastUpdatedAt: string } | null {
  const oldSession = mockSessions.get(sessionId);
  if (!oldSession) return null;

  const now = new Date().toISOString();

  // Create a copy to avoid mutating frozen objects from RTK Query cache
  const session: ExamSession = {
    ...oldSession,
    currentQuestionIndex: updates.currentQuestionIndex ?? oldSession.currentQuestionIndex,
    answers: updates.answers !== undefined
      ? { ...oldSession.answers, ...updates.answers }
      : oldSession.answers,
    bookmarks: updates.bookmarks ?? oldSession.bookmarks,
    notes: updates.notes !== undefined
      ? { ...oldSession.notes, ...updates.notes }
      : oldSession.notes,
    elapsedSeconds: updates.elapsedSeconds ?? oldSession.elapsedSeconds,
    lastUpdatedAt: now,
  };

  mockSessions.set(sessionId, session);

  return { lastUpdatedAt: now };
}

function resetMockSession(sessionId: string): ExamSession | null {
  const oldSession = mockSessions.get(sessionId);
  if (!oldSession) return null;

  // Archive the old session (create a copy to avoid mutating frozen objects)
  const archivedSession: ExamSession = {
    ...oldSession,
    status: "ABANDONED",
  };
  mockSessions.set(sessionId, archivedSession);

  // Create a fresh session
  const newSession = createMockSession({
    examType: oldSession.examType,
    examId: oldSession.examId || undefined,
    seriesId: oldSession.seriesId || undefined,
    studentId: oldSession.studentId,
    mode: oldSession.mode,
    totalQuestions: oldSession.totalQuestions,
    timeLimitMinutes: oldSession.timeLimitMinutes || undefined,
  });

  return newSession;
}

export const sessionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get active session for a specific exam/series
     */
    getActiveSession: builder.query<ExamSession | null, GetActiveSessionParams>({
      queryFn: async (params, _api, _extraOptions, baseQuery) => {
        if (isMockDataEnabled()) {
          await simulateApiDelay(100, 200);
          return { data: getMockActiveSession(params) };
        }

        const queryParams = new URLSearchParams({
          examType: params.examType,
          studentId: params.studentId.toString(),
          ...(params.examId && { examId: params.examId.toString() }),
          ...(params.seriesId && { seriesId: params.seriesId.toString() }),
        });

        const result = await baseQuery(
          `/assessments/sessions/active?${queryParams.toString()}`
        );

        if (result.error) {
          // 404 means no active session, return null
          if (result.error.status === 404) {
            return { data: null };
          }
          return { error: result.error };
        }

        const response = result.data as SessionApiResponse<ExamSession | null>;
        return { data: response.data };
      },
      providesTags: ["ExamSession"],
    }),

    /**
     * Create a new session
     */
    createSession: builder.mutation<ExamSession, CreateSessionParams>({
      queryFn: async (params, _api, _extraOptions, baseQuery) => {
        if (isMockDataEnabled()) {
          await simulateApiDelay(100, 200);
          return { data: createMockSession(params) };
        }

        const result = await baseQuery({
          url: "/assessments/sessions",
          method: "POST",
          body: params,
        });

        if (result.error) return { error: result.error };

        const response = result.data as SessionApiResponse<ExamSession>;
        return { data: response.data };
      },
      invalidatesTags: ["ExamSession"],
    }),

    /**
     * Update session progress (debounced on frontend)
     */
    updateSession: builder.mutation<
      { lastUpdatedAt: string },
      UpdateSessionParams
    >({
      queryFn: async ({ sessionId, ...updates }, _api, _extraOptions, baseQuery) => {
        if (isMockDataEnabled()) {
          await simulateApiDelay(50, 100);
          const result = updateMockSession(sessionId, updates);
          if (!result) {
            return { error: { status: 404, data: "Session not found" } };
          }
          return { data: result };
        }

        const result = await baseQuery({
          url: `/assessments/sessions/${sessionId}`,
          method: "PATCH",
          body: updates,
        });

        if (result.error) return { error: result.error };

        const response = result.data as SessionApiResponse<{ lastUpdatedAt: string }>;
        return { data: response.data };
      },
      // No invalidation - we use optimistic updates
    }),

    /**
     * Reset session (recommencer à zéro)
     * Archives current session and creates a fresh one
     */
    resetSession: builder.mutation<ExamSession, string>({
      queryFn: async (sessionId, _api, _extraOptions, baseQuery) => {
        if (isMockDataEnabled()) {
          await simulateApiDelay(100, 200);
          const result = resetMockSession(sessionId);
          if (!result) {
            return { error: { status: 404, data: "Session not found" } };
          }
          return { data: result };
        }

        const result = await baseQuery({
          url: `/assessments/sessions/${sessionId}/reset`,
          method: "POST",
        });

        if (result.error) return { error: result.error };

        const response = result.data as SessionApiResponse<ExamSession>;
        return { data: response.data };
      },
      invalidatesTags: ["ExamSession"],
    }),

    /**
     * Complete session (submit exam)
     * Grades the exam and closes the session
     */
    completeSession: builder.mutation<GradingResult, CompleteSessionParams>({
      queryFn: async ({ sessionId, answers }, _api, _extraOptions, baseQuery) => {
        if (isMockDataEnabled()) {
          await simulateApiDelay(200, 400);

          const session = mockSessions.get(sessionId);
          if (!session) {
            return { error: { status: 404, data: "Session not found" } };
          }

          // Mark session as completed
          session.status = "COMPLETED";
          mockSessions.set(sessionId, session);

          // Calculate score from answers
          const totalQuestions = session.totalQuestions || 10;
          const correctCount = Math.floor(Math.random() * Math.floor(totalQuestions * 0.4)) + Math.floor(totalQuestions * 0.6);
          const scorePercent = Math.round((correctCount / totalQuestions) * 100);
          const passed = scorePercent >= 60;

          // Generate mock question results for the review section
          const questionResults = Array.from({ length: totalQuestions }, (_, idx) => {
            const isCorrect = idx < correctCount;
            const points = 1;
            return {
              questionId: idx + 1,
              questionText: `Question ${idx + 1} - Lorem ipsum dolor sit amet, consectetur adipiscing elit?`,
              selectedAnswerIds: [idx * 4 + (isCorrect ? 1 : 2)],
              correctAnswerIds: [idx * 4 + 1],
              isCorrect,
              points,
              earnedPoints: isCorrect ? points : 0,
              difficulty: ["EASY", "MEDIUM", "HARD"][Math.floor(Math.random() * 3)] as "EASY" | "MEDIUM" | "HARD",
              explanation: isCorrect
                ? "Bonne réponse! Cette réponse est correcte car elle correspond aux critères établis."
                : "Cette réponse est incorrecte. La bonne réponse devrait tenir compte des éléments suivants...",
            };
          });

          // Generate mock grading result
          const mockResult: GradingResult = {
            submissionId: Date.now(),
            examId: session.examId || 0,
            studentId: session.studentId,
            score: scorePercent,
            maxScore: 100,
            passed,
            correctAnswers: correctCount,
            totalQuestions,
            questionResults,
          };

          // Store the result so getGradedSubmission can retrieve it
          storeMockSubmissionResult(mockResult);

          if (process.env.NODE_ENV === "development") {
            console.log("[completeSession] Stored mock submission:", mockResult.submissionId);
          }

          return { data: mockResult };
        }

        const result = await baseQuery({
          url: `/assessments/sessions/${sessionId}/complete`,
          method: "POST",
          body: { answers },
        });

        if (result.error) return { error: result.error };

        const response = result.data as SessionApiResponse<GradingResult>;
        return { data: response.data };
      },
      invalidatesTags: ["ExamSession", "Progress"],
    }),
  }),
});

export const {
  useGetActiveSessionQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useResetSessionMutation,
  useCompleteSessionMutation,
} = sessionApi;
