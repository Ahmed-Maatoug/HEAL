"use client";

import React from "react";
import {
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Chip,
  useTheme,
  alpha,
} from "@mui/material";
import { ListAlt, School, Quiz, QuestionAnswer } from "@mui/icons-material";
import type { UsePlannerFormReturn } from "../../../hooks/usePlannerForm";
import type { QuestionType } from "../../../types/planner-form";
import { CascadeSelector } from "./CascadeSelector";
import { MiniQBank } from "./MiniQBank";
import {
  EXTENDED_EXAMS,
  UNIVERSITIES,
  YEARS,
  getCertificationsByDays,
  getCoursesByCertifications,
  MOCK_EXAMS,
} from "../../../data/extendedMockData";

interface QuestionsSectionProps {
  form: UsePlannerFormReturn;
}

const QUESTION_TYPES: {
  value: QuestionType;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "objective-series",
    label: "Objective Series",
    icon: <ListAlt sx={{ fontSize: 18 }} />,
  },
  {
    value: "certification-series",
    label: "Certification Series",
    icon: <School sx={{ fontSize: 18 }} />,
  },
  {
    value: "mock-exams",
    label: "Mock Exams",
    icon: <Quiz sx={{ fontSize: 18 }} />,
  },
  {
    value: "qbank",
    label: "QBank",
    icon: <QuestionAnswer sx={{ fontSize: 18 }} />,
  },
];

export const QuestionsSection: React.FC<QuestionsSectionProps> = ({ form }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {
    state,
    setQuestionType,
    updateObjectiveSeries,
    updateCertificationSeries,
    updateMockExam,
  } = form;

  // Helper to toggle item in array
  const toggleInArray = <T,>(array: T[], item: T): T[] => {
    return array.includes(item)
      ? array.filter((i) => i !== item)
      : [...array, item];
  };

  // ============================================
  // Objective Series Cascade Logic
  // ============================================

  const objSeriesDays = EXTENDED_EXAMS.map((e) => ({
    id: e.id,
    name: e.name,
    count: e.certifications.length,
  }));

  const objSeriesCertifications = getCertificationsByDays(
    state.objectiveSeriesSelection.days
  ).map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    count: c.courses.length,
  }));

  const objSeriesObjectives = getCoursesByCertifications(
    state.objectiveSeriesSelection.certifications
  ).map((c) => ({
    id: c.course.id,
    name: c.course.name,
    color: c.certificationColor,
    count: c.course.objectivesCount,
  }));

  const objSeriesUniversities = UNIVERSITIES.map((u) => ({
    id: u.id,
    name: u.name,
  }));

  const objSeriesYears = YEARS.map((y) => ({
    id: y.toString(),
    name: y.toString(),
  }));

  // ============================================
  // Certification Series Cascade Logic
  // ============================================

  const certSeriesDays = EXTENDED_EXAMS.map((e) => ({
    id: e.id,
    name: e.name,
    count: e.certifications.length,
  }));

  const certSeriesCertifications = getCertificationsByDays(
    state.certificationSeriesSelection.days
  ).map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
  }));

  const certSeriesDifficulty = [
    { id: "easy", name: "Easy", color: "#10B981" },
    { id: "medium", name: "Medium", color: "#F59E0B" },
    { id: "hard", name: "Hard", color: "#EF4444" },
  ];

  // ============================================
  // Mock Exams Logic
  // ============================================

  const mockExamTypes = [
    {
      id: "practice",
      name: "Practice Exams",
      count: MOCK_EXAMS.practice.length,
    },
    {
      id: "simulation",
      name: "Full Simulations",
      count: MOCK_EXAMS.simulation.length,
    },
  ];

  const mockExamOptions =
    state.mockExamSelection.examType === "practice"
      ? MOCK_EXAMS.practice.map((e) => ({
          id: e.id,
          name: e.name,
          count: e.questionCount,
        }))
      : state.mockExamSelection.examType === "simulation"
        ? MOCK_EXAMS.simulation.map((e) => ({
            id: e.id,
            name: e.name,
            count: e.questionCount,
          }))
        : [];

  return (
    <Box>
      {/* Question Type Selector */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
          Question Types
        </Typography>
        <ToggleButtonGroup
          value={state.questionType}
          exclusive
          onChange={(_, value) => value && setQuestionType(value)}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            "& .MuiToggleButtonGroup-grouped": {
              border: "1px solid",
              borderColor: "divider",
              borderRadius: "8px !important",
              m: 0,
            },
          }}
        >
          {QUESTION_TYPES.map((type) => (
            <ToggleButton
              key={type.value}
              value={type.value}
              sx={{
                px: 2,
                py: 1,
                gap: 1,
                textTransform: "none",
                fontWeight: 600,
                flex: 1,
                minWidth: 140,
                "&.Mui-selected": {
                  bgcolor: isDark
                    ? "rgba(45, 212, 168, 0.2)"
                    : "primary.lighter",
                  color: isDark ? "#2dd4a8" : "primary.main",
                  borderColor: isDark ? "#2dd4a8" : "primary.main",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.3)"
                      : "primary.light",
                  },
                },
              }}
            >
              {type.icon}
              {type.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {/* Objective Series - 5 Level Cascade */}
      {state.questionType === "objective-series" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Level 1: Days */}
          <CascadeSelector
            level={1}
            label="Step 1: Select Day(s)"
            options={objSeriesDays}
            selected={state.objectiveSeriesSelection.days}
            onToggle={(id) =>
              updateObjectiveSeries({
                days: toggleInArray(state.objectiveSeriesSelection.days, id),
                // Preserve all downstream selections
              })
            }
            onSelectAll={() =>
              updateObjectiveSeries({
                days: objSeriesDays.map((d) => d.id),
              })
            }
            onDeselectAll={() =>
              updateObjectiveSeries({
                days: [],
                // Preserve downstream selections
              })
            }
          />

          {/* Level 2: Certifications */}
          <CascadeSelector
            level={2}
            label="Step 2: Select Certification(s)"
            options={objSeriesCertifications}
            selected={state.objectiveSeriesSelection.certifications}
            onToggle={(id) =>
              updateObjectiveSeries({
                certifications: toggleInArray(
                  state.objectiveSeriesSelection.certifications,
                  id
                ),
                // Preserve objectives selection
              })
            }
            onSelectAll={() =>
              updateObjectiveSeries({
                certifications: objSeriesCertifications.map((c) => c.id),
              })
            }
            onDeselectAll={() =>
              updateObjectiveSeries({
                certifications: [],
                // Preserve objectives selection
              })
            }
            disabled={state.objectiveSeriesSelection.days.length === 0}
          />

          {/* Level 3: Objectives */}
          <CascadeSelector
            level={3}
            label="Step 3: Select Objective(s)"
            options={objSeriesObjectives}
            selected={state.objectiveSeriesSelection.objectives}
            onToggle={(id) =>
              updateObjectiveSeries({
                objectives: toggleInArray(
                  state.objectiveSeriesSelection.objectives,
                  id
                ),
              })
            }
            onSelectAll={() =>
              updateObjectiveSeries({
                objectives: objSeriesObjectives.map((o) => o.id),
              })
            }
            onDeselectAll={() =>
              updateObjectiveSeries({
                objectives: [],
              })
            }
            disabled={
              state.objectiveSeriesSelection.certifications.length === 0
            }
          />

          {/* Level 4: Universities */}
          <CascadeSelector
            level={4}
            label="Step 4: Select University(ies)"
            options={objSeriesUniversities}
            selected={state.objectiveSeriesSelection.universities}
            onToggle={(id) =>
              updateObjectiveSeries({
                universities: toggleInArray(
                  state.objectiveSeriesSelection.universities,
                  id
                ),
              })
            }
            onSelectAll={() =>
              updateObjectiveSeries({
                universities: objSeriesUniversities.map((u) => u.id),
              })
            }
            onDeselectAll={() =>
              updateObjectiveSeries({
                universities: [],
              })
            }
            disabled={state.objectiveSeriesSelection.objectives.length === 0}
            showCounts={false}
          />

          {/* Level 5: Years */}
          <CascadeSelector
            level={5}
            label="Step 5: Select Year(s)"
            options={objSeriesYears}
            selected={state.objectiveSeriesSelection.years.map(String)}
            onToggle={(id) =>
              updateObjectiveSeries({
                years: toggleInArray(
                  state.objectiveSeriesSelection.years,
                  parseInt(id)
                ),
              })
            }
            onSelectAll={() =>
              updateObjectiveSeries({
                years: YEARS,
              })
            }
            onDeselectAll={() =>
              updateObjectiveSeries({
                years: [],
              })
            }
            disabled={state.objectiveSeriesSelection.universities.length === 0}
            showCounts={false}
          />

          {/* Summary */}
          {state.objectiveSeriesSelection.years.length > 0 && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "primary.lighter",
                border: 1,
                borderColor: isDark
                  ? "rgba(45, 212, 168, 0.3)"
                  : "primary.light",
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                Selection Summary
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {state.objectiveSeriesSelection.days.length} day(s),{" "}
                {state.objectiveSeriesSelection.certifications.length}{" "}
                certification(s),{" "}
                {state.objectiveSeriesSelection.objectives.length} objective(s),{" "}
                {state.objectiveSeriesSelection.universities.length}{" "}
                university(ies), {state.objectiveSeriesSelection.years.length}{" "}
                year(s)
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* Certification Series - 3 Level Cascade */}
      {state.questionType === "certification-series" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Level 1: Days */}
          <CascadeSelector
            level={1}
            label="Step 1: Select Day(s)"
            options={certSeriesDays}
            selected={state.certificationSeriesSelection.days}
            onToggle={(id) =>
              updateCertificationSeries({
                days: toggleInArray(
                  state.certificationSeriesSelection.days,
                  id
                ),
                // Preserve downstream selections
              })
            }
            onSelectAll={() =>
              updateCertificationSeries({
                days: certSeriesDays.map((d) => d.id),
              })
            }
            onDeselectAll={() =>
              updateCertificationSeries({
                days: [],
                // Preserve downstream selections
              })
            }
          />

          {/* Level 2: Certifications */}
          <CascadeSelector
            level={2}
            label="Step 2: Select Certification(s)"
            options={certSeriesCertifications}
            selected={state.certificationSeriesSelection.certifications}
            onToggle={(id) =>
              updateCertificationSeries({
                certifications: toggleInArray(
                  state.certificationSeriesSelection.certifications,
                  id
                ),
              })
            }
            onSelectAll={() =>
              updateCertificationSeries({
                certifications: certSeriesCertifications.map((c) => c.id),
              })
            }
            onDeselectAll={() =>
              updateCertificationSeries({
                certifications: [],
              })
            }
            disabled={state.certificationSeriesSelection.days.length === 0}
          />

          {/* Level 3: Difficulty */}
          <CascadeSelector
            level={3}
            label="Step 3: Select Difficulty"
            options={certSeriesDifficulty}
            selected={state.certificationSeriesSelection.difficulty}
            onToggle={(id) =>
              updateCertificationSeries({
                difficulty: toggleInArray(
                  state.certificationSeriesSelection.difficulty,
                  id as "easy" | "medium" | "hard"
                ),
              })
            }
            onSelectAll={() =>
              updateCertificationSeries({
                difficulty: ["easy", "medium", "hard"],
              })
            }
            onDeselectAll={() =>
              updateCertificationSeries({
                difficulty: [],
              })
            }
            disabled={
              state.certificationSeriesSelection.certifications.length === 0
            }
            showCounts={false}
          />
        </Box>
      )}

      {/* Mock Exams - 2 Level Cascade */}
      {state.questionType === "mock-exams" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Level 1: Exam Type */}
          <CascadeSelector
            level={1}
            label="Step 1: Select Exam Type"
            options={mockExamTypes}
            selected={
              state.mockExamSelection.examType
                ? [state.mockExamSelection.examType]
                : []
            }
            onToggle={(id) =>
              updateMockExam({
                examType: id as "practice" | "simulation",
                // Preserve exam selections when changing exam type
              })
            }
            showCounts={true}
          />

          {/* Level 2: Specific Exams */}
          <CascadeSelector
            level={2}
            label="Step 2: Select Exam(s)"
            options={mockExamOptions}
            selected={state.mockExamSelection.examIds}
            onToggle={(id) =>
              updateMockExam({
                examIds: toggleInArray(state.mockExamSelection.examIds, id),
              })
            }
            onSelectAll={() =>
              updateMockExam({
                examIds: mockExamOptions.map((e) => e.id),
              })
            }
            onDeselectAll={() =>
              updateMockExam({
                examIds: [],
              })
            }
            disabled={!state.mockExamSelection.examType}
          />
        </Box>
      )}

      {/* QBank - Mini QBank UI */}
      {state.questionType === "qbank" && <MiniQBank form={form} />}
    </Box>
  );
};

export default QuestionsSection;
