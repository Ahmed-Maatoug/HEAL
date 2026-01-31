import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
}

interface NavigationState {
  activeSection: string | null;
  expandedNodes: string[];
  breadcrumbs: BreadcrumbItem[];
  currentCourseId: string | null;
  currentChapterId: string | null;
}

const initialState: NavigationState = {
  activeSection: null,
  expandedNodes: [],
  breadcrumbs: [],
  currentCourseId: null,
  currentChapterId: null,
};

const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    setActiveSection: (state, action: PayloadAction<string | null>) => {
      state.activeSection = action.payload;
    },
    toggleNodeExpanded: (state, action: PayloadAction<string>) => {
      const nodeId = action.payload;
      const index = state.expandedNodes.indexOf(nodeId);
      if (index === -1) {
        state.expandedNodes.push(nodeId);
      } else {
        state.expandedNodes.splice(index, 1);
      }
    },
    setNodeExpanded: (
      state,
      action: PayloadAction<{ nodeId: string; expanded: boolean }>
    ) => {
      const { nodeId, expanded } = action.payload;
      const index = state.expandedNodes.indexOf(nodeId);
      if (expanded && index === -1) {
        state.expandedNodes.push(nodeId);
      } else if (!expanded && index !== -1) {
        state.expandedNodes.splice(index, 1);
      }
    },
    expandAllNodes: (state, action: PayloadAction<string[]>) => {
      action.payload.forEach((nodeId) => {
        if (!state.expandedNodes.includes(nodeId)) {
          state.expandedNodes.push(nodeId);
        }
      });
    },
    collapseAllNodes: (state) => {
      state.expandedNodes = [];
    },
    setBreadcrumbs: (state, action: PayloadAction<BreadcrumbItem[]>) => {
      state.breadcrumbs = action.payload;
    },
    setCurrentCourse: (state, action: PayloadAction<string | null>) => {
      state.currentCourseId = action.payload;
    },
    setCurrentChapter: (state, action: PayloadAction<string | null>) => {
      state.currentChapterId = action.payload;
    },
  },
});

export const {
  setActiveSection,
  toggleNodeExpanded,
  setNodeExpanded,
  expandAllNodes,
  collapseAllNodes,
  setBreadcrumbs,
  setCurrentCourse,
  setCurrentChapter,
} = navigationSlice.actions;

export default navigationSlice.reducer;
