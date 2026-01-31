"use client";

import React from "react";
import {
  Box,
  Typography,
  Slider,
  Chip,
  ToggleButtonGroup,
  ToggleButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  useTheme,
  alpha,
} from "@mui/material";
import {
  ExpandMore,
  AutoAwesome,
  Edit as EditIcon,
  School,
  AccessTime,
} from "@mui/icons-material";
import type { UsePlannerFormReturn } from "../../../hooks/usePlannerForm";
import type { QuestionMode } from "../../../types";
import { EXTENDED_EXAMS } from "../../../data/extendedMockData";

interface CoursesSectionProps {
  form: UsePlannerFormReturn;
}

const QUESTION_MODES: {
  value: QuestionMode;
  label: string;
  description: string;
}[] = [
  { value: "timed", label: "Timed", description: "Simulate exam conditions" },
  {
    value: "tutor",
    label: "Tutor",
    description: "See explanations after each",
  },
  { value: "untimed", label: "Untimed", description: "Learn at your own pace" },
];

export const CoursesSection: React.FC<CoursesSectionProps> = ({ form }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [expandedCerts, setExpandedCerts] = React.useState<string[]>([]);
  const [expandedCourses, setExpandedCourses] = React.useState<string[]>([]);

  const {
    state,
    estimatedTime,
    toggleDay,
    toggleCertification,
    toggleObjective,
    toggleSubObjective,
    selectAllInCertification,
    deselectAllInCertification,
    selectAllInObjective,
    deselectAllInObjective,
    setEstimationMode,
    setManualDuration,
    setQuestionMode,
  } = form;

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const toggleCertExpand = (certId: string) => {
    setExpandedCerts((prev) =>
      prev.includes(certId)
        ? prev.filter((id) => id !== certId)
        : [...prev, certId]
    );
  };

  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  // Check selection states for a certification
  const getCertSelectionState = (certId: string) => {
    const cert = EXTENDED_EXAMS.flatMap((e) => e.certifications).find(
      (c) => c.id === certId
    );
    if (!cert) return { full: false, partial: false };

    const allCourseIds = cert.courses.map((c) => c.id);
    const selectedCourseIds = state.selectedObjectives.filter((id) =>
      allCourseIds.includes(id)
    );

    return {
      full:
        selectedCourseIds.length === allCourseIds.length &&
        allCourseIds.length > 0,
      partial:
        selectedCourseIds.length > 0 &&
        selectedCourseIds.length < allCourseIds.length,
    };
  };

  // Check selection states for a course/objective
  const getCourseSelectionState = (courseId: string) => {
    const course = EXTENDED_EXAMS.flatMap((e) => e.certifications)
      .flatMap((c) => c.courses)
      .find((c) => c.id === courseId);
    if (!course) return { full: false, partial: false };

    const allSubIds = course.subObjectives.map((s) => s.id);
    const selectedSubIds = state.selectedSubObjectives.filter((id) =>
      allSubIds.includes(id)
    );

    return {
      full: selectedSubIds.length === allSubIds.length && allSubIds.length > 0,
      partial:
        selectedSubIds.length > 0 && selectedSubIds.length < allSubIds.length,
    };
  };

  return (
    <Box>
      {/* Mode Selection */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
          Mode
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 1.5,
          }}
        >
          {QUESTION_MODES.map((mode) => (
            <Box
              key={mode.value}
              onClick={() => setQuestionMode(mode.value)}
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: 2,
                borderColor:
                  state.questionMode === mode.value
                    ? isDark
                      ? "#2dd4a8"
                      : "primary.main"
                    : "divider",
                bgcolor:
                  state.questionMode === mode.value
                    ? isDark
                      ? "rgba(45, 212, 168, 0.1)"
                      : "primary.lighter"
                    : "transparent",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": {
                  borderColor: isDark ? "#2dd4a8" : "primary.main",
                },
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                {mode.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {mode.description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Estimation Mode Toggle */}
      <Box sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography variant="subtitle2" fontWeight={600}>
            Time Estimation
          </Typography>
          <ToggleButtonGroup
            value={state.estimationMode}
            exclusive
            onChange={(_, value) => value && setEstimationMode(value)}
            size="small"
          >
            <ToggleButton
              value="smart"
              sx={{
                px: 2,
                py: 0.5,
                textTransform: "none",
                gap: 0.5,
                "&.Mui-selected": {
                  bgcolor: isDark
                    ? "rgba(45, 212, 168, 0.2)"
                    : "primary.lighter",
                  color: isDark ? "#2dd4a8" : "primary.main",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.3)"
                      : "primary.light",
                  },
                },
              }}
            >
              <AutoAwesome sx={{ fontSize: 16 }} />
              Smart
            </ToggleButton>
            <ToggleButton
              value="manual"
              sx={{
                px: 2,
                py: 0.5,
                textTransform: "none",
                gap: 0.5,
                "&.Mui-selected": {
                  bgcolor: isDark
                    ? "rgba(45, 212, 168, 0.2)"
                    : "primary.lighter",
                  color: isDark ? "#2dd4a8" : "primary.main",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.3)"
                      : "primary.light",
                  },
                },
              }}
            >
              <EditIcon sx={{ fontSize: 16 }} />
              Manual
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {state.estimationMode === "manual" ? (
          <Box sx={{ px: 1 }}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="caption" color="text.secondary">
                Duration
              </Typography>
              <Chip
                label={formatTime(state.manualDuration)}
                color="info"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>
            <Slider
              value={state.manualDuration}
              onChange={(_, value) => setManualDuration(value as number)}
              min={15}
              max={480}
              step={15}
              marks={[
                { value: 15, label: "15m" },
                { value: 240, label: "4h" },
                { value: 480, label: "8h" },
              ]}
              sx={{
                "& .MuiSlider-track": {
                  bgcolor: isDark ? "#2dd4a8" : "primary.main",
                },
                "& .MuiSlider-thumb": {
                  bgcolor: isDark ? "#2dd4a8" : "primary.main",
                },
              }}
            />
          </Box>
        ) : (
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "primary.lighter",
              border: 1,
              borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "primary.light",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <AccessTime sx={{ color: isDark ? "#2dd4a8" : "primary.main" }} />
              <Box>
                <Typography variant="body2" fontWeight={600}>
                  Estimated Duration
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Based on {state.selectedSubObjectives.length} sub-objectives
                  selected
                </Typography>
              </Box>
            </Box>
            <Chip
              label={formatTime(estimatedTime)}
              color="primary"
              sx={{ fontWeight: 700, fontSize: 14 }}
            />
          </Box>
        )}
      </Box>

      {/* Certifications and Objectives */}
      <Box>
        <Typography
          variant="subtitle2"
          fontWeight={600}
          sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}
        >
          <School sx={{ fontSize: 18 }} />
          Certifications and Objectives
        </Typography>

        <Box sx={{ maxHeight: 400, overflow: "auto", pr: 1 }}>
          {EXTENDED_EXAMS.map((exam) => (
            <Box key={exam.id} sx={{ mb: 2 }}>
              {/* Day Header */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 1,
                  pb: 0.5,
                  borderBottom: 2,
                  borderColor: isDark ? "#2dd4a8" : "primary.main",
                }}
              >
                <Checkbox
                  checked={state.selectedDays.includes(exam.id)}
                  onChange={() => toggleDay(exam.id)}
                  size="small"
                  sx={{
                    color: isDark ? "#2dd4a8" : "primary.main",
                    "&.Mui-checked": {
                      color: isDark ? "#2dd4a8" : "primary.main",
                    },
                  }}
                />
                <Typography variant="subtitle1" fontWeight={700}>
                  {exam.name}
                </Typography>
              </Box>

              {/* Certifications */}
              {state.selectedDays.includes(exam.id) &&
                exam.certifications.map((cert) => {
                  const certState = getCertSelectionState(cert.id);

                  return (
                    <Accordion
                      key={cert.id}
                      expanded={expandedCerts.includes(cert.id)}
                      onChange={() => toggleCertExpand(cert.id)}
                      sx={{
                        mb: 1,
                        borderRadius: "8px !important",
                        "&:before": { display: "none" },
                        border: 1,
                        borderColor: certState.full
                          ? cert.color
                          : certState.partial
                            ? "warning.main"
                            : "divider",
                        bgcolor: certState.full
                          ? alpha(cert.color, 0.08)
                          : "transparent",
                        overflow: "hidden",
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMore />}
                        sx={{ px: 2 }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            width: "100%",
                            pr: 2,
                          }}
                        >
                          <Checkbox
                            checked={certState.full}
                            indeterminate={certState.partial}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (certState.full) {
                                deselectAllInCertification(cert.id);
                              } else {
                                // First ensure certification is in selected list
                                if (
                                  !state.selectedCertifications.includes(
                                    cert.id
                                  )
                                ) {
                                  toggleCertification(cert.id);
                                }
                                selectAllInCertification(cert.id);
                              }
                            }}
                            onClick={(e) => e.stopPropagation()}
                            size="small"
                            sx={{
                              color: cert.color,
                              "&.Mui-checked": { color: cert.color },
                              "&.MuiCheckbox-indeterminate": {
                                color: cert.color,
                              },
                            }}
                          />
                          <Box
                            sx={{
                              width: 4,
                              height: 20,
                              borderRadius: 0.5,
                              bgcolor: cert.color,
                            }}
                          />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" fontWeight={600}>
                              {cert.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {cert.courses.length} objectives
                            </Typography>
                          </Box>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails sx={{ pt: 0, pb: 2, px: 2 }}>
                        {/* Courses/Objectives */}
                        {cert.courses.map((course) => {
                          const courseState = getCourseSelectionState(
                            course.id
                          );

                          return (
                            <Accordion
                              key={course.id}
                              expanded={expandedCourses.includes(course.id)}
                              onChange={() => toggleCourseExpand(course.id)}
                              sx={{
                                mb: 0.5,
                                borderRadius: "6px !important",
                                "&:before": { display: "none" },
                                border: 1,
                                borderColor: courseState.full
                                  ? cert.color
                                  : courseState.partial
                                    ? "warning.main"
                                    : alpha(cert.color, 0.2),
                                bgcolor: courseState.full
                                  ? alpha(cert.color, 0.05)
                                  : "transparent",
                                boxShadow: "none",
                              }}
                            >
                              <AccordionSummary
                                expandIcon={
                                  <ExpandMore sx={{ fontSize: 18 }} />
                                }
                                sx={{ minHeight: 40, px: 1.5 }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    width: "100%",
                                    pr: 1,
                                  }}
                                >
                                  <Checkbox
                                    checked={courseState.full}
                                    indeterminate={courseState.partial}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      if (
                                        !state.selectedCertifications.includes(
                                          cert.id
                                        )
                                      ) {
                                        toggleCertification(cert.id);
                                      }
                                      if (
                                        !state.selectedObjectives.includes(
                                          course.id
                                        )
                                      ) {
                                        toggleObjective(course.id);
                                      }
                                      if (courseState.full) {
                                        deselectAllInObjective(course.id);
                                      } else {
                                        selectAllInObjective(course.id);
                                      }
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    size="small"
                                    sx={{
                                      p: 0,
                                      color: cert.color,
                                      "&.Mui-checked": { color: cert.color },
                                      "&.MuiCheckbox-indeterminate": {
                                        color: cert.color,
                                      },
                                    }}
                                  />
                                  <Typography
                                    variant="caption"
                                    sx={{ flex: 1, fontWeight: 500 }}
                                  >
                                    {course.name}
                                  </Typography>
                                  <Chip
                                    label={`${course.subObjectives.length} sub`}
                                    size="small"
                                    sx={{
                                      height: 18,
                                      fontSize: 10,
                                      bgcolor: isDark
                                        ? "rgba(255,255,255,0.1)"
                                        : "grey.100",
                                    }}
                                  />
                                </Box>
                              </AccordionSummary>
                              <AccordionDetails
                                sx={{ pt: 0, pb: 1.5, px: 1.5 }}
                              >
                                {/* Sub-Objectives */}
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 0.75,
                                  }}
                                >
                                  {course.subObjectives.map((sub) => {
                                    const isSelected =
                                      state.selectedSubObjectives.includes(
                                        sub.id
                                      );

                                    return (
                                      <Chip
                                        key={sub.id}
                                        label={`${sub.name} (${sub.estimatedMinutes}m)`}
                                        size="small"
                                        onClick={() => {
                                          // Ensure parent selections
                                          if (
                                            !state.selectedCertifications.includes(
                                              cert.id
                                            )
                                          ) {
                                            toggleCertification(cert.id);
                                          }
                                          if (
                                            !state.selectedObjectives.includes(
                                              course.id
                                            )
                                          ) {
                                            toggleObjective(course.id);
                                          }
                                          toggleSubObjective(sub.id);
                                        }}
                                        sx={{
                                          height: 24,
                                          fontSize: 11,
                                          fontWeight: isSelected ? 600 : 400,
                                          bgcolor: isSelected
                                            ? alpha(cert.color, 0.2)
                                            : isDark
                                              ? "rgba(255,255,255,0.05)"
                                              : "grey.50",
                                          color: isSelected
                                            ? cert.color
                                            : "text.primary",
                                          border: 1,
                                          borderColor: isSelected
                                            ? cert.color
                                            : "transparent",
                                          cursor: "pointer",
                                          transition: "all 0.2s",
                                          "&:hover": {
                                            bgcolor: alpha(
                                              cert.color,
                                              isSelected ? 0.3 : 0.1
                                            ),
                                          },
                                        }}
                                      />
                                    );
                                  })}
                                </Box>
                              </AccordionDetails>
                            </Accordion>
                          );
                        })}
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default CoursesSection;
