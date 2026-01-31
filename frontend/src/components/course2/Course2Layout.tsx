"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box,
  useTheme,
  useMediaQuery,
  IconButton,
  alpha,
  Tooltip,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Fullscreen,
  FullscreenExit,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import { useParams } from "next/navigation";
import { Course2Sidebar, Course2SidebarToggle } from "./Course2Sidebar";
import Course2ContentToolbar from "./Course2ContentToolbar";
import { AddToNotebookDialog } from "./AddToNotebookDialog";
import { AddToFlashcardDialog } from "./AddToFlashcardDialog";
import HighlightPopover from "@/features/course-viewer/components/HighlightPopover";
import NoteTooltip from "@/features/course-viewer/components/NoteTooltip";
import SettingsPanel from "@/features/course-viewer/components/SettingsPanel";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  initializeHighlights,
  setCourseContext,
  fetchHighlightsByCourse,
  type HighlightColor,
} from "@/store/slices/highlightSlice";
import { initializeSettings } from "@/store/slices/settingsSlice";
import { markSectionAsRead, setProgressCourseId, selectCourseProgress } from "@/store/slices/progressSlice";
import {
  getAllSectionIds as defaultGetAllSectionIds,
  courseMetadata as defaultMetadata,
  courseNavigation as defaultNavigation,
} from "@/data/course2/navigation";
import { useFocusMode } from "@/contexts/FocusModeContext";
import { useApplyHighlights } from "@/hooks/useApplyHighlights";
import {
  getGlobalOffset,
  findContainingSection,
} from "@/lib/highlights";
import type { ReactNode } from "react";
import type { NavItem } from "@/types/course2";

export interface CourseMetadata {
  courseId: string;
  title: string;
  subtitle?: string;
  subject: string;
  validationNumber?: string;
  source: string;
}

// Helper to get all section IDs from navigation
function getAllSectionIdsFromNav(items: NavItem[]): string[] {
  const result: string[] = [];
  for (const item of items) {
    result.push(item.id);
    if (item.children) {
      result.push(...getAllSectionIdsFromNav(item.children));
    }
  }
  return result;
}

const SIDEBAR_WIDTH = 300;

// Highlight color mapping
const HIGHLIGHT_COLOR_MAP: Record<HighlightColor, string> = {
  yellow: "#FFEB3B",
  green: "#A5D6A7",
  cyan: "#80DEEA",
  pink: "#F48FB1",
  orange: "#FFCC80",
};

interface Course2LayoutProps {
  children: ReactNode;
  navigation?: NavItem[];
  metadata?: CourseMetadata;
  courseParams?: {
    certificationSlug: string;
    objectiveSlug: string;
  };
}

export function Course2Layout({
  children,
  navigation = defaultNavigation,
  metadata = defaultMetadata,
  courseParams,
}: Course2LayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const dispatch = useAppDispatch();
  const contentRef = useRef<HTMLDivElement>(null);
  const { isFullFocusMode, setIsFullFocusMode } = useFocusMode();

  // Extract course params from props (preferred) or fallback to useParams
  const params = useParams();
  const certificationSlug = courseParams?.certificationSlug || (params?.courseId as string);
  const objectiveSlug = courseParams?.objectiveSlug || (params?.lessonSlug as string);

  // Redux state
  const { hideHighlights } = useAppSelector((state) => state.highlights);
  const { fontSize } = useAppSelector((state) => state.settings);
  const { readSections } = useAppSelector((state) => state.progress);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isBootstrapping = useAppSelector((state) => state.auth.isBootstrapping);

  // Get course-specific progress
  const courseProgress = useAppSelector((state) =>
    metadata.courseId ? selectCourseProgress(state, metadata.courseId) : readSections
  );

  // Local state
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [activeSection, setActiveSection] = useState<string>(
    navigation.length > 0 ? navigation[0].id : "content"
  );
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [flashcardOpen, setFlashcardOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingReadSection, setPendingReadSection] = useState<string | null>(
    null
  );
  const [markAsReadTimer, setMarkAsReadTimer] = useState<NodeJS.Timeout | null>(
    null
  );
  const [isNavigating, setIsNavigating] = useState(false);

  // Track previous focus mode state to detect transitions
  const prevFocusModeRef = useRef(isFullFocusMode);
  const sectionToRestoreRef = useRef<string | null>(null);
  const isTransitioningRef = useRef(false);

  // Text selection state for HighlightPopover
  const [popoverPosition, setPopoverPosition] = useState<{
    top: number;
    left: number;
    bottom?: number;
  } | null>(null);
  const [selectedText, setSelectedText] = useState("");
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [selectionData, setSelectionData] = useState<{
    sectionId: string;
    startOffset: number;
    endOffset: number;
  } | null>(null);

  // Initialize Redux state
  useEffect(() => {
    dispatch(initializeHighlights());
    dispatch(initializeSettings());
  }, [dispatch]);

  // Set current course in progress state for course-specific tracking
  useEffect(() => {
    if (metadata.courseId) {
      dispatch(setProgressCourseId(metadata.courseId));
    }
  }, [dispatch, metadata.courseId]);

  // Apply highlights from Redux state to DOM
  // This hook watches highlights array and applies <mark> elements to matching text
  const { reapply: reapplyHighlights } = useApplyHighlights(
    contentRef,
    !isBootstrapping // Only enable after auth bootstrap completes
  );

  // Set course context and fetch highlights from backend
  useEffect(() => {
    if (certificationSlug && objectiveSlug) {
      // Set course context in Redux
      dispatch(
        setCourseContext({
          certificationSlug,
          objectiveSlug,
          courseId: metadata.courseId,
        })
      );

      // Fetch highlights from backend only if authenticated and not bootstrapping
      if (isAuthenticated && !isBootstrapping) {
        dispatch(fetchHighlightsByCourse({ certificationSlug, objectiveSlug }));
      }
    }
  }, [certificationSlug, objectiveSlug, metadata.courseId, dispatch, isAuthenticated, isBootstrapping]);

  // Update sidebar visibility when screen size changes
  useEffect(() => {
    if (sidebarOpen === isMobile) {
      setSidebarOpen(!isMobile);
    }
  }, [isMobile, sidebarOpen]);

  // Handle focus mode transitions - sync position in BOTH directions
  useEffect(() => {
    const wasInFocusMode = prevFocusModeRef.current;
    const isNowInFocusMode = isFullFocusMode;

    // Detect any focus mode change (entering OR exiting)
    if (wasInFocusMode !== isNowInFocusMode) {
      // Store the current active section BEFORE the layout changes
      sectionToRestoreRef.current = activeSection;
      isTransitioningRef.current = true;

      // Wait for layout to fully settle (sidebar/toolbar appear/disappear)
      // Use multiple frames to ensure CSS transitions complete
      const restorePosition = () => {
        if (sectionToRestoreRef.current) {
          const element = document.getElementById(sectionToRestoreRef.current);
          if (element) {
            // Use scrollIntoView which respects CSS scroll-margin-top
            element.scrollIntoView({ behavior: "auto", block: "start" });
          }
          sectionToRestoreRef.current = null;
          isTransitioningRef.current = false;
        }
      };

      // Wait for layout transition (300ms for margin-left transition + buffer)
      setTimeout(restorePosition, 350);
    }

    // Update ref for next render
    prevFocusModeRef.current = isFullFocusMode;
  }, [isFullFocusMode, activeSection]);

  // Scroll spy using scroll event listener for accurate tracking
  useEffect(() => {
    const sectionIds = getAllSectionIdsFromNav(navigation);
    // Offset to detect which section is at the top of visible content area
    // Must match the scroll-margin-top in ContentSection (160px normal, 24px focus)
    const DETECTION_OFFSET = isFullFocusMode ? 30 : 170;

    const handleScroll = () => {
      // Don't update active section if we're programmatically navigating or transitioning
      if (isNavigating || isTransitioningRef.current) return;

      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      const viewportTop = scrollTop + DETECTION_OFFSET;
      let currentSection = sectionIds[0];
      let bestTop = -Infinity;

      // Find the section whose TOP is closest to (but not below) the viewport top
      // This ensures we track the section that "owns" the content at the top of visible area
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element) {
          // Get element position relative to document
          const rect = element.getBoundingClientRect();
          const elementTop = rect.top + scrollTop;
          const elementBottom = elementTop + element.offsetHeight;

          // Section must have content visible (bottom below viewport top)
          // AND its top must be at or above the viewport top
          if (elementBottom > viewportTop && elementTop <= viewportTop) {
            // Among all sections containing the viewport top,
            // pick the one with the highest top (most recently started section)
            if (elementTop > bestTop) {
              bestTop = elementTop;
              currentSection = id;
            }
          }
        }
      }

      // If no section contains the viewport (e.g., at very top),
      // find the first section whose top is below viewport
      if (bestTop === -Infinity) {
        const scrollTopPos =
          window.pageYOffset || document.documentElement.scrollTop;
        for (const id of sectionIds) {
          const element = document.getElementById(id);
          if (element) {
            const rect = element.getBoundingClientRect();
            const elementTop = rect.top + scrollTopPos;
            if (elementTop >= scrollTopPos - 50) {
              currentSection = id;
              break;
            }
          }
        }
      }

      setActiveSection(currentSection);
    };

    // Run once on mount
    handleScroll();

    // Add scroll listener with throttling for performance
    let ticking = false;
    const throttledScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", throttledScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", throttledScroll);
    };
  }, [isNavigating, isFullFocusMode, navigation]);

  // Auto mark as read after 10 seconds
  useEffect(() => {
    if (!activeSection || courseProgress.includes(activeSection)) {
      if (pendingReadSection !== null) {
        setPendingReadSection(null);
      }
      return;
    }

    // Clear existing timer
    if (markAsReadTimer) {
      clearTimeout(markAsReadTimer);
    }

    // Set pending section
    if (pendingReadSection !== activeSection) {
      setPendingReadSection(activeSection);
    }

    // Start 10-second timer
    const timer = setTimeout(() => {
      // Use course-specific marking if courseId is available
      if (metadata.courseId) {
        dispatch(markSectionAsRead({ sectionId: activeSection, courseId: metadata.courseId }));
      } else {
        dispatch(markSectionAsRead(activeSection));
      }
      setPendingReadSection(null);
    }, 10000);

    setMarkAsReadTimer(timer);

    return () => {
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, dispatch, courseProgress, metadata.courseId]);

  // Handle text selection for highlight popover
  useEffect(() => {
    const processSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !contentRef.current) {
        return;
      }

      const text = selection.toString().trim();
      // Allow any character count (1 or more)
      if (text.length < 1) return;

      const range = selection.getRangeAt(0);
      const container = range.commonAncestorContainer;
      if (!contentRef.current || !contentRef.current.contains(container)) return;

      const rect = range.getBoundingClientRect();

      // Find the actual section containing the selection
      const sectionInfo = findContainingSection(
        range.startContainer,
        contentRef.current
      );
      const sectionId = sectionInfo?.id || activeSection || "content";
      const sectionElement = sectionInfo?.element || contentRef.current;

      // Calculate global offsets within the section (not local to text node)
      const startOffset = getGlobalOffset(
        sectionElement,
        range.startContainer,
        range.startOffset
      );
      const endOffset = getGlobalOffset(
        sectionElement,
        range.endContainer,
        range.endOffset
      );

      // Calculate position using viewport coordinates for fixed positioning
      setPopoverPosition({
        top: rect.top + window.scrollY, // Include scroll for absolute reference
        left: rect.left + rect.width / 2,
        bottom: rect.bottom + window.scrollY,
      });

      setSelectedText(text);
      setSelectionRange(range.cloneRange());
      setSelectionData({
        sectionId,
        startOffset,
        endOffset,
      });
    };

    const handleMouseUp = () => {
      // Small delay to ensure selection is complete
      setTimeout(processSelection, 10);
    };

    const handleDoubleClick = () => {
      // Double-click selects a word, process it immediately
      setTimeout(processSelection, 10);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Handle keyboard selection (Shift + Arrow keys)
      if (e.shiftKey) {
        setTimeout(processSelection, 10);
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("dblclick", handleDoubleClick);
    document.addEventListener("keyup", handleKeyUp);

    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("dblclick", handleDoubleClick);
      document.removeEventListener("keyup", handleKeyUp);
    };
  }, [activeSection]);

  // Apply highlight to selected text
  const handleHighlightApplied = useCallback(
    (color: HighlightColor) => {
      if (!selectionRange) return;

      try {
        const highlightSpan = document.createElement("mark");
        highlightSpan.style.backgroundColor = HIGHLIGHT_COLOR_MAP[color];
        highlightSpan.style.padding = "2px 0";
        highlightSpan.style.borderRadius = "2px";
        highlightSpan.className = "user-highlight";
        selectionRange.surroundContents(highlightSpan);
      } catch {
        console.log("Could not apply visual highlight to complex selection");
      }

      window.getSelection()?.removeAllRanges();
    },
    [selectionRange]
  );

  const handleClosePopover = useCallback(() => {
    setPopoverPosition(null);
    setSelectedText("");
    setSelectionRange(null);
    setSelectionData(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const element = document.getElementById(sectionId);
      if (element) {
        setIsNavigating(true);
        setActiveSection(sectionId);

        // Use scrollIntoView which respects CSS scroll-margin-top property
        // ContentSection has scroll-margin-top: 160px in normal mode, 24px in focus mode
        element.scrollIntoView({ behavior: "smooth", block: "start" });

        // Re-enable scroll spy after scroll completes
        setTimeout(() => {
          setIsNavigating(false);
        }, 1000);

        if (isMobile) {
          setSidebarOpen(false);
        }
      }
    },
    [isMobile]
  );

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Dynamic font size mapping with substantial increase in focus mode
  const getFontSizeValue = () => {
    const base = fontSize === "small" ? 17 : fontSize === "large" ? 23 : 20;
    const factor = isFullFocusMode ? 1.4 : 1.1; // 40% bigger in focus mode, 10% bigger normally
    return `${base * factor}px`;
  };
  const fontSizeValue = getFontSizeValue();

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
        // Print styles
        "@media print": {
          bgcolor: "white",
        },
      }}
    >
      {/* Sidebar - Hidden in full focus mode and print */}
      {!isFullFocusMode && (
        <Box
          sx={{
            "@media print": {
              display: "none",
            },
          }}
        >
          <Course2Sidebar
            sidebarOpen={sidebarOpen}
            onCloseSidebar={handleCloseSidebar}
            onNavigate={handleNavigate}
            activeSection={activeSection}
            pendingReadSection={pendingReadSection}
            navigation={navigation}
            courseId={metadata.courseId}
          />
        </Box>
      )}

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          marginLeft:
            sidebarOpen && !isMobile && !isFullFocusMode
              ? `${SIDEBAR_WIDTH}px`
              : 0,
          transition: "margin-left 300ms ease-out",
          minHeight: "100vh",
          "@media print": {
            marginLeft: 0,
          },
        }}
      >
        {/* Sidebar toggle button for desktop */}
        {!isMobile && !sidebarOpen && !isFullFocusMode && (
          <IconButton
            onClick={handleToggleSidebar}
            sx={{
              position: "fixed",
              top: 8,
              left: 8,
              zIndex: 50,
              bgcolor: "background.paper",
              boxShadow: 1,
              "&:hover": {
                bgcolor: alpha("#007BFF", 0.08),
              },
              "@media print": {
                display: "none",
              },
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Content Toolbar - Hidden in full focus mode and print */}
        {!isFullFocusMode && (
          <Box
            sx={{
              "@media print": {
                display: "none",
              },
            }}
          >
            <Course2ContentToolbar
              title={metadata.title}
              subtitle={`${metadata.subject} | ${metadata.source}`}
              activeSectionId={activeSection}
              navigation={navigation}
              courseId={metadata.courseId}
              isFullFocusMode={isFullFocusMode}
              onToggleFocusMode={() => setIsFullFocusMode(!isFullFocusMode)}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </Box>
        )}

        {/* Scrollable Content */}
        <Box
          ref={contentRef}
          component="main"
          sx={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            px: { xs: 2, md: isFullFocusMode ? 2 : 6 },
            py: { xs: 2, md: isFullFocusMode ? 2 : 6 },
            userSelect: "text",
            "@media print": {
              px: 2,
              py: 2,
              overflow: "visible",
            },
            // Global typography overrides for the content area
            "& .MuiTypography-root": {
              lineHeight: 1.7,
            },
            "& .MuiTypography-body1, & .MuiListItemText-primary": {
              fontSize: fontSizeValue,
            },
            "& .MuiTypography-h4": {
              fontSize: `calc(${fontSizeValue} * 1.85)`,
              fontWeight: 700,
              mb: 4,
            },
            "& .MuiTypography-h5": {
              fontSize: `calc(${fontSizeValue} * 1.55)`,
              fontWeight: 600,
              mb: 3,
            },
            "& .MuiTypography-h6, & .MuiTypography-subtitle1": {
              fontSize: `calc(${fontSizeValue} * 1.3)`,
              fontWeight: 600,
              mb: 2,
            },
            "& .MuiTypography-body2, & .MuiListItemText-secondary": {
              fontSize: `calc(${fontSizeValue} * 0.9)`,
            },
            "& .MuiTypography-caption": {
              fontSize: `calc(${fontSizeValue} * 0.8)`,
            },
            // List scaling
            "& .MuiList-root": {
              mb: 3,
            },
            "& .MuiListItem-root": {
              py: 0.75,
            },
            // Table scaling
            "& .MuiTableCell-root": {
              fontSize: `calc(${fontSizeValue} * 0.95)`,
              py: isFullFocusMode ? 2.5 : 1.75,
              px: isFullFocusMode ? 3.5 : 2.5,
            },
            "& .MuiTable-root": {
              minWidth: isFullFocusMode ? 700 : 500,
            },
            // Figure/Image scaling
            "& .MuiPaper-root.MuiPaper-outlined": {
              borderWidth: 2,
            },
            "& .MuiChip-root": {
              height: "auto",
              py: 0.75,
              px: 1.5,
              borderRadius: 1.5,
              "& .MuiChip-label": {
                fontSize: `calc(${fontSizeValue} * 0.75)`,
              },
            },
            // Hide highlights when toggled - only removes background color, keeps text visible
            "& .user-highlight": {
              backgroundColor: hideHighlights ? "transparent !important" : undefined,
              color: hideHighlights ? "inherit" : undefined,
            },
            // Blue underline style for notes (like a link)
            "& .note-highlight": {
              color: "#3b82f6",
              textDecoration: "underline",
              textDecorationColor: "#3b82f6",
              textDecorationThickness: "2px",
              textUnderlineOffset: "3px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              borderRadius: "2px",
              padding: "1px 2px",
              "&:hover": {
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                textDecorationColor: "#2563eb",
                color: "#2563eb",
              },
            },
          }}
        >
          {children}
        </Box>
      </Box>

      {/* Mobile sidebar toggle - Hidden in full focus mode and print */}
      {!isFullFocusMode && (
        <Box
          sx={{
            "@media print": {
              display: "none",
            },
          }}
        >
          <Course2SidebarToggle onClick={handleToggleSidebar} />
        </Box>
      )}

      {/* Exit Full Focus Mode Button - Only shown when in full focus mode */}
      {isFullFocusMode && (
        <Tooltip title="Exit Focus Mode">
          <IconButton
            onClick={() => setIsFullFocusMode(false)}
            sx={{
              position: "fixed",
              top: 16,
              right: 16,
              zIndex: 1000,
              bgcolor: "rgba(0, 0, 0, 0.7)",
              color: "white",
              width: 56,
              height: 56,
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.9)",
                color: "primary.main",
              },
              "@media print": {
                display: "none",
              },
            }}
          >
            <FullscreenExit fontSize="large" />
          </IconButton>
        </Tooltip>
      )}

      {/* Highlight Popover - The main selection toolbar with all features */}
      {popoverPosition && selectionData && (
        <HighlightPopover
          anchorPosition={popoverPosition}
          selectedText={selectedText}
          sectionId={selectionData.sectionId}
          startOffset={selectionData.startOffset}
          endOffset={selectionData.endOffset}
          onClose={handleClosePopover}
          onHighlightApplied={handleHighlightApplied}
        />
      )}

      {/* Dialogs for notebook/flashcard (kept for backward compatibility) */}
      <AddToNotebookDialog
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        selectedText=""
      />
      <AddToFlashcardDialog
        open={flashcardOpen}
        onClose={() => setFlashcardOpen(false)}
        selectedText=""
      />

      {/* Note Tooltip for hover/edit on note highlights */}
      <NoteTooltip />

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </Box>
  );
}

export default Course2Layout;
