import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type {
  CourseArticle,
  CourseSection,
  ContentBlock,
} from "@/types/content";

interface ContentState {
  currentArticle: CourseArticle | null;
  isLoading: boolean;
  error: string | null;
  loadedArticles: Record<string, CourseArticle>;
}

const initialState: ContentState = {
  currentArticle: null,
  isLoading: false,
  error: null,
  loadedArticles: {},
};

const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    setCurrentArticle: (state, action: PayloadAction<CourseArticle>) => {
      state.currentArticle = action.payload;
      state.loadedArticles[action.payload.id] = action.payload;
      state.error = null;
    },
    clearCurrentArticle: (state) => {
      state.currentArticle = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    cacheArticle: (state, action: PayloadAction<CourseArticle>) => {
      state.loadedArticles[action.payload.id] = action.payload;
    },
    loadArticleFromCache: (state, action: PayloadAction<string>) => {
      const cached = state.loadedArticles[action.payload];
      if (cached) {
        state.currentArticle = cached;
        state.error = null;
      }
    },
    updateSection: (
      state,
      action: PayloadAction<{
        sectionId: string;
        updates: Partial<CourseSection>;
      }>
    ) => {
      if (!state.currentArticle) return;

      const updateSectionRecursive = (sections: CourseSection[]): boolean => {
        for (let i = 0; i < sections.length; i++) {
          if (sections[i].id === action.payload.sectionId) {
            sections[i] = { ...sections[i], ...action.payload.updates };
            return true;
          }
          if (sections[i].subsections) {
            if (updateSectionRecursive(sections[i].subsections!)) {
              return true;
            }
          }
        }
        return false;
      };

      updateSectionRecursive(state.currentArticle.sections);
    },
    updateContentBlock: (
      state,
      action: PayloadAction<{
        sectionId: string;
        blockId: string;
        updates: Partial<ContentBlock>;
      }>
    ) => {
      if (!state.currentArticle) return;

      const findAndUpdateBlock = (sections: CourseSection[]): boolean => {
        for (const section of sections) {
          if (section.id === action.payload.sectionId) {
            const blockIndex = section.content.findIndex(
              (b) => b.id === action.payload.blockId
            );
            if (blockIndex !== -1) {
              section.content[blockIndex] = {
                ...section.content[blockIndex],
                ...action.payload.updates,
              } as ContentBlock;
              return true;
            }
          }
          if (section.subsections) {
            if (findAndUpdateBlock(section.subsections)) {
              return true;
            }
          }
        }
        return false;
      };

      findAndUpdateBlock(state.currentArticle.sections);
    },
  },
});

export const {
  setCurrentArticle,
  clearCurrentArticle,
  setLoading,
  setError,
  cacheArticle,
  loadArticleFromCache,
  updateSection,
  updateContentBlock,
} = contentSlice.actions;

export default contentSlice.reducer;

// Selectors
export const selectCurrentArticle = (state: { content: ContentState }) =>
  state.content.currentArticle;

export const selectIsLoading = (state: { content: ContentState }) =>
  state.content.isLoading;

export const selectContentError = (state: { content: ContentState }) =>
  state.content.error;

export const selectCachedArticle =
  (articleId: string) => (state: { content: ContentState }) =>
    state.content.loadedArticles[articleId];
