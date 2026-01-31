import { baseApi } from "./baseApi";
import {
  isMockModeEnabled,
  getAllSpecialties,
  getModulesBySpecialty as getMockModulesBySpecialty,
} from "@/mocks/data";

// Simulate API delay for mock data
function simulateDelay(ms: number = 150): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface Specialty {
  id: number;
  code: string;
  name: string; // Backend uses 'title' - will map this
  title: string;
  description?: string;
  price: number;
  durationWeeks: number;
  level: string;
  targetAudience: string;
  status: string;
  thumbnailUrl?: string;
  resourceCount?: number;
  createdAt: string;
}

export interface Module {
  id: number;
  specialtyId: number;
  title: string;
  description?: string;
  sequence: number;
  estimatedHours: number;
  resourceCount: number;
}

export interface Chapter {
  id: number;
  moduleId: number;
  title: string;
  description?: string;
  sequence: number;
  estimatedHours: number;
  resourceCount: number;
}

export interface Lesson {
  id: number;
  chapterId: number;
  title: string;
  description?: string;
  sequence: number;
  mediaType: "PDF" | "VIDEO" | "AUDIO" | "TEXT" | "INTERACTIVE";
  resourceUrl: string;
  durationMinutes: number;
  isMandatory: boolean;
  content?: {
    extractedText?: string;
    [key: string]: unknown;
  };
}

// Transform backend response to frontend format
const transformSpecialty = (specialty: Specialty): Specialty => ({
  ...specialty,
  name: specialty.title, // Map title to name for compatibility
});

export const contentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Specialties (public endpoints)
    getSpecialties: builder.query<Specialty[], void>({
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockModeEnabled()) {
          await simulateDelay();
          const mockSpecialties = getAllSpecialties();
          console.log("[ContentAPI] Using mock specialties:", mockSpecialties.length);
          // Transform mock data to match Specialty interface
          const transformed = mockSpecialties.map((s) => ({
            id: s.id,
            code: s.code,
            name: s.title,
            title: s.title,
            description: s.description,
            price: 0,
            durationWeeks: 0,
            level: "INTERMEDIATE",
            targetAudience: "Medical students",
            status: "ACTIVE",
            resourceCount: s.resourceCount,
            createdAt: new Date().toISOString(),
          })) as Specialty[];
          return { data: transformed };
        }
        // Otherwise fetch from API
        const result = await baseQuery("/content/specialties");
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: { data: Specialty[]; meta?: unknown } | Specialty[];
        };
        const items = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        return { data: items.map(transformSpecialty) };
      },
      providesTags: ["Specialty"],
      // Aggressive caching for static data
      keepUnusedDataFor: 600, // 10 minutes
    }),

    getSpecialtyById: builder.query<Specialty, number>({
      query: (id) => `/content/specialties/${id}`,
      transformResponse: (response: { success: boolean; data: Specialty }) =>
        transformSpecialty(response.data),
      providesTags: (result, error, id) => [{ type: "Specialty", id }],
    }),

    getSpecialtyByCode: builder.query<Specialty, string>({
      query: (code) => `/content/specialties/code/${code}`,
      transformResponse: (response: { success: boolean; data: Specialty }) =>
        transformSpecialty(response.data),
      providesTags: (result) =>
        result ? [{ type: "Specialty", id: result.id }] : ["Specialty"],
    }),

    // Modules (requires auth + subscription)
    getModulesBySpecialty: builder.query<Module[], number>({
      queryFn: async (specialtyId, _api, _extraOptions, baseQuery) => {
        // Use mock data if enabled
        if (isMockModeEnabled()) {
          await simulateDelay();
          const mockModules = getMockModulesBySpecialty(specialtyId);
          console.log("[ContentAPI] Using mock modules for specialty", specialtyId, ":", mockModules.length);
          // Transform mock data to match Module interface
          const transformed = mockModules.map((m) => ({
            id: m.id,
            specialtyId: m.specialtyId,
            title: m.title,
            description: "",
            sequence: 1,
            estimatedHours: 10,
            resourceCount: m.resourceCount,
          })) as Module[];
          return { data: transformed };
        }
        // Otherwise fetch from API
        const result = await baseQuery(`/content/modules/specialty/${specialtyId}`);
        if (result.error) return { error: result.error };
        const response = result.data as {
          success: boolean;
          data: { data: Module[]; meta?: unknown } | Module[];
        };
        const items = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        return { data: items };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Module" as const, id })),
              "Module",
            ]
          : ["Module"],
      // Cache modules data for 5 minutes
      keepUnusedDataFor: 300,
    }),

    getModuleById: builder.query<Module, number>({
      query: (id) => `/content/modules/${id}`,
      transformResponse: (response: { success: boolean; data: Module }) =>
        response.data,
      providesTags: (result, error, id) => [{ type: "Module", id }],
    }),

    // Chapters (requires auth + subscription)
    getChaptersByModule: builder.query<Chapter[], number>({
      query: (moduleId) => `/content/chapters/module/${moduleId}`,
      transformResponse: (response: {
        success: boolean;
        data: { data: Chapter[]; meta?: unknown } | Chapter[];
      }) => {
        // Handle both paginated response and direct array
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Chapter" as const, id })),
              "Chapter",
            ]
          : ["Chapter"],
    }),

    getChapterById: builder.query<Chapter, number>({
      query: (id) => `/content/chapters/${id}`,
      transformResponse: (response: { success: boolean; data: Chapter }) =>
        response.data,
      providesTags: (result, error, id) => [{ type: "Chapter", id }],
    }),

    // Lessons (requires auth + subscription)
    getLessonsByChapter: builder.query<Lesson[], number>({
      query: (chapterId) => `/content/lessons/chapter/${chapterId}`,
      transformResponse: (response: {
        success: boolean;
        data: { data: Lesson[]; meta?: unknown } | Lesson[];
      }) => {
        // Handle both paginated response and direct array
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Lesson" as const, id })),
              "Lesson",
            ]
          : ["Lesson"],
    }),

    getLessonById: builder.query<Lesson, number>({
      query: (id) => `/content/lessons/${id}`,
      transformResponse: (response: { success: boolean; data: Lesson }) =>
        response.data,
      providesTags: (result, error, id) => [{ type: "Lesson", id }],
    }),
  }),
});

export const {
  useGetSpecialtiesQuery,
  useGetSpecialtyByIdQuery,
  useGetSpecialtyByCodeQuery,
  useGetModulesBySpecialtyQuery,
  useGetModuleByIdQuery,
  useGetChaptersByModuleQuery,
  useGetChapterByIdQuery,
  useGetLessonsByChapterQuery,
  useGetLessonByIdQuery,
  usePrefetch,
} = contentApi;
