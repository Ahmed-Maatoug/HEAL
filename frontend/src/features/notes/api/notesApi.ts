import { baseApi } from "@/api/baseApi";

export interface Note {
  id: number;
  ownerStudentId: number;
  title: string;
  content: string;
  color: string;
  tags: string[];
  isPinned: boolean;
  isFavorite: boolean;
  specialtyId: number | null;
  moduleId: number | null;
  chapterId: number | null;
  lessonId: number | null;
  sourceReference: string | null;
  createdAt: string;
  updatedAt: string;
  specialtyTitle?: string;
  moduleTitle?: string;
}

export interface NotesQueryParams {
  userId: number;
  search?: string;
  specialtyId?: number;
  isPinned?: boolean;
  isFavorite?: boolean;
  color?: string;
  tags?: string[];
  sortBy?: "created" | "updated" | "title";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface CreateNoteBody {
  ownerStudentId: number;
  title: string;
  content: string;
  color?: string;
  tags?: string[];
  isPinned?: boolean;
  isFavorite?: boolean;
  specialtyId?: number;
  moduleId?: number;
  chapterId?: number;
  lessonId?: number;
  sourceReference?: string;
}

export interface UpdateNoteBody {
  title?: string;
  content?: string;
  color?: string;
  tags?: string[];
  isPinned?: boolean;
  isFavorite?: boolean;
  specialtyId?: number | null;
  moduleId?: number | null;
  chapterId?: number | null;
  lessonId?: number | null;
  sourceReference?: string;
}

export interface NotesStats {
  totalNotes: number;
  pinnedCount: number;
  favoriteCount: number;
  bySpecialty: Record<string, number>;
  byColor: Record<string, number>;
  tagCounts: Record<string, number>;
}

export const notesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all notes for a user
    getNotes: builder.query<Note[], NotesQueryParams>({
      query: (params: NotesQueryParams) => {
        const queryParams = new URLSearchParams();
        queryParams.append("userId", String(params.userId));
        if (params.search) queryParams.append("search", params.search);
        if (params.specialtyId)
          queryParams.append("specialtyId", String(params.specialtyId));
        if (params.isPinned !== undefined)
          queryParams.append("isPinned", String(params.isPinned));
        if (params.isFavorite !== undefined)
          queryParams.append("isFavorite", String(params.isFavorite));
        if (params.color) queryParams.append("color", params.color);
        if (params.tags?.length)
          queryParams.append("tags", params.tags.join(","));
        if (params.sortBy) queryParams.append("sortBy", params.sortBy);
        if (params.sortOrder) queryParams.append("sortOrder", params.sortOrder);
        if (params.limit) queryParams.append("limit", String(params.limit));
        if (params.offset) queryParams.append("offset", String(params.offset));

        return `/notes?${queryParams.toString()}`;
      },
      transformResponse: (response: {
        data: { data: Note[]; meta?: unknown } | Note[];
      }) => {
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Note"],
    }),

    // Get a single note by ID
    getNoteById: builder.query<Note, number>({
      query: (id: number) => `/notes/${id}`,
      transformResponse: (response: { data: Note }) => response.data,
      providesTags: ["Note"],
    }),

    // Get all unique tags for a user
    getNoteTags: builder.query<string[], number>({
      query: (userId: number) => `/notes/tags?userId=${userId}`,
      transformResponse: (response: {
        data: { data: string[]; meta?: unknown } | string[];
      }) => {
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Note"],
    }),

    // Get note statistics
    getNoteStats: builder.query<NotesStats, number>({
      query: (userId: number) => `/notes/stats?userId=${userId}`,
      transformResponse: (response: { data: NotesStats }) => response.data,
      providesTags: ["Note"],
    }),

    // Create a new note
    createNote: builder.mutation({
      query: (body: CreateNoteBody) => ({
        url: "/notes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Note"],
    }),

    // Update a note
    updateNote: builder.mutation({
      query: ({ id, ...body }: { id: number } & UpdateNoteBody) => ({
        url: `/notes/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Note"],
    }),

    // Delete a note
    deleteNote: builder.mutation({
      query: (id: number) => ({
        url: `/notes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Note"],
    }),

    // Toggle pin status
    toggleNotePin: builder.mutation({
      query: (id: number) => ({
        url: `/notes/${id}/pin`,
        method: "POST",
      }),
      invalidatesTags: ["Note"],
    }),

    // Toggle favorite status
    toggleNoteFavorite: builder.mutation({
      query: (id: number) => ({
        url: `/notes/${id}/favorite`,
        method: "POST",
      }),
      invalidatesTags: ["Note"],
    }),

    // Duplicate a note
    duplicateNote: builder.mutation({
      query: (id: number) => ({
        url: `/notes/${id}/duplicate`,
        method: "POST",
      }),
      invalidatesTags: ["Note"],
    }),
  }),
});

export const {
  useGetNotesQuery,
  useGetNoteByIdQuery,
  useGetNoteTagsQuery,
  useGetNoteStatsQuery,
  useCreateNoteMutation,
  useUpdateNoteMutation,
  useDeleteNoteMutation,
  useToggleNotePinMutation,
  useToggleNoteFavoriteMutation,
  useDuplicateNoteMutation,
} = notesApi;
