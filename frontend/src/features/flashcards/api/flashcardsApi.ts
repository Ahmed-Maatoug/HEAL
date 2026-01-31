import { baseApi } from "@/api/baseApi";
import type { Deck, FlashCard, FlashcardSettings } from "../types";

interface DeckQueryParams {
  page?: number;
  limit?: number;
  userId?: number;
}

interface DueCardsParams {
  userId: number;
  deckId?: number;
}

interface CreateDeckBody {
  ownerStudentId: number;
  title: string;
  description?: string;
  specialtyId?: number;
  moduleId?: number;
  targetClassLevels?: string[];
  difficulty?: string;
  isPublic?: boolean;
}

interface CreateCardBody {
  deckId: number;
  frontContent: string;
  backContent: string;
  hint?: string;
  sequence?: number;
}

interface UpdateCardBody {
  id: number;
  frontContent?: string;
  backContent?: string;
  hint?: string;
  [key: string]: string | number | undefined;
}

interface UpdateDeckBody {
  id: number;
  title?: string;
  description?: string;
  difficulty?: string;
  specialtyId?: number;
  moduleId?: number;
  isPublic?: boolean;
  [key: string]: string | number | boolean | undefined;
}

interface CopyDeckBody {
  newOwnerId: number;
  newTitle?: string;
}

export const flashcardsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDecks: builder.query<Deck[], DeckQueryParams>({
      query: (params: DeckQueryParams) => ({
        url: "/study-tools/decks",
        params,
      }),
      transformResponse: (response: {
        data: { data: Deck[]; meta?: unknown } | Deck[];
      }) => {
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Flashcard"],
    }),
    getDeckById: builder.query<Deck, { id: number; userId?: number }>({
      query: ({ id, userId }: { id: number; userId?: number }) => ({
        url: `/study-tools/decks/${id}`,
        params: { userId },
      }),
      transformResponse: (response: { data: Deck }) => response.data,
      providesTags: ["Flashcard"],
    }),
    getDueCards: builder.query<FlashCard[], DueCardsParams>({
      query: (params: DueCardsParams) => ({
        url: "/study-tools/study/due",
        params,
      }),
      transformResponse: (response: {
        data: { data: FlashCard[]; meta?: unknown } | FlashCard[];
      }) => {
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Flashcard"],
    }),
    submitReview: builder.mutation({
      query: ({
        userId,
        cardId,
        quality,
      }: {
        userId: number;
        cardId: number;
        quality: number;
      }) => ({
        url: "/study-tools/study/review",
        method: "POST",
        body: { userId, cardId, quality },
      }),
      invalidatesTags: ["Flashcard"],
    }),
    createDeck: builder.mutation({
      query: (body: CreateDeckBody) => ({
        url: "/study-tools/decks",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Flashcard"],
    }),
    getCardsByDeck: builder.query<FlashCard[], number>({
      query: (deckId: number) => `/study-tools/cards/deck/${deckId}`,
      transformResponse: (response: {
        data: { data: FlashCard[]; meta?: unknown } | FlashCard[];
      }) => {
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Flashcard"],
    }),
    createCard: builder.mutation({
      query: (body: CreateCardBody) => ({
        url: "/study-tools/cards",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Flashcard"],
    }),
    updateCard: builder.mutation({
      query: ({ id, ...body }: UpdateCardBody) => ({
        url: `/study-tools/cards/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Flashcard"],
    }),
    deleteCard: builder.mutation({
      query: (id: number) => ({
        url: `/study-tools/cards/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Flashcard"],
    }),
    updateDeck: builder.mutation({
      query: ({ id, ...body }: UpdateDeckBody) => ({
        url: `/study-tools/decks/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Flashcard"],
    }),
    deleteDeck: builder.mutation({
      query: (id: number) => ({
        url: `/study-tools/decks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Flashcard"],
    }),
    // Flashcard Settings endpoints
    getFlashcardSettings: builder.query<FlashcardSettings, number>({
      query: (userId: number) => `/study-tools/settings/${userId}`,
      transformResponse: (response: { data: FlashcardSettings }) =>
        response.data,
      providesTags: ["FlashcardSettings"],
    }),
    updateFlashcardSettings: builder.mutation({
      query: ({
        userId,
        ...settings
      }: {
        userId: number;
        againIntervalMinutes?: number;
        hardIntervalMinutes?: number;
        gotItIntervalMinutes?: number;
        enableAdaptiveIntervals?: boolean;
        masteryThreshold?: number;
        unmasteredThreshold?: number;
      }) => ({
        url: `/study-tools/settings/${userId}`,
        method: "PUT",
        body: settings,
      }),
      invalidatesTags: ["FlashcardSettings"],
    }),
    resetFlashcardSettings: builder.mutation({
      query: (userId: number) => ({
        url: `/study-tools/settings/${userId}/reset`,
        method: "POST",
      }),
      invalidatesTags: ["FlashcardSettings"],
    }),
    // Ready Decks endpoints
    getReadyDecks: builder.query<Deck[], void>({
      query: () => "/study-tools/decks/ready",
      transformResponse: (response: {
        data: { data: Deck[]; meta?: unknown } | Deck[];
      }) => {
        return Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
      },
      providesTags: ["Flashcard"],
    }),
    copyDeck: builder.mutation({
      query: ({ deckId, ...body }: { deckId: number } & CopyDeckBody) => ({
        url: `/study-tools/decks/${deckId}/copy`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Flashcard"],
    }),
    // Complete study session (deck-level scheduling)
    completeStudySession: builder.mutation({
      query: ({
        deckId,
        userId,
        minQuality,
      }: {
        deckId: number;
        userId: number;
        minQuality: number;
      }) => ({
        url: `/study-tools/decks/${deckId}/complete-session`,
        method: "POST",
        body: { userId, minQuality },
      }),
      invalidatesTags: ["Flashcard"],
    }),
    // Import/Export endpoints
    importFromJson: builder.mutation({
      query: ({ deckId, jsonData }: { deckId: number; jsonData: string }) => ({
        url: `/study-tools/cards/deck/${deckId}/import/json`,
        method: "POST",
        body: { jsonData },
      }),
      invalidatesTags: ["Flashcard"],
    }),
    importFromCsv: builder.mutation({
      query: ({ deckId, csvData }: { deckId: number; csvData: string }) => ({
        url: `/study-tools/cards/deck/${deckId}/import/csv`,
        method: "POST",
        body: { csvData },
      }),
      invalidatesTags: ["Flashcard"],
    }),
    exportToJson: builder.query<{ data?: { jsonData?: string } }, number>({
      query: (deckId: number) =>
        `/study-tools/cards/deck/${deckId}/export/json`,
      transformResponse: (response: { data: { jsonData?: string } }) =>
        response,
    }),
    exportToCsv: builder.query<{ data?: { csvData?: string } }, number>({
      query: (deckId: number) => `/study-tools/cards/deck/${deckId}/export/csv`,
      transformResponse: (response: { data: { csvData?: string } }) => response,
    }),
  }),
});

export const {
  useGetDecksQuery,
  useGetDeckByIdQuery,
  useGetDueCardsQuery,
  useSubmitReviewMutation,
  useCreateDeckMutation,
  useUpdateDeckMutation,
  useGetCardsByDeckQuery,
  useCreateCardMutation,
  useUpdateCardMutation,
  useDeleteCardMutation,
  useDeleteDeckMutation,
  // Settings hooks
  useGetFlashcardSettingsQuery,
  useUpdateFlashcardSettingsMutation,
  useResetFlashcardSettingsMutation,
  // Ready Decks hooks
  useGetReadyDecksQuery,
  useCopyDeckMutation,
  // Session completion hook
  useCompleteStudySessionMutation,
  // Import/Export hooks
  useImportFromJsonMutation,
  useImportFromCsvMutation,
  useLazyExportToJsonQuery,
  useLazyExportToCsvQuery,
} = flashcardsApi;
