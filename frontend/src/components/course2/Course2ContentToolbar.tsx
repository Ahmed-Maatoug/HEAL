"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  alpha,
} from "@mui/material";
import {
  VisibilityOff as HideHighlightsIcon,
  Visibility as ShowHighlightsIcon,
  CheckCircleOutline as MarkAsReadIcon,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Print as PrintIcon,
  Fullscreen,
  FullscreenExit,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { toggleHideHighlights } from "@/store/slices/highlightSlice";
import {
  markSectionAsRead,
  markCourseAllSectionsAsRead,
  markCourseAllSectionsAsUnread,
  selectCourseProgress,
} from "@/store/slices/progressSlice";
import { toggleBookmark } from "@/store/slices/bookmarkSlice";
import { AchievementCelebration, useCelebration } from "@/components/gamification";
import type { NavItem } from "@/types/course2";

interface Course2ContentToolbarProps {
  title: string;
  subtitle?: string;
  activeSectionId?: string;
  navigation?: NavItem[];
  courseId?: string;
  isFullFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  onOpenSettings?: () => void;
}

// Helper to get all section IDs from navigation
function getAllSectionIds(items: NavItem[]): string[] {
  const result: string[] = [];
  for (const item of items) {
    result.push(item.id);
    if (item.children) {
      result.push(...getAllSectionIds(item.children));
    }
  }
  return result;
}

export function Course2ContentToolbar({
  title,
  subtitle,
  activeSectionId,
  navigation,
  courseId,
  isFullFocusMode,
  onToggleFocusMode,
  onOpenSettings,
}: Course2ContentToolbarProps) {
  const dispatch = useAppDispatch();
  const { hideHighlights } = useAppSelector((state) => state.highlights);
  const { readSections } = useAppSelector((state) => state.progress);
  const { bookmarkedIds } = useAppSelector((state) => state.bookmarks);
  const [markAsReadTimer, setMarkAsReadTimer] = useState<NodeJS.Timeout | null>(null);
  const [pendingReadSection, setPendingReadSection] = useState<string | null>(null);

  // Get course-specific progress if courseId is provided
  const courseProgress = useAppSelector((state) =>
    courseId ? selectCourseProgress(state, courseId) : readSections
  );

  // Use a stable achievement ID for the course completion celebration
  const celebrationId = courseId ? `course-complete-${courseId}` : "course-complete-default";
  const { shouldShow: shouldShowCelebration, markAsShown: markCelebrationAsShown, triggerCelebration } =
    useCelebration(celebrationId, "COURSE_COMPLETED");

  const allSectionIds = navigation ? getAllSectionIds(navigation) : [];

  // Check completion using course-specific progress
  const areAllSectionsRead =
    allSectionIds.length > 0 &&
    allSectionIds.every((id) => courseProgress.includes(id));

  // Check if all sections are bookmarked (whole course bookmarked)
  const areAllSectionsBookmarked =
    allSectionIds.length > 0 &&
    allSectionIds.every((id) => bookmarkedIds.includes(id));

  // Auto mark as read after 10 seconds grace period
  useEffect(() => {
    if (!activeSectionId || courseProgress.includes(activeSectionId)) return;

    // Clear existing timer
    if (markAsReadTimer) {
      clearTimeout(markAsReadTimer);
    }

    // Set pending section
    if (pendingReadSection !== activeSectionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPendingReadSection(activeSectionId);
    }

    // Start 10-second timer
    const timer = setTimeout(() => {
      // Use course-specific marking if courseId is available
      if (courseId) {
        dispatch(markSectionAsRead({ sectionId: activeSectionId, courseId }));
      } else {
        dispatch(markSectionAsRead(activeSectionId));
      }
      setPendingReadSection(null);
    }, 10000);

    setMarkAsReadTimer(timer);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [activeSectionId, dispatch, courseProgress, courseId]);

  const handleToggleHighlights = useCallback(() => {
    dispatch(toggleHideHighlights());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const handleMarkAsRead = useCallback(() => {
    if (!navigation || navigation.length === 0) return;

    const allSectionIds = getAllSectionIds(navigation);
    const allRead = allSectionIds.every((id) => courseProgress.includes(id));

    if (allRead) {
      // All are read - mark all as unread (only for this course)
      if (courseId) {
        dispatch(markCourseAllSectionsAsUnread({ courseId, sectionIds: allSectionIds }));
      } else {
        // Legacy fallback - should not happen in normal flow
        allSectionIds.forEach((id) =>
          dispatch({ type: "progress/markSectionAsUnread", payload: id })
        );
      }
    } else {
      // Not all read - mark all as read (only for this course)
      if (courseId) {
        dispatch(markCourseAllSectionsAsRead({ courseId, sectionIds: allSectionIds }));
        // Trigger celebration after marking all as read
        triggerCelebration();
      } else {
        // Legacy fallback
        allSectionIds.forEach((id) => {
          if (!courseProgress.includes(id)) {
            dispatch(markSectionAsRead(id));
          }
        });
      }
      // Clear pending timer
      if (markAsReadTimer) {
        clearTimeout(markAsReadTimer);
        setMarkAsReadTimer(null);
      }
      setPendingReadSection(null);
    }
  }, [navigation, courseProgress, courseId, dispatch, markAsReadTimer, triggerCelebration]);

  const handleToggleBookmark = useCallback(() => {
    if (!navigation || navigation.length === 0) return;

    const allSectionIds = getAllSectionIds(navigation);
    const allBookmarked = allSectionIds.every((id) => bookmarkedIds.includes(id));

    if (allBookmarked) {
      // All are bookmarked - remove all bookmarks
      allSectionIds.forEach((id) => dispatch(toggleBookmark(id)));
    } else {
      // Not all bookmarked - bookmark all sections
      allSectionIds.forEach((id) => {
        if (!bookmarkedIds.includes(id)) {
          dispatch(toggleBookmark(id));
        }
      });
    }
  }, [navigation, bookmarkedIds, dispatch]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <>
      {/* Course Completion Celebration */}
      {shouldShowCelebration && (
        <AchievementCelebration
          type="COURSE_COMPLETED"
          metadata={{ courseName: title }}
          onComplete={markCelebrationAsShown}
          isActive={shouldShowCelebration}
        />
      )}

      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backgroundColor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        {/* Focus Mode Icon - Top Right */}
        {onToggleFocusMode && (
          <Tooltip title={isFullFocusMode ? "Exit Focus Mode" : "Enter Focus Mode"}>
            <IconButton
              size="medium"
              onClick={onToggleFocusMode}
              sx={{
                position: "absolute",
                right: 16,
                top: 8,
                zIndex: 41,
                color: "#ffffff",
                bgcolor: isFullFocusMode ? "primary.main" : alpha("#0f9d7a", 0.85),
                width: 44,
                height: 44,
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "primary.main",
                  transform: "scale(1.05)",
                  boxShadow: "0 4px 12px rgba(15, 157, 122, 0.4)",
                },
              }}
            >
              {isFullFocusMode ? <FullscreenExit fontSize="medium" /> : <Fullscreen fontSize="medium" />}
            </IconButton>
          </Tooltip>
        )}

        {/* Settings Icon - Bottom Right */}
        {onOpenSettings && (
          <Tooltip title="Settings">
            <IconButton
              size="medium"
              onClick={onOpenSettings}
              sx={{
                position: "absolute",
                right: 16,
                bottom: 8,
                zIndex: 41,
                color: "#ffffff",
                bgcolor: alpha("#0f9d7a", 0.85),
                width: 44,
                height: 44,
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "primary.main",
                  transform: "scale(1.05)",
                  boxShadow: "0 4px 12px rgba(15, 157, 122, 0.4)",
                },
              }}
            >
              <SettingsIcon fontSize="medium" />
            </IconButton>
          </Tooltip>
        )}

        <Box
          sx={{
            maxWidth: 960,
            mx: "auto",
            px: { xs: 2, md: 4 },
            py: 2,
            position: "relative",
          }}
        >
          {/* Title */}
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: "primary.main",
              fontSize: { xs: "1.5rem", md: "1.75rem" },
              mb: 0.5,
              textAlign: "center",
            }}
          >
            {title}
          </Typography>

          {/* Subtitle / Category */}
          {subtitle && (
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                mb: 2,
                textAlign: "center",
              }}
            >
              {subtitle}
            </Typography>
          )}

          {/* Actions row - Centered */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            {/* Hide/Show Highlights */}
            <Tooltip
              title={hideHighlights ? "Highlights hidden" : "Highlights visible"}
            >
              <IconButton
                size="small"
                onClick={handleToggleHighlights}
                sx={{
                  color: hideHighlights
                    ? "text.secondary"
                    : "primary.main",
                }}
              >
                {hideHighlights ? (
                  <HideHighlightsIcon />
                ) : (
                  <ShowHighlightsIcon />
                )}
              </IconButton>
            </Tooltip>

            {/* Mark as Read */}
            <Tooltip
              title={
                areAllSectionsRead
                  ? "Mark all sections as unread"
                  : "Mark all sections as read"
              }
            >
              <IconButton
                size="small"
                onClick={handleMarkAsRead}
                sx={{
                  color: areAllSectionsRead
                    ? "#27AE60"
                    : "text.secondary",
                  transition: "color 0.3s ease",
                }}
              >
                <MarkAsReadIcon />
              </IconButton>
            </Tooltip>

            {/* Bookmark */}
            <Tooltip title={areAllSectionsBookmarked ? "Remove course from bookmarks" : "Bookmark entire course"}>
              <IconButton
                size="small"
                onClick={handleToggleBookmark}
                sx={{
                  color: areAllSectionsBookmarked
                    ? "primary.main"
                    : "text.secondary",
                }}
              >
                {areAllSectionsBookmarked ? (
                  <BookmarkIcon />
                ) : (
                  <BookmarkBorderIcon />
                )}
              </IconButton>
            </Tooltip>

            {/* Print */}
            <Tooltip title="Print article">
              <IconButton
                size="small"
                onClick={handlePrint}
                sx={{ color: "text.secondary" }}
              >
                <PrintIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>
    </>
  );
}

export default Course2ContentToolbar;
