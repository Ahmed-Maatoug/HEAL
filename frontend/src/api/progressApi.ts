import { baseApi } from "./baseApi";

// ============================================
// TYPES
// ============================================

export interface QCMProgressData {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  completionPercentage: number;
  bestScore?: number;
  latestScore?: number;
  attemptCount: number;
  isCompleted: boolean;
  firstCompletedAt?: string;
  lastAttemptAt?: string;
}

export interface CertificationSeriesProgressItem {
  seriesId: string;
  progress: QCMProgressData | null;
}

export interface ObjectiveProgressItem {
  faculty: string;
  year: string;
  progress: QCMProgressData | null;
}

export interface ExamProgressItem {
  faculty: string;
  year: string;
  progress: QCMProgressData | null;
}

export interface FacultyYearInput {
  faculty: string;
  year: string;
}

export interface SpecialtyOverallProgress {
  completedSeries: number;
  totalSeries: number;
  overallPercentage: number;
}

export type ExamDay = "JOUR_1" | "JOUR_2";

// ============================================
// GRAPHQL QUERIES
// ============================================

const BATCH_CERTIFICATION_SERIES_PROGRESS = `
  query BatchCertificationSeriesProgress($seriesIds: [ID!]!) {
    batchCertificationSeriesProgress(seriesIds: $seriesIds) {
      seriesId
      progress {
        totalQuestions
        correctAnswers
        incorrectAnswers
        completionPercentage
        bestScore
        latestScore
        attemptCount
        isCompleted
        lastAttemptAt
      }
    }
  }
`;

const BATCH_OBJECTIVE_PROGRESS = `
  query BatchObjectiveProgress($moduleId: ID!, $pairs: [FacultyYearInput!]!) {
    batchObjectiveProgress(moduleId: $moduleId, pairs: $pairs) {
      faculty
      year
      progress {
        totalQuestions
        correctAnswers
        incorrectAnswers
        completionPercentage
        bestScore
        latestScore
        attemptCount
        isCompleted
        lastAttemptAt
      }
    }
  }
`;

const BATCH_EXAM_PROGRESS = `
  query BatchExamProgress($day: ExamDay!, $pairs: [FacultyYearInput!]!) {
    batchExamProgress(day: $day, pairs: $pairs) {
      faculty
      year
      progress {
        totalQuestions
        correctAnswers
        incorrectAnswers
        completionPercentage
        bestScore
        latestScore
        attemptCount
        isCompleted
        lastAttemptAt
      }
    }
  }
`;

const SPECIALTY_OVERALL_PROGRESS = `
  query SpecialtyOverallProgress($specialtyId: ID!) {
    specialtyOverallProgress(specialtyId: $specialtyId) {
      completedSeries
      totalSeries
      overallPercentage
    }
  }
`;

const EXAM_PROGRESS_BY_DAY = `
  query ExamProgressByDay($day: ExamDay!, $faculty: String!, $year: String!) {
    examProgressByDay(day: $day, faculty: $faculty, year: $year) {
      totalQuestions
      correctAnswers
      incorrectAnswers
      completionPercentage
      bestScore
      latestScore
      attemptCount
      isCompleted
      firstCompletedAt
      lastAttemptAt
    }
  }
`;

const CERTIFICATION_SERIES_PROGRESS = `
  query CertificationSeriesProgress($seriesId: ID!) {
    certificationSeriesProgress(seriesId: $seriesId) {
      totalQuestions
      correctAnswers
      incorrectAnswers
      completionPercentage
      bestScore
      latestScore
      attemptCount
      isCompleted
      firstCompletedAt
      lastAttemptAt
    }
  }
`;

const OBJECTIVE_PROGRESS = `
  query ObjectiveProgress($moduleId: ID!, $faculty: String!, $year: String!) {
    objectiveProgress(moduleId: $moduleId, faculty: $faculty, year: $year) {
      totalQuestions
      correctAnswers
      incorrectAnswers
      completionPercentage
      bestScore
      latestScore
      attemptCount
      isCompleted
      firstCompletedAt
      lastAttemptAt
    }
  }
`;

// ============================================
// API ENDPOINTS
// ============================================

export const progressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Batch fetch progress for certification series listing (prevents N+1)
    getBatchCertificationSeriesProgress: builder.query<
      CertificationSeriesProgressItem[],
      string[]
    >({
      query: (seriesIds) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: BATCH_CERTIFICATION_SERIES_PROGRESS,
          variables: { seriesIds },
        },
      }),
      transformResponse: (response: {
        data?: {
          batchCertificationSeriesProgress: CertificationSeriesProgressItem[];
        };
      }) => response.data?.batchCertificationSeriesProgress || [],
      providesTags: (result) =>
        result
          ? [
              // General "Progress" tag allows invalidation via invalidatesTags: ["Progress"]
              "Progress",
              ...result.map((item) => ({
                type: "Progress" as const,
                id: `series-${item.seriesId}`,
              })),
              { type: "Progress", id: "CERTIFICATION_LIST" },
            ]
          : ["Progress", { type: "Progress", id: "CERTIFICATION_LIST" }],
    }),

    // Batch fetch progress for objective series listing
    getBatchObjectiveProgress: builder.query<
      ObjectiveProgressItem[],
      { moduleId: string; pairs: FacultyYearInput[] }
    >({
      query: ({ moduleId, pairs }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: BATCH_OBJECTIVE_PROGRESS,
          variables: { moduleId, pairs },
        },
      }),
      transformResponse: (response: {
        data?: { batchObjectiveProgress: ObjectiveProgressItem[] };
      }) => response.data?.batchObjectiveProgress || [],
      providesTags: (result, _error, { moduleId }) =>
        result
          ? [
              // General "Progress" tag allows invalidation via invalidatesTags: ["Progress"]
              "Progress",
              ...result.map((item) => ({
                type: "Progress" as const,
                id: `objective-${moduleId}-${item.faculty}-${item.year}`,
              })),
              { type: "Progress", id: `OBJECTIVE_LIST-${moduleId}` },
            ]
          : ["Progress", { type: "Progress", id: `OBJECTIVE_LIST-${moduleId}` }],
    }),

    // Batch fetch progress for exam day listing
    getBatchExamProgress: builder.query<
      ExamProgressItem[],
      { day: ExamDay; pairs: FacultyYearInput[] }
    >({
      query: ({ day, pairs }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: BATCH_EXAM_PROGRESS,
          variables: { day, pairs },
        },
      }),
      transformResponse: (response: {
        data?: { batchExamProgress: ExamProgressItem[] };
      }) => response.data?.batchExamProgress || [],
      providesTags: (result, _error, { day }) =>
        result
          ? [
              // General "Progress" tag allows invalidation via invalidatesTags: ["Progress"]
              "Progress",
              ...result.map((item) => ({
                type: "Progress" as const,
                id: `exam-${day}-${item.faculty}-${item.year}`,
              })),
              { type: "Progress", id: `EXAM_LIST-${day}` },
            ]
          : ["Progress", { type: "Progress", id: `EXAM_LIST-${day}` }],
    }),

    // Specialty overall progress (aggregated)
    getSpecialtyOverallProgress: builder.query<
      SpecialtyOverallProgress | null,
      string
    >({
      query: (specialtyId) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: SPECIALTY_OVERALL_PROGRESS,
          variables: { specialtyId },
        },
      }),
      transformResponse: (response: {
        data?: { specialtyOverallProgress: SpecialtyOverallProgress | null };
      }) => response.data?.specialtyOverallProgress || null,
      providesTags: (_result, _error, specialtyId) => [
        { type: "Progress", id: `specialty-${specialtyId}` },
      ],
    }),

    // Single exam progress query (for preparation page)
    getExamProgressByDay: builder.query<
      QCMProgressData | null,
      { day: ExamDay; faculty: string; year: string }
    >({
      query: ({ day, faculty, year }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: EXAM_PROGRESS_BY_DAY,
          variables: { day, faculty, year },
        },
      }),
      transformResponse: (response: {
        data?: { examProgressByDay: QCMProgressData | null };
      }) => response.data?.examProgressByDay || null,
      providesTags: (_result, _error, { day, faculty, year }) => [
        { type: "Progress", id: `exam-${day}-${faculty}-${year}` },
      ],
    }),

    // Single certification series progress query (for preparation page)
    getCertificationSeriesProgress: builder.query<
      QCMProgressData | null,
      string
    >({
      query: (seriesId) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: CERTIFICATION_SERIES_PROGRESS,
          variables: { seriesId },
        },
      }),
      transformResponse: (response: {
        data?: { certificationSeriesProgress: QCMProgressData | null };
      }) => response.data?.certificationSeriesProgress || null,
      providesTags: (_result, _error, seriesId) => [
        { type: "Progress", id: `series-${seriesId}` },
      ],
    }),

    // Single objective progress query (for preparation page)
    getObjectiveProgress: builder.query<
      QCMProgressData | null,
      { moduleId: string; faculty: string; year: string }
    >({
      query: ({ moduleId, faculty, year }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: OBJECTIVE_PROGRESS,
          variables: { moduleId, faculty, year },
        },
      }),
      transformResponse: (response: {
        data?: { objectiveProgress: QCMProgressData | null };
      }) => response.data?.objectiveProgress || null,
      providesTags: (_result, _error, { moduleId, faculty, year }) => [
        { type: "Progress", id: `objective-${moduleId}-${faculty}-${year}` },
      ],
    }),
  }),
});

// ============================================
// HOOKS EXPORT
// ============================================

export const {
  useGetBatchCertificationSeriesProgressQuery,
  useGetBatchObjectiveProgressQuery,
  useGetBatchExamProgressQuery,
  useGetSpecialtyOverallProgressQuery,
  useGetExamProgressByDayQuery,
  useGetCertificationSeriesProgressQuery,
  useGetObjectiveProgressQuery,
} = progressApi;

// ============================================
// HELPER: Create progress lookup map
// ============================================

export function createCertificationProgressMap(
  progressData: CertificationSeriesProgressItem[] | undefined
): Map<string, QCMProgressData | null> {
  const map = new Map<string, QCMProgressData | null>();
  if (progressData) {
    progressData.forEach((item) => {
      map.set(item.seriesId, item.progress);
    });
  }
  return map;
}

export function createObjectiveProgressMap(
  progressData: ObjectiveProgressItem[] | undefined
): Map<string, QCMProgressData | null> {
  const map = new Map<string, QCMProgressData | null>();
  if (progressData) {
    progressData.forEach((item) => {
      map.set(`${item.faculty}-${item.year}`, item.progress);
    });
  }
  return map;
}

export function createExamProgressMap(
  progressData: ExamProgressItem[] | undefined
): Map<string, QCMProgressData | null> {
  const map = new Map<string, QCMProgressData | null>();
  if (progressData) {
    progressData.forEach((item) => {
      map.set(`${item.faculty}-${item.year}`, item.progress);
    });
  }
  return map;
}
