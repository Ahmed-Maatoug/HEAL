import { baseApi } from "./baseApi";

// ==========================================
// Types
// ==========================================

export type StudyStatus = "unused" | "correct" | "incorrect" | "marked" | "omitted";

export interface QBankQuestion {
  questionId: number;
  questionText: string;
  questionType: "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  examId: number;
  examTitle: string | null;
  specialtyId: number | null;
  studyStatus: StudyStatus;
  isMarked: boolean;
  attemptCount: number;
  lastAttemptAt: string | null;
}

export interface StudyStatusCounts {
  unused: number;
  correct: number;
  incorrect: number;
  marked: number;
  omitted: number;
}

export interface QBankFilters {
  studentId: number;
  statuses?: StudyStatus[];
  specialtyIds?: number[];
  subjectIds?: number[];
  limit?: number;
  offset?: number;
}

export interface QuestionHistory {
  id: number;
  studentId: number;
  questionId: number;
  examId: number | null;
  isCorrect: boolean | null;
  isMarked: boolean;
  isOmitted: boolean;
  selectedAnswerIds: number[] | null;
  timeSpentSeconds: number | null;
  attemptCount: number;
  lastAttemptAt: string;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// API Endpoints
// ==========================================

export const qbankApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get filtered questions by study status
     * Uses OR logic for multiple statuses (union)
     */
    getQBankQuestions: builder.query<QBankQuestion[], QBankFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        params.set("studentId", String(filters.studentId));

        if (filters.statuses && filters.statuses.length > 0) {
          params.set("statuses", filters.statuses.join(","));
        }
        if (filters.specialtyIds && filters.specialtyIds.length > 0) {
          params.set("specialtyIds", filters.specialtyIds.join(","));
        }
        if (filters.subjectIds && filters.subjectIds.length > 0) {
          params.set("subjectIds", filters.subjectIds.join(","));
        }
        if (filters.limit) {
          params.set("limit", String(filters.limit));
        }
        if (filters.offset) {
          params.set("offset", String(filters.offset));
        }

        return `/assessments/qbank/questions?${params.toString()}`;
      },
      transformResponse: (response: { success: boolean; data: QBankQuestion[] }) =>
        response.data || [],
      providesTags: (result, error, filters) => [
        { type: "Question", id: `qbank-${filters.studentId}` },
        "Question",
      ],
    }),

    /**
     * Get study status counts for badges/UI
     */
    getStudyStatusCounts: builder.query<
      StudyStatusCounts,
      { studentId: number; specialtyIds?: number[]; subjectIds?: number[] }
    >({
      query: ({ studentId, specialtyIds, subjectIds }) => {
        const params = new URLSearchParams();
        params.set("studentId", String(studentId));

        if (specialtyIds && specialtyIds.length > 0) {
          params.set("specialtyIds", specialtyIds.join(","));
        }
        if (subjectIds && subjectIds.length > 0) {
          params.set("subjectIds", subjectIds.join(","));
        }

        return `/assessments/qbank/counts?${params.toString()}`;
      },
      transformResponse: (response: { success: boolean; data: StudyStatusCounts }) =>
        response.data || { unused: 0, correct: 0, incorrect: 0, marked: 0, omitted: 0 },
      providesTags: (result, error, { studentId }) => [
        { type: "Question", id: `qbank-counts-${studentId}` },
        "Question",
      ],
    }),

    /**
     * Get marked/bookmarked question IDs for a student
     */
    getMarkedQuestions: builder.query<number[], number>({
      query: (studentId) => `/assessments/qbank/marked?studentId=${studentId}`,
      transformResponse: (response: { success: boolean; data: { questionIds: number[] } }) =>
        response.data?.questionIds || [],
      providesTags: (result, error, studentId) => [
        { type: "Question", id: `qbank-marked-${studentId}` },
      ],
    }),

    /**
     * Get question history for a specific question
     */
    getQuestionHistory: builder.query<
      QuestionHistory | null,
      { studentId: number; questionId: number }
    >({
      query: ({ studentId, questionId }) =>
        `/assessments/qbank/history/${questionId}?studentId=${studentId}`,
      transformResponse: (response: { success: boolean; data: QuestionHistory | null }) =>
        response.data,
      providesTags: (result, error, { questionId }) => [
        { type: "Question", id: `qbank-history-${questionId}` },
      ],
    }),

    /**
     * Toggle question bookmark status
     * Returns the new isMarked state
     */
    toggleQuestionBookmark: builder.mutation<
      { isMarked: boolean },
      { studentId: number; questionId: number }
    >({
      query: (body) => ({
        url: "/assessments/qbank/bookmark",
        method: "POST",
        body,
      }),
      transformResponse: (response: { success: boolean; data: { isMarked: boolean } }) =>
        response.data,
      // Optimistic update for better UX
      async onQueryStarted({ studentId, questionId }, { dispatch, queryFulfilled }) {
        // Optimistically update the marked questions list
        const patchResult = dispatch(
          qbankApi.util.updateQueryData("getMarkedQuestions", studentId, (draft) => {
            const index = draft.indexOf(questionId);
            if (index === -1) {
              draft.push(questionId);
            } else {
              draft.splice(index, 1);
            }
          })
        );

        try {
          await queryFulfilled;
        } catch {
          // Revert on error
          patchResult.undo();
        }
      },
      invalidatesTags: (result, error, { studentId }) => [
        { type: "Question", id: `qbank-${studentId}` },
        { type: "Question", id: `qbank-counts-${studentId}` },
        { type: "Question", id: `qbank-marked-${studentId}` },
      ],
    }),

    /**
     * Sync bookmarks from localStorage to database
     * Call this once when migrating from localStorage bookmarks
     */
    syncBookmarks: builder.mutation<
      { synced: number },
      { studentId: number; questionIds: number[] }
    >({
      query: (body) => ({
        url: "/assessments/qbank/sync-bookmarks",
        method: "POST",
        body,
      }),
      transformResponse: (response: { success: boolean; data: { synced: number } }) =>
        response.data,
      invalidatesTags: (result, error, { studentId }) => [
        { type: "Question", id: `qbank-${studentId}` },
        { type: "Question", id: `qbank-counts-${studentId}` },
        { type: "Question", id: `qbank-marked-${studentId}` },
      ],
    }),
  }),
});

// ==========================================
// Export Hooks
// ==========================================

export const {
  useGetQBankQuestionsQuery,
  useLazyGetQBankQuestionsQuery,
  useGetStudyStatusCountsQuery,
  useGetMarkedQuestionsQuery,
  useGetQuestionHistoryQuery,
  useToggleQuestionBookmarkMutation,
  useSyncBookmarksMutation,
} = qbankApi;

// ==========================================
// Utility Types for Components
// ==========================================

export interface StudyStatusConfig {
  id: StudyStatus;
  label: string;
  labelFr: string; // French label
  color: string;
  bgColor: string;
  borderColor: string;
  iconColor: string;
}

export const STUDY_STATUS_CONFIG: Record<StudyStatus, StudyStatusConfig> = {
  unused: {
    id: "unused",
    label: "Unused",
    labelFr: "Non fait",
    color: "gray",
    bgColor: "bg-gray-100 dark:bg-gray-800",
    borderColor: "border-gray-300 dark:border-gray-600",
    iconColor: "text-gray-500",
  },
  correct: {
    id: "correct",
    label: "Correct",
    labelFr: "Correct",
    color: "emerald",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    borderColor: "border-emerald-300 dark:border-emerald-700",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  incorrect: {
    id: "incorrect",
    label: "Incorrect",
    labelFr: "Incorrect",
    color: "rose",
    bgColor: "bg-rose-100 dark:bg-rose-900/30",
    borderColor: "border-rose-300 dark:border-rose-700",
    iconColor: "text-rose-600 dark:text-rose-400",
  },
  marked: {
    id: "marked",
    label: "Marked",
    labelFr: "Marqué",
    color: "amber",
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
    borderColor: "border-amber-300 dark:border-amber-700",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  omitted: {
    id: "omitted",
    label: "Omitted",
    labelFr: "Omis",
    color: "indigo",
    bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
    borderColor: "border-indigo-300 dark:border-indigo-700",
    iconColor: "text-indigo-600 dark:text-indigo-400",
  },
};
