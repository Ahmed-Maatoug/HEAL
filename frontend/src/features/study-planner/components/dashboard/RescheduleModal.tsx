"use client";

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  IconButton,
  Typography,
  useTheme,
} from "@mui/material";
import {
  Close as X,
  ChevronLeft,
  ChevronRight,
  Event as CalendarIcon,
} from "@mui/icons-material";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isToday,
  isSameDay,
  isBefore,
} from "date-fns";
import type { Task } from "../../types";

interface RescheduleModalProps {
  open: boolean;
  task: Task | null;
  onClose: () => void;
  onReschedule: (task: Task, newDate: string) => void;
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  open,
  task,
  onClose,
  onReschedule,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);

  // Reset selected date when task changes
  React.useEffect(() => {
    if (task) {
      setCurrentMonth(new Date());
      setSelectedDate(null);
    }
  }, [task]);

  if (!task) return null;

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  // Generate calendar grid
  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];
  let day = calendarStart;

  while (day <= calendarEnd) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    day = addDays(day, 1);
  }

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const handleDateSelect = (date: Date) => {
    // Don't allow selecting past dates
    if (isBefore(date, new Date()) && !isToday(date)) return;
    setSelectedDate(date);
  };

  const handleConfirm = () => {
    if (selectedDate && task) {
      onReschedule(task, format(selectedDate, "yyyy-MM-dd"));
      onClose();
    }
  };

  const primaryColor = isDark ? "#2dd4a8" : "#0056D2";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          bgcolor: isDark ? "rgba(13, 61, 45, 0.98)" : "background.paper",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 1.5,
              bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "primary.lighter",
            }}
          >
            <CalendarIcon sx={{ color: primaryColor }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Reschedule Task
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Select a new date for this task
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small">
          <X />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {/* Task Info */}
        <Box
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            bgcolor: isDark ? "rgba(255,255,255,0.03)" : "grey.50",
            border: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="subtitle2" fontWeight={600}>
            {task.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Currently scheduled:{" "}
            {format(new Date(task.date), "EEEE, MMMM d, yyyy")}
          </Typography>
        </Box>

        {/* Calendar */}
        <Box
          sx={{
            border: 1,
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          {/* Month Navigation */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 2,
              bgcolor: isDark ? "rgba(255,255,255,0.02)" : "grey.50",
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <IconButton size="small" onClick={handlePrevMonth}>
              <ChevronLeft />
            </IconButton>
            <Typography variant="subtitle1" fontWeight={700}>
              {format(currentMonth, "MMMM yyyy")}
            </Typography>
            <IconButton size="small" onClick={handleNextMonth}>
              <ChevronRight />
            </IconButton>
          </Box>

          {/* Day Headers */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            {DAYS_OF_WEEK.map((dayName) => (
              <Box
                key={dayName}
                sx={{
                  py: 1,
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="caption"
                  fontWeight={600}
                  color="text.secondary"
                >
                  {dayName}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Calendar Grid */}
          <Box sx={{ p: 1 }}>
            {weeks.map((week, weekIndex) => (
              <Box
                key={weekIndex}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 0.5,
                }}
              >
                {week.map((date, dayIndex) => {
                  const isCurrentMonth = isSameMonth(date, monthStart);
                  const isCurrentDay = isToday(date);
                  const isSelected =
                    selectedDate && isSameDay(date, selectedDate);
                  const isPast = isBefore(date, new Date()) && !isCurrentDay;
                  const isOriginalDate = isSameDay(date, new Date(task.date));

                  return (
                    <Box
                      key={dayIndex}
                      onClick={() => !isPast && handleDateSelect(date)}
                      sx={{
                        aspectRatio: "1",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 1.5,
                        cursor: isPast ? "not-allowed" : "pointer",
                        transition: "all 0.2s",
                        position: "relative",
                        bgcolor: isSelected
                          ? primaryColor
                          : isCurrentDay
                            ? isDark
                              ? "rgba(45, 212, 168, 0.2)"
                              : "primary.lighter"
                            : "transparent",
                        color: isSelected
                          ? "white"
                          : isPast
                            ? "text.disabled"
                            : !isCurrentMonth
                              ? "text.disabled"
                              : "text.primary",
                        "&:hover": !isPast
                          ? {
                              bgcolor: isSelected
                                ? primaryColor
                                : isDark
                                  ? "rgba(255,255,255,0.05)"
                                  : "grey.100",
                            }
                          : {},
                        border: isOriginalDate ? 2 : 0,
                        borderColor: "warning.main",
                        borderStyle: "dashed",
                      }}
                    >
                      <Typography
                        variant="body2"
                        fontWeight={isSelected || isCurrentDay ? 700 : 500}
                      >
                        {format(date, "d")}
                      </Typography>
                      {isCurrentDay && !isSelected && (
                        <Box
                          sx={{
                            position: "absolute",
                            bottom: 4,
                            width: 4,
                            height: 4,
                            borderRadius: "50%",
                            bgcolor: primaryColor,
                          }}
                        />
                      )}
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Selected Date Preview */}
        {selectedDate && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "success.lighter",
              border: 1,
              borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "success.light",
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              Move to: {format(selectedDate, "EEEE, MMMM d, yyyy")}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!selectedDate}
          sx={{
            bgcolor: primaryColor,
            "&:hover": { bgcolor: isDark ? "#1fa88a" : "#0047b3" },
          }}
        >
          Reschedule
        </Button>
      </DialogActions>
    </Dialog>
  );
};
