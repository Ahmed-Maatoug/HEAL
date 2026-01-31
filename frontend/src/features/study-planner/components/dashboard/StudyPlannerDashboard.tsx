"use client";

import React from "react";
import { Snackbar, Alert, Box, Typography, useTheme } from "@mui/material";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { CalendarHeader } from "./CalendarHeader";
import { AccentBar } from "@/components/common";
import { WeekView } from "./WeekView";
import { DayView } from "./DayView";
import { MonthView } from "./MonthView";
import { EditSessionModal } from "./EditSessionModal";
import { TaskDetailModal } from "./TaskDetailModal";
import { StudyPlanWizard } from "../wizard";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";

export const StudyPlannerDashboard: React.FC = () => {
  const { dashboard, wizard, checkOverdueTasks, dismissNotification, sidebarCollapsed, toggleSidebar } =
    useStudyPlannerStore();

  // Enable keyboard shortcuts for navigation and task creation
  useKeyboardShortcuts();

  // Auto-collapse sidebar on mount for focus mode (7-day view)
  React.useEffect(() => {
    if (!sidebarCollapsed) {
      toggleSidebar();
    }
    // Only run on mount - empty deps intentional to avoid re-triggering
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for overdue tasks on mount and periodically
  React.useEffect(() => {
    // Check immediately on mount
    checkOverdueTasks();

    // Check every hour for overdue tasks
    const interval = setInterval(
      () => {
        checkOverdueTasks();
      },
      60 * 60 * 1000
    ); // 1 hour

    return () => clearInterval(interval);
  }, [checkOverdueTasks]);

  const renderCalendarView = () => {
    switch (dashboard.view) {
      case "day":
        return <DayView />;
      case "week":
        return <WeekView />;
      case "month":
        return <MonthView />;
      default:
        return <WeekView />;
    }
  };

  return (
    <div className="w-full">
      {/* Page Title */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Study Planner
        </Typography>
        <AccentBar mt={1} mb={1.5} />
        <Typography variant="body1" color="text.secondary">
          Organize your study schedule and track progress
        </Typography>
      </Box>

      {/* Header */}
      <Box>
        <CalendarHeader />
      </Box>

      {/* Calendar View - fills viewport when scrolled into view */}
      <div
        className={`mt-6 w-full transition-opacity duration-300 ${
          dashboard.showTaskModal || dashboard.showTaskDetailModal || wizard.isOpen
            ? "pointer-events-none opacity-80"
            : ""
        }`}
        style={{
          height: 'calc(100vh - 80px)' /* Account for AppShell toolbar (48px focus mode) + padding */
        }}
      >
        {renderCalendarView()}
      </div>

      {/* Modals */}
      <EditSessionModal />
      <TaskDetailModal />
      <StudyPlanWizard />

      {/* Global Notification Snackbar */}
      <Snackbar
        open={dashboard.notification.open}
        autoHideDuration={4000}
        onClose={dismissNotification}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={dismissNotification}
          severity={dashboard.notification.severity}
          variant="filled"
          sx={{ width: "100%", minWidth: 300 }}
        >
          {dashboard.notification.message}
        </Alert>
      </Snackbar>
    </div>
  );
};
