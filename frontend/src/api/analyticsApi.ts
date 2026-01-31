import { baseApi } from "./baseApi";
import type {
  AnalyticsCategory,
  StudentAnalytics,
  AnalyticsOverview,
  TopicAnalytics,
  WeeklyActivity,
  PerformanceTimeline,
  Achievement,
  GetAnalyticsParams,
} from "@/types/analytics";

// API Response types
interface AnalyticsResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

interface CategoryInfo {
  value: AnalyticsCategory;
  label: string;
  labelFr: string;
  icon: string;
}

interface QuickStats {
  totalExams: number;
  averageScore: number;
  streak: number;
  totalStudyMinutes: number;
  byCategory: Record<
    AnalyticsCategory,
    {
      examsCompleted: number;
      avgScore: number;
    }
  >;
}

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get available analytics categories
    getAnalyticsCategories: builder.query<CategoryInfo[], void>({
      query: () => "/analytics/categories",
      transformResponse: (
        response: AnalyticsResponse<{ categories: CategoryInfo[] }>
      ) => response.data?.categories || [],
    }),

    // Get quick stats for dashboard overview
    getQuickStats: builder.query<QuickStats, number>({
      query: (studentId) => `/analytics/student/${studentId}/quick-stats`,
      transformResponse: (response: AnalyticsResponse<QuickStats>) =>
        response.data,
      providesTags: ["Progress"],
    }),

    // Get comprehensive analytics by category
    getStudentAnalytics: builder.query<StudentAnalytics, GetAnalyticsParams>({
      query: ({ studentId, category, specialtyId, dateFrom, dateTo }) => {
        const params = new URLSearchParams();
        if (specialtyId) params.append("specialtyId", String(specialtyId));
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);

        const queryString = params.toString();
        return `/analytics/student/${studentId}/category/${category}${queryString ? `?${queryString}` : ""}`;
      },
      transformResponse: (response: AnalyticsResponse<StudentAnalytics>) =>
        response.data,
      providesTags: (result, error, arg) => [
        { type: "Progress", id: `analytics-${arg.category}` },
        "Progress",
      ],
    }),

    // Get just the overview stats for a category
    getAnalyticsOverview: builder.query<AnalyticsOverview, GetAnalyticsParams>({
      query: ({ studentId, category, specialtyId, dateFrom, dateTo }) => {
        const params = new URLSearchParams();
        if (specialtyId) params.append("specialtyId", String(specialtyId));
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);

        const queryString = params.toString();
        return `/analytics/student/${studentId}/category/${category}${queryString ? `?${queryString}` : ""}`;
      },
      transformResponse: (response: AnalyticsResponse<StudentAnalytics>) =>
        response.data?.overview,
      providesTags: ["Progress"],
    }),

    // Get topic analytics for a category
    getTopicAnalytics: builder.query<TopicAnalytics[], GetAnalyticsParams>({
      query: ({ studentId, category, specialtyId, dateFrom, dateTo }) => {
        const params = new URLSearchParams();
        if (specialtyId) params.append("specialtyId", String(specialtyId));
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);

        const queryString = params.toString();
        return `/analytics/student/${studentId}/category/${category}${queryString ? `?${queryString}` : ""}`;
      },
      transformResponse: (response: AnalyticsResponse<StudentAnalytics>) =>
        response.data?.topics || [],
      providesTags: ["Progress"],
    }),

    // Get weekly activity for a category
    getWeeklyActivity: builder.query<WeeklyActivity[], GetAnalyticsParams>({
      query: ({ studentId, category, specialtyId, dateFrom, dateTo }) => {
        const params = new URLSearchParams();
        if (specialtyId) params.append("specialtyId", String(specialtyId));
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);

        const queryString = params.toString();
        return `/analytics/student/${studentId}/category/${category}${queryString ? `?${queryString}` : ""}`;
      },
      transformResponse: (response: AnalyticsResponse<StudentAnalytics>) =>
        response.data?.weeklyActivity || [],
      providesTags: ["Progress"],
    }),

    // Get performance timeline
    getPerformanceTimeline: builder.query<
      PerformanceTimeline[],
      GetAnalyticsParams
    >({
      query: ({ studentId, category, specialtyId, dateFrom, dateTo }) => {
        const params = new URLSearchParams();
        if (specialtyId) params.append("specialtyId", String(specialtyId));
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);

        const queryString = params.toString();
        return `/analytics/student/${studentId}/category/${category}${queryString ? `?${queryString}` : ""}`;
      },
      transformResponse: (response: AnalyticsResponse<StudentAnalytics>) =>
        response.data?.performanceTimeline || [],
      providesTags: ["Progress"],
    }),

    // Get achievements
    getAchievements: builder.query<Achievement[], GetAnalyticsParams>({
      query: ({ studentId, category, specialtyId, dateFrom, dateTo }) => {
        const params = new URLSearchParams();
        if (specialtyId) params.append("specialtyId", String(specialtyId));
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);

        const queryString = params.toString();
        return `/analytics/student/${studentId}/category/${category}${queryString ? `?${queryString}` : ""}`;
      },
      transformResponse: (response: AnalyticsResponse<StudentAnalytics>) =>
        response.data?.achievements || [],
      providesTags: ["Progress"],
    }),
  }),
});

export const {
  useGetAnalyticsCategoriesQuery,
  useGetQuickStatsQuery,
  useGetStudentAnalyticsQuery,
  useGetAnalyticsOverviewQuery,
  useGetTopicAnalyticsQuery,
  useGetWeeklyActivityQuery,
  useGetPerformanceTimelineQuery,
  useGetAchievementsQuery,
} = analyticsApi;
