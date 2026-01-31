import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface BookmarkState {
  bookmarkedIds: string[];
}

const BOOKMARK_STORAGE_KEY = "course-viewer-bookmarks";

const loadBookmarksFromStorage = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(BOOKMARK_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveBookmarksToStorage = (bookmarks: string[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
  } catch {
    // Silently fail if localStorage is unavailable
  }
};

const initialState: BookmarkState = {
  bookmarkedIds: [],
};

const bookmarkSlice = createSlice({
  name: "bookmarks",
  initialState,
  reducers: {
    initializeBookmarks: (state) => {
      state.bookmarkedIds = loadBookmarksFromStorage();
    },
    toggleBookmark: (state, action: PayloadAction<string>) => {
      const nodeId = action.payload;
      const index = state.bookmarkedIds.indexOf(nodeId);
      if (index === -1) {
        state.bookmarkedIds.push(nodeId);
      } else {
        state.bookmarkedIds.splice(index, 1);
      }
      saveBookmarksToStorage(state.bookmarkedIds);
    },
    addBookmark: (state, action: PayloadAction<string>) => {
      if (!state.bookmarkedIds.includes(action.payload)) {
        state.bookmarkedIds.push(action.payload);
        saveBookmarksToStorage(state.bookmarkedIds);
      }
    },
    removeBookmark: (state, action: PayloadAction<string>) => {
      const index = state.bookmarkedIds.indexOf(action.payload);
      if (index !== -1) {
        state.bookmarkedIds.splice(index, 1);
        saveBookmarksToStorage(state.bookmarkedIds);
      }
    },
    clearAllBookmarks: (state) => {
      state.bookmarkedIds = [];
      saveBookmarksToStorage([]);
    },
  },
});

export const {
  initializeBookmarks,
  toggleBookmark,
  addBookmark,
  removeBookmark,
  clearAllBookmarks,
} = bookmarkSlice.actions;

export default bookmarkSlice.reducer;
