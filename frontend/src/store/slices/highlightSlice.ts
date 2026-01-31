import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { highlightApi, type CreateHighlightInput, type UpdateHighlightInput } from "@/api/highlightApi";

export type HighlightColor = "yellow" | "green" | "cyan" | "pink" | "orange";

export interface Highlight {
  id: string;
  userId?: string;
  certificationSlug?: string;
  objectiveSlug?: string;
  courseId?: string;
  text: string;
  color: HighlightColor;
  sectionId: string;
  startOffset: number;
  endOffset: number;
  note?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Annotation {
  id: string;
  highlightId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlashCard {
  id: string;
  highlightId: string;
  front: string;
  back: string;
  createdAt: string;
}

export interface NotebookEntry {
  id: string;
  highlightId: string;
  content: string;
  createdAt: string;
}

interface HighlightState {
  highlights: Highlight[];
  annotations: Annotation[];
  flashcards: FlashCard[];
  notebookEntries: NotebookEntry[];
  hideHighlights: boolean;
  defaultColor: HighlightColor;
  multicolorEnabled: boolean;
  currentCourse: {
    certificationSlug: string | null;
    objectiveSlug: string | null;
    courseId: string | null;
  };
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
}

const HIGHLIGHT_STORAGE_KEY = "course-viewer-highlights";

const loadHighlightsFromStorage = (): Partial<HighlightState> => {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(HIGHLIGHT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const saveHighlightsToStorage = (state: HighlightState) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      HIGHLIGHT_STORAGE_KEY,
      JSON.stringify({
        highlights: state.highlights,
        annotations: state.annotations,
        flashcards: state.flashcards,
        notebookEntries: state.notebookEntries,
        hideHighlights: state.hideHighlights,
        defaultColor: state.defaultColor,
        multicolorEnabled: state.multicolorEnabled,
      })
    );
  } catch {
    // Silently fail
  }
};

const initialState: HighlightState = {
  highlights: [],
  annotations: [],
  flashcards: [],
  notebookEntries: [],
  hideHighlights: false,
  defaultColor: "yellow",
  multicolorEnabled: true,
  currentCourse: {
    certificationSlug: null,
    objectiveSlug: null,
    courseId: null,
  },
  isLoading: false,
  isSyncing: false,
  error: null,
};

// Async Thunks for Backend Synchronization
export const fetchHighlightsByCourse = createAsyncThunk(
  "highlights/fetchByCourse",
  async (params: { certificationSlug: string; objectiveSlug: string }, { rejectWithValue }) => {
    try {
      const highlights = await highlightApi.getHighlightsByCourse(
        params.certificationSlug,
        params.objectiveSlug
      );
      return highlights;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch highlights");
    }
  }
);

export const createHighlightAsync = createAsyncThunk(
  "highlights/create",
  async (
    { optimisticId, ...input }: CreateHighlightInput & { optimisticId: string },
    { rejectWithValue }
  ) => {
    try {
      const highlight = await highlightApi.createHighlight(input);
      // Return both the server highlight and the optimistic ID for matching
      return { highlight, optimisticId };
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create highlight");
    }
  }
);

export const updateHighlightColorAsync = createAsyncThunk(
  "highlights/updateColor",
  async (params: { id: string; color: HighlightColor }, { rejectWithValue }) => {
    try {
      const highlight = await highlightApi.updateHighlight(params.id, { color: params.color });
      return highlight;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update highlight");
    }
  }
);

export const deleteHighlightAsync = createAsyncThunk(
  "highlights/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await highlightApi.deleteHighlight(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete highlight");
    }
  }
);

const highlightSlice = createSlice({
  name: "highlights",
  initialState,
  reducers: {
    initializeHighlights: (state) => {
      const stored = loadHighlightsFromStorage();
      if (stored.highlights) state.highlights = stored.highlights;
      if (stored.annotations) state.annotations = stored.annotations;
      if (stored.flashcards) state.flashcards = stored.flashcards;
      if (stored.notebookEntries)
        state.notebookEntries = stored.notebookEntries;
      if (stored.hideHighlights !== undefined)
        state.hideHighlights = stored.hideHighlights;
      if (stored.defaultColor) state.defaultColor = stored.defaultColor;
      if (stored.multicolorEnabled !== undefined)
        state.multicolorEnabled = stored.multicolorEnabled;
    },
    addHighlight: (
      state,
      action: PayloadAction<Omit<Highlight, "id" | "createdAt">>
    ) => {
      const newHighlight: Highlight = {
        ...action.payload,
        id: `hl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
      };
      state.highlights.push(newHighlight);
      saveHighlightsToStorage(state);
    },
    removeHighlight: (state, action: PayloadAction<string>) => {
      state.highlights = state.highlights.filter(
        (h) => h.id !== action.payload
      );
      state.annotations = state.annotations.filter(
        (a) => a.highlightId !== action.payload
      );
      saveHighlightsToStorage(state);
    },
    updateHighlightColor: (
      state,
      action: PayloadAction<{ id: string; color: HighlightColor }>
    ) => {
      const highlight = state.highlights.find(
        (h) => h.id === action.payload.id
      );
      if (highlight) {
        highlight.color = action.payload.color;
        saveHighlightsToStorage(state);
      }
    },
    addAnnotation: (
      state,
      action: PayloadAction<{ highlightId: string; content: string }>
    ) => {
      const newAnnotation: Annotation = {
        id: `ann-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        highlightId: action.payload.highlightId,
        content: action.payload.content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      state.annotations.push(newAnnotation);
      saveHighlightsToStorage(state);
    },
    updateAnnotation: (
      state,
      action: PayloadAction<{ id: string; content: string }>
    ) => {
      const annotation = state.annotations.find(
        (a) => a.id === action.payload.id
      );
      if (annotation) {
        annotation.content = action.payload.content;
        annotation.updatedAt = new Date().toISOString();
        saveHighlightsToStorage(state);
      }
    },
    removeAnnotation: (state, action: PayloadAction<string>) => {
      state.annotations = state.annotations.filter(
        (a) => a.id !== action.payload
      );
      saveHighlightsToStorage(state);
    },
    addFlashcard: (
      state,
      action: PayloadAction<{
        highlightId: string;
        front: string;
        back: string;
      }>
    ) => {
      const newFlashcard: FlashCard = {
        id: `fc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        highlightId: action.payload.highlightId,
        front: action.payload.front,
        back: action.payload.back,
        createdAt: new Date().toISOString(),
      };
      state.flashcards.push(newFlashcard);
      saveHighlightsToStorage(state);
    },
    removeFlashcard: (state, action: PayloadAction<string>) => {
      state.flashcards = state.flashcards.filter(
        (f) => f.id !== action.payload
      );
      saveHighlightsToStorage(state);
    },
    addToNotebook: (
      state,
      action: PayloadAction<{ highlightId: string; content: string }>
    ) => {
      const newEntry: NotebookEntry = {
        id: `nb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        highlightId: action.payload.highlightId,
        content: action.payload.content,
        createdAt: new Date().toISOString(),
      };
      state.notebookEntries.push(newEntry);
      saveHighlightsToStorage(state);
    },
    removeFromNotebook: (state, action: PayloadAction<string>) => {
      state.notebookEntries = state.notebookEntries.filter(
        (n) => n.id !== action.payload
      );
      saveHighlightsToStorage(state);
    },
    toggleHideHighlights: (state) => {
      state.hideHighlights = !state.hideHighlights;
      saveHighlightsToStorage(state);
    },
    setHideHighlights: (state, action: PayloadAction<boolean>) => {
      state.hideHighlights = action.payload;
      saveHighlightsToStorage(state);
    },
    setDefaultColor: (state, action: PayloadAction<HighlightColor>) => {
      state.defaultColor = action.payload;
      saveHighlightsToStorage(state);
    },
    setMulticolorEnabled: (state, action: PayloadAction<boolean>) => {
      state.multicolorEnabled = action.payload;
      saveHighlightsToStorage(state);
    },
    setCourseContext: (
      state,
      action: PayloadAction<{
        certificationSlug: string;
        objectiveSlug: string;
        courseId?: string;
      }>
    ) => {
      state.currentCourse = {
        certificationSlug: action.payload.certificationSlug,
        objectiveSlug: action.payload.objectiveSlug,
        courseId: action.payload.courseId || null,
      };
    },
    addHighlightOptimistic: (state, action: PayloadAction<Highlight>) => {
      state.highlights.push(action.payload);
      saveHighlightsToStorage(state);
    },
    removeHighlightOptimistic: (state, action: PayloadAction<string>) => {
      state.highlights = state.highlights.filter((h) => h.id !== action.payload);
      state.annotations = state.annotations.filter((a) => a.highlightId !== action.payload);
      saveHighlightsToStorage(state);
    },
    replaceHighlight: (
      state,
      action: PayloadAction<{ optimisticId: string; serverHighlight: Highlight }>
    ) => {
      const index = state.highlights.findIndex((h) => h.id === action.payload.optimisticId);
      if (index !== -1) {
        state.highlights[index] = action.payload.serverHighlight;
        saveHighlightsToStorage(state);
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch highlights
    builder.addCase(fetchHighlightsByCourse.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchHighlightsByCourse.fulfilled, (state, action) => {
      state.isLoading = false;
      state.highlights = action.payload;
      console.log(`[Highlights] Fetched ${action.payload.length} highlights from backend`);
      saveHighlightsToStorage(state);
    });
    builder.addCase(fetchHighlightsByCourse.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Create highlight
    builder.addCase(createHighlightAsync.pending, (state) => {
      state.isSyncing = true;
    });
    builder.addCase(createHighlightAsync.fulfilled, (state, action) => {
      state.isSyncing = false;
      const { highlight, optimisticId } = action.payload;
      // Replace optimistic highlight with server highlight using exact ID match
      const optimisticIndex = state.highlights.findIndex((h) => h.id === optimisticId);
      if (optimisticIndex !== -1) {
        state.highlights[optimisticIndex] = highlight;
        saveHighlightsToStorage(state);
      } else {
        // Fallback: If optimistic highlight not found (maybe already deleted), add the server highlight
        // But only if it doesn't already exist
        if (!state.highlights.some((h) => h.id === highlight.id)) {
          state.highlights.push(highlight);
          saveHighlightsToStorage(state);
        }
      }
    });
    builder.addCase(createHighlightAsync.rejected, (state, action) => {
      state.isSyncing = false;
      state.error = action.payload as string;
      // Rollback only the specific optimistic highlight that failed
      // The optimisticId is in action.meta.arg
      const optimisticId = action.meta.arg.optimisticId;
      if (optimisticId) {
        state.highlights = state.highlights.filter((h) => h.id !== optimisticId);
        saveHighlightsToStorage(state);
      }
    });

    // Update highlight
    builder.addCase(updateHighlightColorAsync.pending, (state) => {
      state.isSyncing = true;
    });
    builder.addCase(updateHighlightColorAsync.fulfilled, (state, action) => {
      state.isSyncing = false;
      const highlight = state.highlights.find((h) => h.id === action.payload.id);
      if (highlight) {
        highlight.color = action.payload.color;
        highlight.updatedAt = action.payload.updatedAt;
        saveHighlightsToStorage(state);
      }
    });
    builder.addCase(updateHighlightColorAsync.rejected, (state, action) => {
      state.isSyncing = false;
      state.error = action.payload as string;
    });

    // Delete highlight
    builder.addCase(deleteHighlightAsync.pending, (state) => {
      state.isSyncing = true;
    });
    builder.addCase(deleteHighlightAsync.fulfilled, (state, action) => {
      state.isSyncing = false;
      // Ensure highlight is removed from state (in case optimistic update didn't happen)
      const deletedId = action.payload;
      state.highlights = state.highlights.filter((h) => h.id !== deletedId);
      state.annotations = state.annotations.filter((a) => a.highlightId !== deletedId);
      saveHighlightsToStorage(state);
    });
    builder.addCase(deleteHighlightAsync.rejected, (state, action) => {
      state.isSyncing = false;
      state.error = action.payload as string;
      // Could restore highlight here if needed
    });
  },
});

export const {
  initializeHighlights,
  addHighlight,
  removeHighlight,
  updateHighlightColor,
  addAnnotation,
  updateAnnotation,
  removeAnnotation,
  addFlashcard,
  removeFlashcard,
  addToNotebook,
  removeFromNotebook,
  toggleHideHighlights,
  setHideHighlights,
  setDefaultColor,
  setMulticolorEnabled,
  setCourseContext,
  addHighlightOptimistic,
  removeHighlightOptimistic,
  replaceHighlight,
} = highlightSlice.actions;

export default highlightSlice.reducer;
