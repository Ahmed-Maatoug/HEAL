import { baseApi } from "./baseApi";

// ============================================
// TYPES
// ============================================

export interface CourseProgress {
  id: number;
  studentId: number;
  courseId: number;
  completedLessons: number[];
  totalLessons: number;
  completionPercentage: number;
  isCompleted: boolean;
  firstCompletedAt?: string;
  lastUpdatedAt: string;
  createdAt: string;
}

// ============================================
// GRAPHQL QUERIES & MUTATIONS
// ============================================

const GET_COURSE_PROGRESS = `
  query GetCourseProgress($courseId: Int!) {
    getCourseProgress(courseId: $courseId) {
      id
      studentId
      courseId
      completedLessons
      totalLessons
      completionPercentage
      isCompleted
      firstCompletedAt
      lastUpdatedAt
      createdAt
    }
  }
`;

const GET_BATCH_COURSE_PROGRESS = `
  query GetBatchCourseProgress($courseIds: [Int!]!) {
    getBatchCourseProgress(courseIds: $courseIds) {
      id
      studentId
      courseId
      completedLessons
      totalLessons
      completionPercentage
      isCompleted
      firstCompletedAt
      lastUpdatedAt
      createdAt
    }
  }
`;

const COMPLETE_LESSON_PROGRESS = `
  mutation CompleteLessonProgress($courseId: Int!, $lessonId: Int!, $totalLessons: Int!) {
    completeLessonProgress(courseId: $courseId, lessonId: $lessonId, totalLessons: $totalLessons) {
      id
      studentId
      courseId
      completedLessons
      totalLessons
      completionPercentage
      isCompleted
      firstCompletedAt
      lastUpdatedAt
      createdAt
    }
  }
`;

// ============================================
// API ENDPOINTS
// ============================================

export const courseProgressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get progress for a single course
    getCourseProgress: builder.query<CourseProgress | null, number>({
      query: (courseId) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: GET_COURSE_PROGRESS,
          variables: { courseId },
        },
      }),
      transformResponse: (response: {
        data?: { getCourseProgress: CourseProgress | null };
      }) => response.data?.getCourseProgress || null,
      providesTags: (_result, _error, courseId) => [
        { type: "Progress", id: `course-${courseId}` },
      ],
    }),

    // Batch fetch progress for multiple courses (prevents N+1 queries)
    getBatchCourseProgress: builder.query<CourseProgress[], number[]>({
      query: (courseIds) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: GET_BATCH_COURSE_PROGRESS,
          variables: { courseIds },
        },
      }),
      transformResponse: (response: {
        data?: { getBatchCourseProgress: CourseProgress[] };
      }) => response.data?.getBatchCourseProgress || [],
      providesTags: (result) =>
        result
          ? [
              "Progress",
              ...result.map((item) => ({
                type: "Progress" as const,
                id: `course-${item.courseId}`,
              })),
              { type: "Progress", id: "COURSE_LIST" },
            ]
          : ["Progress", { type: "Progress", id: "COURSE_LIST" }],
    }),

    // Mark a lesson as complete and update course progress
    completeLessonProgress: builder.mutation<
      CourseProgress,
      { courseId: number; lessonId: number; totalLessons: number }
    >({
      query: ({ courseId, lessonId, totalLessons }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: COMPLETE_LESSON_PROGRESS,
          variables: { courseId, lessonId, totalLessons },
        },
      }),
      transformResponse: (response: {
        data?: { completeLessonProgress: CourseProgress };
      }) => {
        if (!response.data?.completeLessonProgress) {
          throw new Error("Failed to complete lesson progress");
        }
        return response.data.completeLessonProgress;
      },
      invalidatesTags: (_result, _error, { courseId }) => [
        { type: "Progress", id: `course-${courseId}` },
        { type: "Progress", id: "COURSE_LIST" },
      ],
    }),
  }),
});

// ============================================
// HOOKS EXPORT
// ============================================

export const {
  useGetCourseProgressQuery,
  useGetBatchCourseProgressQuery,
  useCompleteLessonProgressMutation,
} = courseProgressApi;

// ============================================
// HELPER: Create progress lookup map by courseId
// ============================================

export function createCourseProgressMap(
  progressData: CourseProgress[] | undefined
): Map<number, CourseProgress> {
  const map = new Map<number, CourseProgress>();
  if (progressData) {
    progressData.forEach((item) => {
      map.set(item.courseId, item);
    });
  }
  return map;
}
