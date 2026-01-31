import { baseApi } from "./baseApi";
import {
  isMockModeEnabled,
  getCertificationDaysWithSpecialties as getMockDaysWithSpecialties,
  getCertificationSpecialtyWithSeries as getMockSpecialtyWithSeries,
  getCertificationSeriesWithQuestions as getMockSeriesWithQuestions,
} from "@/mocks/data";

// Simulate API delay for mock data
function simulateDelay(ms: number = 150): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Types matching the backend schema
export interface CertificationDay {
  id: number;
  name: string;
  nameFr: string;
  description?: string;
  sequence: number;
  createdAt: string;
  updatedAt: string;
}

export interface CertificationSpecialty {
  id: number;
  dayId: number;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  sequence: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CertificationSeries {
  id: number;
  certificationSpecialtyId: number;
  examId: number;
  name: string;
  slug: string;
  description?: string;
  estimatedTimeMinutes: number;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  questionCount: number;
  sequence: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CertificationDayWithSpecialties extends CertificationDay {
  specialties: CertificationSpecialty[];
}

export interface CertificationSpecialtyWithSeries extends CertificationSpecialty {
  series: CertificationSeries[];
}

export interface Answer {
  id: number;
  questionId: number;
  answerText: string;
  isCorrect: boolean;
  sequence: number;
  explanation?: string;
}

export interface Question {
  id: number;
  examId: number;
  questionText: string;
  questionType: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  sequence: number;
  lessonId?: number;
  metadata?: Record<string, string>;
  answers: Answer[];
}

export interface Exam {
  id: number;
  title: string;
  description?: string;
  examType: string;
  timeLimitMinutes?: number;
  maxScore: number;
  passingScore: number;
  status: string;
}

export interface CertificationSeriesWithQuestions extends CertificationSeries {
  exam: Exam;
  questions: Question[];
}

export const certificationSeriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Days
    getCertificationDays: builder.query<CertificationDay[], void>({
      query: () => "/certification-series/days",
      transformResponse: (response: {
        success: boolean;
        data: CertificationDay[];
      }) => response.data,
      providesTags: ["CertificationSeries"],
      // Cache for 10 minutes - certification days rarely change
      keepUnusedDataFor: 600,
    }),

    getCertificationDaysWithSpecialties: builder.query<
      CertificationDayWithSpecialties[],
      void
    >({
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockModeEnabled()) {
          await simulateDelay();
          console.log("[CertificationAPI] Using mock data for days with specialties");
          return { data: getMockDaysWithSpecialties() as CertificationDayWithSpecialties[] };
        }
        // Otherwise fetch from API
        const result = await baseQuery("/certification-series/days/with-specialties");
        if (result.error) return { error: result.error };
        const response = result.data as { success: boolean; data: CertificationDayWithSpecialties[] };
        return { data: response.data };
      },
      providesTags: ["CertificationSeries"],
      // Cache for 10 minutes - this is a frequently accessed, rarely changing query
      keepUnusedDataFor: 600,
    }),

    getCertificationDayById: builder.query<CertificationDay, number>({
      query: (id) => `/certification-series/days/${id}`,
      transformResponse: (response: {
        success: boolean;
        data: CertificationDay;
      }) => response.data,
      providesTags: (result, error, id) => [
        { type: "CertificationSeries", id: `day-${id}` },
      ],
      // Cache for 10 minutes
      keepUnusedDataFor: 600,
    }),

    // Specialties
    getCertificationSpecialties: builder.query<CertificationSpecialty[], void>({
      query: () => "/certification-series/specialties",
      transformResponse: (response: {
        success: boolean;
        data: CertificationSpecialty[];
      }) => response.data,
      providesTags: ["CertificationSeries"],
      // Cache for 10 minutes - specialties rarely change
      keepUnusedDataFor: 600,
    }),

    getCertificationSpecialtiesByDay: builder.query<
      CertificationSpecialty[],
      number
    >({
      query: (dayId) => `/certification-series/specialties/day/${dayId}`,
      transformResponse: (response: {
        success: boolean;
        data: CertificationSpecialty[];
      }) => response.data,
      providesTags: (result, error, dayId) => [
        { type: "CertificationSeries", id: `day-${dayId}-specialties` },
      ],
      // Cache for 10 minutes
      keepUnusedDataFor: 600,
    }),

    getCertificationSpecialtyBySlug: builder.query<
      CertificationSpecialty,
      string
    >({
      query: (slug) => `/certification-series/specialties/slug/${slug}`,
      transformResponse: (response: {
        success: boolean;
        data: CertificationSpecialty;
      }) => response.data,
      providesTags: (result, error, slug) => [
        { type: "CertificationSeries", id: `specialty-${slug}` },
      ],
      // Cache for 10 minutes
      keepUnusedDataFor: 600,
    }),

    getCertificationSpecialtyById: builder.query<
      CertificationSpecialty,
      number
    >({
      query: (id) => `/certification-series/specialties/${id}`,
      transformResponse: (response: {
        success: boolean;
        data: CertificationSpecialty;
      }) => response.data,
      providesTags: (result, error, id) => [
        { type: "CertificationSeries", id: `specialty-${id}` },
      ],
      // Cache for 10 minutes
      keepUnusedDataFor: 600,
    }),

    getCertificationSpecialtyWithSeries: builder.query<
      CertificationSpecialtyWithSeries,
      string
    >({
      queryFn: async (slug, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockModeEnabled()) {
          await simulateDelay();
          const mockData = getMockSpecialtyWithSeries(slug);
          if (!mockData) {
            return { error: { status: 404, data: "Specialty not found" } };
          }
          console.log("[CertificationAPI] Using mock data for specialty:", slug);
          return { data: mockData as CertificationSpecialtyWithSeries };
        }
        // Otherwise fetch from API
        const result = await baseQuery(`/certification-series/specialties/slug/${slug}/with-series`);
        if (result.error) return { error: result.error };
        const response = result.data as { success: boolean; data: CertificationSpecialtyWithSeries };
        return { data: response.data };
      },
      providesTags: (result, error, slug) => [
        { type: "CertificationSeries", id: `specialty-${slug}-series` },
      ],
      // Cache for 5 minutes - might update more frequently
      keepUnusedDataFor: 300,
    }),

    // Series
    getCertificationSeries: builder.query<CertificationSeries[], void>({
      query: () => "/certification-series/series",
      transformResponse: (response: {
        success: boolean;
        data: CertificationSeries[];
      }) => response.data,
      providesTags: ["CertificationSeries"],
      // Cache for 5 minutes - series might be added/updated
      keepUnusedDataFor: 300,
    }),

    getCertificationSeriesBySpecialty: builder.query<
      CertificationSeries[],
      number
    >({
      query: (specialtyId) =>
        `/certification-series/series/specialty/${specialtyId}`,
      transformResponse: (response: {
        success: boolean;
        data: CertificationSeries[];
      }) => response.data,
      providesTags: (result, error, specialtyId) => [
        { type: "CertificationSeries", id: `specialty-${specialtyId}-series` },
      ],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),

    getCertificationSeriesById: builder.query<CertificationSeries, number>({
      query: (id) => `/certification-series/series/${id}`,
      transformResponse: (response: {
        success: boolean;
        data: CertificationSeries;
      }) => response.data,
      providesTags: (result, error, id) => [
        { type: "CertificationSeries", id: `series-${id}` },
      ],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),

    getCertificationSeriesWithQuestions: builder.query<
      CertificationSeriesWithQuestions,
      number
    >({
      queryFn: async (id, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockModeEnabled()) {
          await simulateDelay();
          const mockData = getMockSeriesWithQuestions(id);
          if (!mockData) {
            return { error: { status: 404, data: "Series not found" } };
          }
          console.log("[CertificationAPI] Using mock data for series:", id);
          return { data: mockData as CertificationSeriesWithQuestions };
        }
        // Otherwise fetch from API
        const result = await baseQuery(`/certification-series/series/${id}/with-questions`);
        if (result.error) return { error: result.error };
        const response = result.data as { success: boolean; data: CertificationSeriesWithQuestions };
        return { data: response.data };
      },
      providesTags: (result, error, id) => [
        { type: "CertificationSeries", id: `series-${id}-questions` },
      ],
      // Cache for 3 minutes - questions rarely change but this is exam content
      keepUnusedDataFor: 180,
    }),
  }),
});

export const {
  useGetCertificationDaysQuery,
  useGetCertificationDaysWithSpecialtiesQuery,
  useGetCertificationDayByIdQuery,
  useGetCertificationSpecialtiesQuery,
  useGetCertificationSpecialtiesByDayQuery,
  useGetCertificationSpecialtyBySlugQuery,
  useGetCertificationSpecialtyByIdQuery,
  useGetCertificationSpecialtyWithSeriesQuery,
  useGetCertificationSeriesQuery,
  useGetCertificationSeriesBySpecialtyQuery,
  useGetCertificationSeriesByIdQuery,
  useGetCertificationSeriesWithQuestionsQuery,
} = certificationSeriesApi;
