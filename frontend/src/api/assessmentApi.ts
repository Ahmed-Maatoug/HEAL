import { baseApi } from "./baseApi";
import {
  isMockDataEnabled,
  getMockExamsForApi,
  getMockExamByIdForApi,
  getMockExamsByModuleForApi,
  getMockQuestionsByExamIdForApi,
  getMockAnswersByQuestionIdsForApi,
  submitMockExamForApi,
  getMockGradedSubmissionForApi,
  getMockQuestionCountsBySpecialtyForApi,
  storeMockSubmissionResult,
  simulateApiDelay,
} from "./mockDataProvider";

export interface Exam {
  id: number;
  title: string;
  description?: string;
  specialtyId: number;
  duration: number;
  questionCount: number;
  passingScore: number;
  isPublished: boolean;
  createdAt: string;
  timeLimitMinutes?: number;
  moduleId?: number | null;
}

export interface Question {
  id: number;
  examId: number;
  questionText: string;
  questionType: "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  sequence: number;
  lessonId?: number;
  options?: Answer[];
}

export interface Answer {
  id: number;
  questionId: number;
  answerText: string;
  isCorrect: boolean;
  sequence: number;
  explanation?: string;
}

export interface ExamSubmission {
  examId: number;
  answers: { questionId: number; answerId: number }[];
}

export interface ExamResult {
  id: number;
  examId: number;
  score: number;
  totalPoints: number;
  correctAnswers: number;
  totalQuestions: number;
  passed: boolean;
  completedAt: string;
}

export interface CreateExamRequest {
  title: string;
  mode: "tutor" | "timed";
  questionCount: number;
  specialtyId?: number;
  timeLimit?: boolean;
}

export interface ExamSubmissionWithAnswers {
  examId: number;
  studentId: number;
  attemptNumber?: number;
  answers: Array<{
    questionId: number;
    selectedAnswerIds: number[];
    timeSpentSeconds?: number;
  }>;
}

export interface GradingResult {
  submissionId: number;
  examId: number;
  studentId: number;
  score: number;
  maxScore: number;
  passed: boolean;
  correctAnswers: number;
  totalQuestions: number;
  questionResults: QuestionResult[];
}

export interface QuestionResult {
  questionId: number;
  questionText: string;
  selectedAnswerIds: number[];
  correctAnswerIds: number[];
  isCorrect: boolean;
  points: number;
  earnedPoints: number;
  timeSpentSeconds?: number;
  explanation?: string;
  lessonId?: number;
  difficulty: string;
}

interface ExamResponse {
  id: number;
  title: string;
  description?: string;
  specialtyId: number;
  duration?: number;
  questionCount?: number;
  passingScore: number;
  isPublished?: boolean;
  status?: string;
  timeLimitMinutes?: number;
  moduleId?: number | null;
  createdAt: string;
  questions?: Question[];
}

const transformExam = (exam: ExamResponse): Exam => ({
  ...exam,
  isPublished: exam.status === "ACTIVE" || exam.isPublished || false,
  duration: exam.timeLimitMinutes || exam.duration || 0,
  questionCount: exam.questionCount || 0,
  moduleId: exam.moduleId || null,
});

export const assessmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Exams
    getExams: builder.query<Exam[], void>({
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          return { data: getMockExamsForApi() };
        }
        // Otherwise use real API
        const result = await baseQuery("/assessments/exams?limit=1000");
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: { data: ExamResponse[]; meta?: unknown } | ExamResponse[];
        };
        const items = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        return { data: items.map(transformExam) };
      },
      providesTags: ["Exam"],
      // Cache exams list for 5 minutes
      keepUnusedDataFor: 300,
    }),

    getExamById: builder.query<Exam & { questions: Question[] }, number>({
      queryFn: async (id, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          const exam = getMockExamByIdForApi(id);
          if (!exam) {
            return { error: { status: 404, data: "Exam not found" } };
          }
          return { data: exam };
        }
        // Otherwise use real API
        const result = await baseQuery(`/assessments/exams/${id}`);
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: ExamResponse & { questions?: Question[] };
        };
        const exam = transformExam(response.data);
        return {
          data: {
            ...exam,
            questions: response.data.questions || [],
          } as Exam & { questions: Question[] },
        };
      },
      providesTags: (_result, _error, id) => [{ type: "Exam", id }],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),

    createExam: builder.mutation<Exam, CreateExamRequest>({
      query: (data) => ({
        url: "/assessments/exams",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: ExamResponse }) =>
        transformExam(response.data),
      invalidatesTags: ["Exam"],
    }),

    getExamsByModule: builder.query<Exam[], number>({
      queryFn: async (moduleId, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          return { data: getMockExamsByModuleForApi(moduleId) };
        }
        // Otherwise use real API
        const result = await baseQuery(`/assessments/exams/module/${moduleId}`);
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: ExamResponse[];
        };
        const items = response.data || [];
        return { data: items.map(transformExam) };
      },
      providesTags: (result, _error, moduleId) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Exam" as const, id })),
              { type: "Exam", id: `module-${moduleId}` },
            ]
          : ["Exam"],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),

    getExamsBySpecialty: builder.query<Exam[], number>({
      query: (specialtyId) => `/assessments/exams/specialty/${specialtyId}`,
      transformResponse: (response: {
        success: boolean;
        data: ExamResponse[];
      }) => {
        const items = response.data || [];
        return items.map(transformExam);
      },
      providesTags: (result, _error, specialtyId) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Exam" as const, id })),
              { type: "Exam", id: `specialty-${specialtyId}` },
            ]
          : ["Exam"],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),

    // Questions
    getQuestionsByExam: builder.query<Question[], number>({
      queryFn: async (examId, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          return { data: getMockQuestionsByExamIdForApi(examId) };
        }
        // Otherwise use real API
        const result = await baseQuery(`/assessments/questions/exam/${examId}`);
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: { data: Question[]; meta?: unknown } | Question[];
        };
        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        return { data };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Question" as const, id })),
              "Question",
            ]
          : ["Question"],
      // Cache for 5 minutes - questions rarely change
      keepUnusedDataFor: 300,
    }),

    // Answers
    getAnswersByQuestion: builder.query<Answer[], number[]>({
      queryFn: async (questionIds, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          if (!questionIds || questionIds.length === 0) {
            return { data: [] };
          }
          return { data: getMockAnswersByQuestionIdsForApi(questionIds) };
        }
        // Otherwise use real API
        if (!questionIds || questionIds.length === 0) {
          return { data: [] };
        }
        const result = await baseQuery(
          `/assessments/qcm/answers?questionIds=${questionIds.join(",")}`
        );
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: Array<{
            question: { id: number };
            answers: Answer[];
          }>;
        };
        // Backend returns nested structure, flatten it
        if (!response.data || !Array.isArray(response.data)) {
          return { data: [] };
        }
        // Flatten all answers from all questions into a single array
        const allAnswers: Answer[] = [];
        response.data.forEach((item) => {
          if (item.answers && Array.isArray(item.answers)) {
            item.answers.forEach((answer) => {
              allAnswers.push({
                ...answer,
                questionId: item.question.id,
              });
            });
          }
        });
        return { data: allAnswers };
      },
      providesTags: (result) =>
        result ? [{ type: "Question", id: "answers" }] : ["Question"],
      // Cache for 5 minutes - answers rarely change
      keepUnusedDataFor: 300,
    }),

    // Submissions
    submitExam: builder.mutation<ExamResult, ExamSubmission>({
      query: (data) => ({
        url: `/assessments/exams/${data.examId}/submit`,
        method: "POST",
        body: { answers: data.answers },
      }),
      invalidatesTags: ["Exam", "Progress"],
    }),

    getExamResults: builder.query<ExamResult[], void>({
      query: () => "/assessments/results",
      transformResponse: (response: {
        success: boolean;
        data: { data: ExamResult[]; meta?: unknown } | ExamResult[];
      }) => {
        // Handle both paginated response and direct array
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Progress"],
    }),

    getExamResultById: builder.query<ExamResult, number>({
      query: (id) => `/assessments/results/${id}`,
      transformResponse: (response: { success: boolean; data: ExamResult }) =>
        response.data,
      providesTags: (result, error, id) => [{ type: "Progress", id }],
    }),

    // Submit exam with answers
    submitExamWithAnswers: builder.mutation<
      GradingResult,
      ExamSubmissionWithAnswers
    >({
      queryFn: async (data, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay(200, 500);
          const result = submitMockExamForApi(data);
          // Store for later retrieval
          storeMockSubmissionResult(result);
          return { data: result };
        }
        // Otherwise use real API
        const result = await baseQuery({
          url: "/assessments/submissions/submit",
          method: "POST",
          body: data,
        });
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: GradingResult;
        };
        return { data: response.data };
      },
      invalidatesTags: ["Exam", "Progress"],
    }),

    // Get graded submission result
    getGradedSubmission: builder.query<GradingResult, number>({
      queryFn: async (submissionId, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          if (process.env.NODE_ENV === "development") {
            console.log("[getGradedSubmission] Fetching submission:", submissionId);
          }
          const result = getMockGradedSubmissionForApi(submissionId);
          if (!result) {
            if (process.env.NODE_ENV === "development") {
              console.warn("[getGradedSubmission] Submission not found:", submissionId);
            }
            return { error: { status: 404, data: "Submission not found" } };
          }
          return { data: result };
        }
        // Otherwise use real API
        const result = await baseQuery(
          `/assessments/submissions/${submissionId}`
        );
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: GradingResult;
        };
        return { data: response.data };
      },
      providesTags: (_result, _error, id) => [{ type: "Progress", id }],
    }),

    // Get exam results for student
    getExamResultsForStudent: builder.query<
      GradingResult[],
      { examId: number; studentId: number }
    >({
      query: ({ examId, studentId }) =>
        `/assessments/results/exam/${examId}/student/${studentId}`,
      transformResponse: (response: {
        success: boolean;
        data: GradingResult[];
      }) => response.data || [],
      providesTags: ["Progress"],
    }),

    // PERFORMANCE: Lightweight endpoint for question counts by specialty
    // Returns aggregated counts via SQL GROUP BY instead of fetching 1000 exams
    getQuestionCountsBySpecialty: builder.query<
      { specialtyId: number; totalQuestions: number }[],
      void
    >({
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockDataEnabled()) {
          await simulateApiDelay();
          return { data: getMockQuestionCountsBySpecialtyForApi() };
        }
        // Otherwise use real API
        const result = await baseQuery(
          "/assessments/exams/question-counts-by-specialty"
        );
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: { specialtyId: number; totalQuestions: number }[];
        };
        return { data: response.data || [] };
      },
      providesTags: ["Exam"],
      // Cache for 10 minutes - this is static aggregated data
      keepUnusedDataFor: 600,
    }),
  }),
});

export const {
  useGetExamsQuery,
  useGetExamByIdQuery,
  useCreateExamMutation,
  useGetExamsByModuleQuery,
  useGetExamsBySpecialtyQuery,
  useGetQuestionsByExamQuery,
  useGetAnswersByQuestionQuery,
  useSubmitExamMutation,
  useGetExamResultsQuery,
  useGetExamResultByIdQuery,
  useSubmitExamWithAnswersMutation,
  useGetGradedSubmissionQuery,
  useGetExamResultsForStudentQuery,
  useGetQuestionCountsBySpecialtyQuery,
} = assessmentApi;
