"use client";

import { useState, useEffect, useCallback } from "react";
import { graphqlFetch } from "@/lib/apollo/client";
import {
  GET_SPECIALTIES,
  GET_SPECIALTY,
  GET_MODULES,
  GET_MODULE,
  GET_CHAPTERS,
  GET_CHAPTER,
  GET_LESSONS,
  GET_LESSON,
} from "@/lib/graphql/content";

// ============================================
// TYPES
// ============================================

export interface Specialty {
  id: number;
  code: string;
  name: string; // Mapped from 'title' for frontend compatibility
  title: string;
  description?: string;
  price: number;
  durationWeeks?: number;
  level?: string;
  targetAudience?: string;
  status: string;
  thumbnailUrl?: string;
  resourceCount?: number;
  createdAt?: string;
}

export interface Module {
  id: number;
  specialtyId?: number;
  title: string;
  description?: string;
  sequence: number;
  estimatedHours: number;
  resourceCount?: number;
}

export interface Chapter {
  id: number;
  moduleId?: number;
  title: string;
  description?: string;
  sequence: number;
  estimatedHours?: number;
  resourceCount: number;
}

export interface Lesson {
  id: number;
  chapterId?: number;
  title: string;
  description?: string;
  sequence: number;
  mediaType: "PDF" | "VIDEO" | "AUDIO" | "TEXT" | "INTERACTIVE";
  resourceUrl?: string;
  durationMinutes: number;
  isMandatory?: boolean;
  content?: {
    extractedText?: string;
    [key: string]: unknown;
  };
}

// Interface matching RTK Query's return type for seamless replacement
interface QueryResult<T> {
  data: T | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

// ============================================
// SPECIALTY HOOKS
// ============================================

/**
 * Fetches all specialties from the GraphQL API
 * Replaces useGetSpecialtiesQuery from RTK Query
 */
export function useGetSpecialtiesQuery(): QueryResult<Specialty[]> {
  const [data, setData] = useState<Specialty[] | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ specialties: Specialty[] }>(
        GET_SPECIALTIES
      );
      // Map 'title' to 'name' for frontend compatibility
      setData(
        result.specialties.map((s) => ({
          ...s,
          id: typeof s.id === "string" ? parseInt(s.id, 10) : s.id,
          name: s.title,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch specialties"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

/**
 * Fetches a single specialty by ID
 * Replaces useGetSpecialtyByIdQuery from RTK Query
 */
export function useGetSpecialtyByIdQuery(id: number | string | undefined): QueryResult<Specialty> {
  const [data, setData] = useState<Specialty | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ specialty: Specialty }>(
        GET_SPECIALTY,
        { id: String(id) }
      );
      if (result.specialty) {
        setData({
          ...result.specialty,
          id: typeof result.specialty.id === "string"
            ? parseInt(result.specialty.id, 10)
            : result.specialty.id,
          name: result.specialty.title,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch specialty"));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

// ============================================
// MODULE HOOKS
// ============================================

/**
 * Fetches modules for a specialty
 * Replaces useGetModulesBySpecialtyQuery from RTK Query
 */
export function useGetModulesBySpecialtyQuery(specialtyId: number | string | undefined): QueryResult<Module[]> {
  const [data, setData] = useState<Module[] | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!specialtyId) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ modules: Module[] }>(
        GET_MODULES,
        { specialtyId: String(specialtyId) }
      );
      setData(
        result.modules.map((m) => ({
          ...m,
          id: typeof m.id === "string" ? parseInt(m.id, 10) : m.id,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch modules"));
    } finally {
      setIsLoading(false);
    }
  }, [specialtyId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

/**
 * Fetches a single module by ID
 * Replaces useGetModuleByIdQuery from RTK Query
 */
export function useGetModuleByIdQuery(id: number | string | undefined): QueryResult<Module> {
  const [data, setData] = useState<Module | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ module: Module }>(
        GET_MODULE,
        { id: String(id) }
      );
      if (result.module) {
        setData({
          ...result.module,
          id: typeof result.module.id === "string"
            ? parseInt(result.module.id, 10)
            : result.module.id,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch module"));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

// ============================================
// CHAPTER HOOKS
// ============================================

/**
 * Fetches chapters for a module
 * Replaces useGetChaptersByModuleQuery from RTK Query
 */
export function useGetChaptersByModuleQuery(moduleId: number | string | undefined): QueryResult<Chapter[]> {
  const [data, setData] = useState<Chapter[] | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!moduleId) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ chapters: Chapter[] }>(
        GET_CHAPTERS,
        { moduleId: String(moduleId) }
      );
      setData(
        result.chapters.map((c) => ({
          ...c,
          id: typeof c.id === "string" ? parseInt(c.id, 10) : c.id,
          resourceCount: c.resourceCount ?? 0,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch chapters"));
    } finally {
      setIsLoading(false);
    }
  }, [moduleId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

/**
 * Fetches a single chapter by ID
 * Replaces useGetChapterByIdQuery from RTK Query
 */
export function useGetChapterByIdQuery(id: number | string | undefined): QueryResult<Chapter> {
  const [data, setData] = useState<Chapter | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ chapter: Chapter }>(
        GET_CHAPTER,
        { id: String(id) }
      );
      if (result.chapter) {
        setData({
          ...result.chapter,
          id: typeof result.chapter.id === "string"
            ? parseInt(result.chapter.id, 10)
            : result.chapter.id,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch chapter"));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

// ============================================
// LESSON HOOKS
// ============================================

// Options interface for RTK Query compatibility
interface QueryOptions {
  skip?: boolean;
}

/**
 * Fetches lessons for a chapter
 * Replaces useGetLessonsByChapterQuery from RTK Query
 */
export function useGetLessonsByChapterQuery(
  chapterId: number | string | undefined,
  options?: QueryOptions
): QueryResult<Lesson[]> {
  const skip = options?.skip ?? false;
  const [data, setData] = useState<Lesson[] | undefined>();
  const [isLoading, setIsLoading] = useState(!skip);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!chapterId || skip) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ lessons: Lesson[] }>(
        GET_LESSONS,
        { chapterId: String(chapterId) }
      );
      setData(
        result.lessons.map((l) => ({
          ...l,
          id: typeof l.id === "string" ? parseInt(l.id, 10) : l.id,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch lessons"));
    } finally {
      setIsLoading(false);
    }
  }, [chapterId, skip]);

  useEffect(() => {
    if (!skip) {
      fetchData();
    }
  }, [fetchData, skip]);

  return { data, isLoading, error, refetch: fetchData };
}

/**
 * Fetches a single lesson by ID
 * Replaces useGetLessonByIdQuery from RTK Query
 */
export function useGetLessonByIdQuery(id: number | string | undefined): QueryResult<Lesson> {
  const [data, setData] = useState<Lesson | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const result = await graphqlFetch<{ lesson: Lesson }>(
        GET_LESSON,
        { id: String(id) }
      );
      if (result.lesson) {
        setData({
          ...result.lesson,
          id: typeof result.lesson.id === "string"
            ? parseInt(result.lesson.id, 10)
            : result.lesson.id,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch lesson"));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}

// ============================================
// PREFETCH (RTK Query compatibility layer)
// ============================================

/**
 * Placeholder for RTK Query's usePrefetch hook
 * Returns a no-op function since we're not using RTK Query caching
 * In the future, this could be implemented with a query cache
 */
export function usePrefetch(_endpoint: string): (id: number | string) => void {
  return useCallback(() => {
    // No-op: prefetching not implemented for GraphQL hooks
    // Could be implemented with a query cache in the future
  }, []);
}
