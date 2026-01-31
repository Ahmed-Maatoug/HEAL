import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface MediaModalState {
  isOpen: boolean;
  mediaId: string | null;
  mediaType: "figure" | "table" | null;
}

interface UiState {
  sidebarOpen: boolean;
  sidebarWidth: number;
  mediaModal: MediaModalState;
  searchQuery: string;
  activeTab: "content" | "bookmarks";
}

const initialState: UiState = {
  sidebarOpen: true,
  sidebarWidth: 360,
  mediaModal: {
    isOpen: false,
    mediaId: null,
    mediaType: null,
  },
  searchQuery: "",
  activeTab: "content",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    setSidebarWidth: (state, action: PayloadAction<number>) => {
      state.sidebarWidth = action.payload;
    },
    openMediaModal: (
      state,
      action: PayloadAction<{ mediaId: string; mediaType: "figure" | "table" }>
    ) => {
      state.mediaModal.isOpen = true;
      state.mediaModal.mediaId = action.payload.mediaId;
      state.mediaModal.mediaType = action.payload.mediaType;
    },
    closeMediaModal: (state) => {
      state.mediaModal.isOpen = false;
      state.mediaModal.mediaId = null;
      state.mediaModal.mediaType = null;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setActiveTab: (state, action: PayloadAction<"content" | "bookmarks">) => {
      state.activeTab = action.payload;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  setSidebarWidth,
  openMediaModal,
  closeMediaModal,
  setSearchQuery,
  setActiveTab,
} = uiSlice.actions;

export default uiSlice.reducer;
