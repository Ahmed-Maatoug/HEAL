import { baseApi } from "./baseApi";

// ============================================================================
// Types
// ============================================================================

export interface DashboardStats {
  coursesInProgress: number;
  questionsCompleted: number;
  totalQuestions: number;
  studyStreak: number;
  totalStudyTimeMinutes: number;
  averageScore: number;
  examsCompleted: number;
}

export interface RecentCourse {
  id: number;
  title: string;
  description: string | null;
  totalChapters: number;
  completedChapters: number;
  progress: number;
  lastAccessedAt: string | null;
  color: string;
}

export interface RecentActivity {
  id: number;
  type: "exam_completed" | "exam_started" | "question_answered";
  title: string;
  score?: number;
  maxScore?: number;
  timestamp: string;
  icon: string;
  color: string;
}

export interface CertificationProgress {
  specialtyId: number;
  specialtyName: string;
  specialtySlug: string;
  totalSeries: number;
  completedSeries: number;
  progress: number;
  lastAttemptAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ============================================================================
// Dashboard API
// ============================================================================

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get aggregated dashboard stats
     */
    getDashboardStats: builder.query<
      DashboardStats,
      { studentId?: number } | void
    >({
      query: (params) => ({
        url: "/dashboard/stats",
        params: params && typeof params === "object" ? params : undefined,
      }),
      transformResponse: (response: ApiResponse<DashboardStats>) =>
        response.data,
      providesTags: ["Dashboard", "Progress"],
    }),

    /**
     * Get recent courses the student is working on
     */
    getRecentCourses: builder.query<
      RecentCourse[],
      { studentId?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: "/dashboard/recent-courses",
        params: params && typeof params === "object" ? params : undefined,
      }),
      transformResponse: (response: ApiResponse<RecentCourse[]>) =>
        response.data,
      providesTags: ["Dashboard", "Progress"],
    }),

    /**
     * Get recent activity
     */
    getRecentActivity: builder.query<
      RecentActivity[],
      { studentId?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: "/dashboard/recent-activity",
        params: params && typeof params === "object" ? params : undefined,
      }),
      transformResponse: (response: ApiResponse<RecentActivity[]>) =>
        response.data,
      providesTags: ["Dashboard", "Exam"],
    }),

    /**
     * Get certification progress
     */
    getCertificationProgress: builder.query<
      CertificationProgress[],
      { studentId?: number } | void
    >({
      query: (params) => ({
        url: "/dashboard/certification-progress",
        params: params && typeof params === "object" ? params : undefined,
      }),
      transformResponse: (response: ApiResponse<CertificationProgress[]>) =>
        response.data,
      providesTags: ["Dashboard", "CertificationSeries"],
    }),

    /**
     * Update learning streak (called after completing activities)
     */
    updateLearningStreak: builder.mutation<
      { streak: number },
      { studentId?: number } | void
    >({
      query: (params) => ({
        url: "/dashboard/update-streak",
        method: "POST",
        params: params && typeof params === "object" ? params : undefined,
      }),
      transformResponse: (response: ApiResponse<{ streak: number }>) =>
        response.data,
      invalidatesTags: ["Dashboard"],
    }),
  }),
});

export const {
  useGetDashboardStatsQuery,
  useGetRecentCoursesQuery,
  useGetRecentActivityQuery,
  useGetCertificationProgressQuery,
  useUpdateLearningStreakMutation,
} = dashboardApi;
