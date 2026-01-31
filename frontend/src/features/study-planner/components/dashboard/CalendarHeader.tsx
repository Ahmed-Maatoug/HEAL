"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Box,
  Button,
  IconButton,
  Typography,
  Select,
  MenuItem,
  FormControl,
  useTheme,
  Popover,
  TextField,
  InputAdornment,
  Chip,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Add as Plus,
  CalendarToday as CalendarIcon,
  CalendarMonth as CalendarMonthIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isSameWeek,
  addMonths,
  subMonths,
  setMonth,
  setYear,
} from "date-fns";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import type { CalendarView, TaskStatus, TaskType } from "../../types";

// Month and Year data for wheel pickers
const MONTHS = [
  { value: 0, label: "January" },
  { value: 1, label: "February" },
  { value: 2, label: "March" },
  { value: 3, label: "April" },
  { value: 4, label: "May" },
  { value: 5, label: "June" },
  { value: 6, label: "July" },
  { value: 7, label: "August" },
  { value: 8, label: "September" },
  { value: 9, label: "October" },
  { value: 10, label: "November" },
  { value: 11, label: "December" },
];

// Years from 2020 to 2030
const YEARS = Array.from({ length: 11 }, (_, i) => ({
  value: 2020 + i,
  label: String(2020 + i),
}));

// Wheel Picker Component
interface WheelPickerProps {
  items: { value: number; label: string }[];
  selectedValue: number;
  onSelect: (value: number) => void;
  onClose: () => void;
  title: string;
  isDark: boolean;
}

const WheelPicker: React.FC<WheelPickerProps> = ({
  items,
  selectedValue,
  onSelect,
  onClose,
  title,
  isDark,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemHeight = 44;

  // Find selected index
  const selectedIndex = items.findIndex((item) => item.value === selectedValue);

  // Scroll to selected item on mount
  useEffect(() => {
    if (containerRef.current && selectedIndex >= 0) {
      const targetScroll =
        selectedIndex * itemHeight -
        containerRef.current.clientHeight / 2 +
        itemHeight / 2;
      containerRef.current.scrollTop = targetScroll;
    }
  }, [selectedIndex]);

  return (
    <Box
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        bgcolor: isDark ? "#1a2e29" : "background.paper",
        borderRadius: 2,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography fontWeight={600}>{title}</Typography>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Wheel Container */}
      <Box
        sx={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Selection Highlight */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: 16,
            right: 16,
            height: itemHeight,
            transform: "translateY(-50%)",
            bgcolor: isDark
              ? "rgba(45, 212, 168, 0.15)"
              : "rgba(15, 157, 122, 0.1)",
            borderRadius: 2,
            border: 1,
            borderColor: isDark
              ? "rgba(45, 212, 168, 0.3)"
              : "rgba(15, 157, 122, 0.2)",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />

        {/* Scroll Container */}
        <Box
          ref={containerRef}
          sx={{
            height: "100%",
            overflowY: "auto",
            scrollSnapType: "y mandatory",
            py: `calc(50% - ${itemHeight / 2}px)`,
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          }}
        >
          {items.map((item) => (
            <Box
              key={item.value}
              onClick={() => {
                onSelect(item.value);
                onClose();
              }}
              sx={{
                height: itemHeight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                scrollSnapAlign: "center",
                cursor: "pointer",
                color:
                  item.value === selectedValue
                    ? isDark
                      ? "#2dd4a8"
                      : "primary.main"
                    : "text.secondary",
                fontWeight: item.value === selectedValue ? 700 : 500,
                fontSize: item.value === selectedValue ? "1.25rem" : "1rem",
                transition: "all 0.2s",
                "&:hover": {
                  color: isDark ? "#2dd4a8" : "primary.main",
                },
              }}
            >
              {item.label}
            </Box>
          ))}
        </Box>

        {/* Fade gradients */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 60,
            background: `linear-gradient(to bottom, ${
              isDark ? "#1a2e29" : "white"
            }, transparent)`,
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 60,
            background: `linear-gradient(to top, ${
              isDark ? "#1a2e29" : "white"
            }, transparent)`,
            pointerEvents: "none",
          }}
        />
      </Box>
    </Box>
  );
};

export const CalendarHeader: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {
    dashboard,
    setView,
    navigateDate,
    goToToday,
    openTaskModal,
    setCurrentDate,
    setSearchQuery,
    setStatusFilter,
    setTypeFilter,
    clearFilters,
  } = useStudyPlannerStore();

  const { searchQuery, statusFilter, typeFilter } = dashboard;

  const [calendarAnchor, setCalendarAnchor] = useState<HTMLElement | null>(
    null
  );
  const [pickerMonth, setPickerMonth] = useState<Date>(dashboard.currentDate);
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const activeFiltersCount = [
    statusFilter !== "all",
    typeFilter !== "all",
  ].filter(Boolean).length;

  const handleOpenCalendar = (event: React.MouseEvent<HTMLElement>) => {
    setPickerMonth(dashboard.currentDate);
    setCalendarAnchor(event.currentTarget);
  };

  const handleCloseCalendar = () => {
    setCalendarAnchor(null);
  };

  const handleSelectDate = (date: Date) => {
    setCurrentDate(date);
    handleCloseCalendar();
  };

  const handleOpenFilter = (event: React.MouseEvent<HTMLElement>) => {
    setFilterAnchor(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchor(null);
  };

  const filterOpen = Boolean(filterAnchor);

  const getDateRangeLabel = (): string => {
    const { currentDate, view } = dashboard;

    switch (view) {
      case "day":
        return format(currentDate, "EEEE, MMMM d, yyyy");
      case "week": {
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
        return `${format(weekStart, "MMM d")} – ${format(weekEnd, "MMM d, yyyy")}`;
      }
      case "month":
        return format(currentDate, "MMMM yyyy");
      default:
        return "";
    }
  };

  // Generate calendar days for the picker - always 6 weeks (42 days) for consistent height
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(pickerMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    // Always show 6 weeks for consistent height
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 41); // 42 days = 6 weeks

    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [pickerMonth]);

  // Group days into weeks for week selection
  const calendarWeeks = useMemo(() => {
    const weeks: Date[][] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      weeks.push(calendarDays.slice(i, i + 7));
    }
    return weeks;
  }, [calendarDays]);

  const calendarOpen = Boolean(calendarAnchor);
  const isWeekView = dashboard.view === "week";

  // Check if a day is in the currently selected week
  const isInSelectedWeek = (day: Date) => {
    if (!isWeekView) return false;
    return isSameWeek(day, dashboard.currentDate, { weekStartsOn: 0 });
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        {/* Navigation */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => navigateDate("prev")}
            sx={{
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              width: 36,
              height: 36,
            }}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => navigateDate("next")}
            sx={{
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              width: 36,
              height: 36,
            }}
          >
            <ChevronRight />
          </IconButton>
        </Box>

        {/* Today Button */}
        <Button
          variant="outlined"
          size="small"
          onClick={goToToday}
          startIcon={<CalendarIcon />}
          sx={{ textTransform: "none" }}
        >
          Today
        </Button>

        {/* Calendar Picker Button */}
        <IconButton
          size="small"
          onClick={handleOpenCalendar}
          sx={{
            border: 1,
            borderColor: calendarOpen
              ? isDark
                ? "#2dd4a8"
                : "primary.main"
              : "divider",
            borderRadius: 1,
            width: 36,
            height: 36,
            bgcolor: calendarOpen
              ? isDark
                ? "rgba(45, 212, 168, 0.1)"
                : "primary.lighter"
              : "transparent",
            "&:hover": {
              borderColor: isDark ? "#2dd4a8" : "primary.main",
              bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "primary.lighter",
            },
          }}
        >
          <CalendarMonthIcon
            sx={{
              color: calendarOpen
                ? isDark
                  ? "#2dd4a8"
                  : "primary.main"
                : "inherit",
            }}
          />
        </IconButton>

        {/* Date Picker Popover */}
        <Popover
          open={calendarOpen}
          anchorEl={calendarAnchor}
          onClose={handleCloseCalendar}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
          sx={{ mt: 1 }}
          slotProps={{
            paper: {
              sx: {
                bgcolor: isDark ? "#1a2e29" : "background.paper",
                border: 1,
                borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "divider",
                borderRadius: 2,
                p: 2,
                width: 340, // Fixed width
                overflow: "hidden",
              },
            },
          }}
        >
          {/* Month Navigation */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <IconButton
              size="small"
              onClick={() => setPickerMonth(subMonths(pickerMonth, 1))}
            >
              <ChevronLeft />
            </IconButton>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              {/* Clickable Month */}
              <Typography
                variant="subtitle1"
                fontWeight={600}
                onClick={() => setShowMonthPicker(true)}
                sx={{
                  cursor: "pointer",
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  transition: "all 0.15s",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.15)"
                      : "action.hover",
                  },
                }}
              >
                {format(pickerMonth, "MMMM")}
              </Typography>
              {/* Clickable Year */}
              <Typography
                variant="subtitle1"
                fontWeight={600}
                onClick={() => setShowYearPicker(true)}
                sx={{
                  cursor: "pointer",
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  transition: "all 0.15s",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.15)"
                      : "action.hover",
                  },
                }}
              >
                {format(pickerMonth, "yyyy")}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => setPickerMonth(addMonths(pickerMonth, 1))}
            >
              <ChevronRight />
            </IconButton>
          </Box>

          {/* Month Wheel Picker */}
          {showMonthPicker && (
            <WheelPicker
              items={MONTHS}
              selectedValue={pickerMonth.getMonth()}
              onSelect={(month) => {
                setPickerMonth(setMonth(pickerMonth, month));
              }}
              onClose={() => setShowMonthPicker(false)}
              title="Select Month"
              isDark={isDark}
            />
          )}

          {/* Year Wheel Picker */}
          {showYearPicker && (
            <WheelPicker
              items={YEARS}
              selectedValue={pickerMonth.getFullYear()}
              onSelect={(year) => {
                setPickerMonth(setYear(pickerMonth, year));
              }}
              onClose={() => setShowYearPicker(false)}
              title="Select Year"
              isDark={isDark}
            />
          )}

          {/* Weekday Headers */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: 0.5,
              mb: 1,
            }}
          >
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <Typography
                key={day}
                variant="caption"
                sx={{
                  textAlign: "center",
                  color: "text.secondary",
                  fontWeight: 600,
                  py: 0.5,
                }}
              >
                {day}
              </Typography>
            ))}
          </Box>

          {/* Calendar Days - Row by week for week selection support */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
            {calendarWeeks.map((week, weekIndex) => {
              const weekHasSelectedDate = week.some((day) =>
                isSameWeek(day, dashboard.currentDate, { weekStartsOn: 0 })
              );

              return (
                <Box
                  key={weekIndex}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: 0.5,
                    borderRadius: isWeekView ? 2 : 0,
                    bgcolor:
                      isWeekView && weekHasSelectedDate
                        ? isDark
                          ? "rgba(45, 212, 168, 0.2)"
                          : "rgba(15, 157, 122, 0.12)"
                        : "transparent",
                    py: isWeekView ? 0.5 : 0,
                    px: isWeekView && weekHasSelectedDate ? 0.5 : 0,
                    border: isWeekView && weekHasSelectedDate ? 1 : 0,
                    borderColor: isDark
                      ? "rgba(45, 212, 168, 0.4)"
                      : "rgba(15, 157, 122, 0.3)",
                    transition: "all 0.15s",
                  }}
                >
                  {week.map((day) => {
                    const isCurrentMonth = isSameMonth(day, pickerMonth);
                    const isSelected = isSameDay(day, dashboard.currentDate);
                    const isToday = isSameDay(day, new Date());
                    const isInWeek = isInSelectedWeek(day);

                    return (
                      <Box
                        key={day.toISOString()}
                        onClick={() => handleSelectDate(day)}
                        sx={{
                          width: 40,
                          height: 40,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "50%",
                          cursor: "pointer",
                          mx: "auto",
                          bgcolor: isSelected
                            ? isDark
                              ? "#2dd4a8"
                              : "primary.main"
                            : isToday
                              ? isDark
                                ? "rgba(45, 212, 168, 0.3)"
                                : "primary.lighter"
                              : "transparent",
                          color: isSelected
                            ? isDark
                              ? "#0d1f1a"
                              : "#fff"
                            : isCurrentMonth
                              ? "text.primary"
                              : "text.disabled",
                          fontWeight:
                            isSelected || isToday || isInWeek ? 600 : 400,
                          border: isToday && !isSelected ? 2 : 0,
                          borderColor: isDark ? "#2dd4a8" : "primary.main",
                          transition: "all 0.15s",
                          "&:hover": {
                            bgcolor: isSelected
                              ? isDark
                                ? "#1fa88a"
                                : "primary.dark"
                              : isDark
                                ? "rgba(45, 212, 168, 0.2)"
                                : "action.hover",
                          },
                        }}
                      >
                        <Typography variant="body2" sx={{ fontSize: 14 }}>
                          {format(day, "d")}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              );
            })}
          </Box>

          {/* Quick Actions */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              mt: 2,
              pt: 2,
              borderTop: 1,
              borderColor: "divider",
            }}
          >
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                setCurrentDate(new Date());
                handleCloseCalendar();
              }}
              sx={{ flex: 1, textTransform: "none" }}
            >
              Today
            </Button>
          </Box>
        </Popover>

        {/* Date Range Label */}
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {getDateRangeLabel()}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        {/* Search Input */}
        <TextField
          size="small"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 20, color: "text.secondary" }} />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setSearchQuery("")}
                  sx={{ p: 0.5 }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            width: 240,
            "& .MuiOutlinedInput-root": {
              bgcolor: isDark ? "rgba(255,255,255,0.05)" : "background.paper",
            },
          }}
        />

        {/* Filter Button */}
        <IconButton
          size="small"
          onClick={handleOpenFilter}
          sx={{
            border: 1,
            borderColor:
              filterOpen || activeFiltersCount > 0
                ? isDark
                  ? "#2dd4a8"
                  : "primary.main"
                : "divider",
            borderRadius: 1,
            width: 40,
            height: 40,
            position: "relative",
            bgcolor:
              filterOpen || activeFiltersCount > 0
                ? isDark
                  ? "rgba(45, 212, 168, 0.1)"
                  : "primary.lighter"
                : "transparent",
            "&:hover": {
              borderColor: isDark ? "#2dd4a8" : "primary.main",
              bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "primary.lighter",
            },
          }}
        >
          <FilterIcon
            sx={{
              fontSize: 20,
              color:
                filterOpen || activeFiltersCount > 0
                  ? isDark
                    ? "#2dd4a8"
                    : "primary.main"
                  : "inherit",
            }}
          />
          {activeFiltersCount > 0 && (
            <Box
              sx={{
                position: "absolute",
                top: -4,
                right: -4,
                bgcolor: "error.main",
                color: "white",
                borderRadius: "50%",
                width: 18,
                height: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              {activeFiltersCount}
            </Box>
          )}
        </IconButton>

        {/* Filter Popover */}
        <Popover
          open={filterOpen}
          anchorEl={filterAnchor}
          onClose={handleCloseFilter}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          sx={{ mt: 1 }}
          slotProps={{
            paper: {
              sx: {
                bgcolor: isDark ? "#1a2e29" : "background.paper",
                border: 1,
                borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "divider",
                borderRadius: 2,
                p: 2,
                width: 280,
              },
            },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="subtitle2" fontWeight={600}>
                Filters
              </Typography>
              {activeFiltersCount > 0 && (
                <Button
                  size="small"
                  onClick={() => {
                    clearFilters();
                    handleCloseFilter();
                  }}
                  sx={{ textTransform: "none", fontSize: 12 }}
                >
                  Clear All
                </Button>
              )}
            </Box>

            {/* Status Filter */}
            <FormControl fullWidth size="small">
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 0.5 }}
              >
                Status
              </Typography>
              <Select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as TaskStatus | "all")
                }
              >
                <MenuItem value="all">All Statuses</MenuItem>
                <MenuItem value="scheduled">Scheduled</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="skipped">Skipped</MenuItem>
                <MenuItem value="overdue">Overdue</MenuItem>
              </Select>
            </FormControl>

            {/* Type Filter */}
            <FormControl fullWidth size="small">
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 0.5 }}
              >
                Task Type
              </Typography>
              <Select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as TaskType | "all")
                }
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="questions">Questions</MenuItem>
                <MenuItem value="flashcards">Flashcards</MenuItem>
                <MenuItem value="video">Video</MenuItem>
                <MenuItem value="focus-time">Focus Time</MenuItem>
                <MenuItem value="custom">Custom</MenuItem>
              </Select>
            </FormControl>

            {/* Active Filters */}
            {activeFiltersCount > 0 && (
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 1, display: "block" }}
                >
                  Active Filters
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {statusFilter !== "all" && (
                    <Chip
                      label={`Status: ${statusFilter}`}
                      size="small"
                      onDelete={() => setStatusFilter("all")}
                      sx={{ textTransform: "capitalize" }}
                    />
                  )}
                  {typeFilter !== "all" && (
                    <Chip
                      label={`Type: ${typeFilter}`}
                      size="small"
                      onDelete={() => setTypeFilter("all")}
                      sx={{ textTransform: "capitalize" }}
                    />
                  )}
                </Box>
              </Box>
            )}
          </Box>
        </Popover>

        {/* View Selector */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <Select
            value={dashboard.view}
            onChange={(e) => setView(e.target.value as CalendarView)}
          >
            <MenuItem value="day">Day</MenuItem>
            <MenuItem value="week">Week</MenuItem>
            <MenuItem value="month">Month</MenuItem>
          </Select>
        </FormControl>

        {/* Add Task Button */}
        <Button
          variant="contained"
          startIcon={<Plus />}
          onClick={() => openTaskModal("create")}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            bgcolor: isDark ? "#2dd4a8" : "#0f9d7a",
            "&:hover": { bgcolor: isDark ? "#1fa88a" : "#0d8a6b" },
          }}
        >
          Add Task
        </Button>
      </Box>
    </Box>
  );
};
