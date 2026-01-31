"use client";

import { useEffect, useCallback } from "react";
import { useStudyPlannerStore } from "../store/studyPlannerStore";
import { format } from "date-fns";

/**
 * Custom hook for keyboard shortcuts in the Study Planner
 *
 * Shortcuts:
 * - N: Open new task modal
 * - T: Go to today
 * - D: Switch to day view
 * - W: Switch to week view
 * - M: Switch to month view
 * - Left Arrow: Navigate to previous period
 * - Right Arrow: Navigate to next period
 * - Escape: Close task modal
 */
export function useKeyboardShortcuts() {
  const {
    openTaskModal,
    goToToday,
    setView,
    navigateDate,
    closeTaskModal,
    dashboard,
  } = useStudyPlannerStore();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // If modal is open, only handle Escape
      if (dashboard.showTaskModal) {
        if (event.key === "Escape") {
          closeTaskModal();
        }
        return;
      }

      switch (event.key.toLowerCase()) {
        case "n":
          // N - New task
          event.preventDefault();
          openTaskModal("create", {
            type: "questions",
            date: format(dashboard.currentDate, "yyyy-MM-dd"),
            mode: "tutor",
            questionCount: 40,
            subjects: [],
            systems: [],
          });
          break;

        case "t":
          // T - Today
          event.preventDefault();
          goToToday();
          break;

        case "d":
          // D - Day view
          event.preventDefault();
          setView("day");
          break;

        case "w":
          // W - Week view
          event.preventDefault();
          setView("week");
          break;

        case "m":
          // M - Month view
          event.preventDefault();
          setView("month");
          break;

        case "arrowleft":
          // Left arrow - Previous period
          event.preventDefault();
          navigateDate("prev");
          break;

        case "arrowright":
          // Right arrow - Next period
          event.preventDefault();
          navigateDate("next");
          break;

        default:
          break;
      }
    },
    [
      dashboard.showTaskModal,
      dashboard.currentDate,
      openTaskModal,
      goToToday,
      setView,
      navigateDate,
      closeTaskModal,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);
}
