"use client";

import React from "react";
import {
  Box,
  Typography,
  Chip,
  Slider,
  TextField,
  Checkbox,
  Grid2 as Grid,
  useTheme,
  alpha,
  InputAdornment,
} from "@mui/material";
import { CheckCircle, Search, PlayArrow } from "@mui/icons-material";
import type { UsePlannerFormReturn } from "../../../hooks/usePlannerForm";
import type { QBankMode } from "../../../types/planner-form";
import {
  QBANK_SPECIALTIES,
  QBANK_SUBJECTS,
  QBANK_MODES,
  YEARS,
} from "../../../data/extendedMockData";

interface MiniQBankProps {
  form: UsePlannerFormReturn;
}

export const MiniQBank: React.FC<MiniQBankProps> = ({ form }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [searchQuery, setSearchQuery] = React.useState("");

  const { state, updateQBankFilters } = form;
  const { qbankFilters } = state;

  // Helper to toggle item in array
  const toggleInArray = <T,>(array: T[], item: T): T[] => {
    return array.includes(item)
      ? array.filter((i) => i !== item)
      : [...array, item];
  };

  // Filter subjects by search query
  const filteredSubjects = QBANK_SUBJECTS.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate estimated question count based on selections
  const estimatedQuestionCount = React.useMemo(() => {
    let total = 0;
    if (qbankFilters.specialties.length > 0) {
      QBANK_SPECIALTIES.forEach((s) => {
        if (qbankFilters.specialties.includes(s.id)) {
          total += s.count;
        }
      });
    }
    if (qbankFilters.subjects.length > 0) {
      filteredSubjects.forEach((s) => {
        if (qbankFilters.subjects.includes(s.name)) {
          total += s.count;
        }
      });
    }
    // Apply mode filter (rough estimate)
    const modeMultiplier = qbankFilters.modes.length / QBANK_MODES.length;
    // Apply year filter
    const yearMultiplier = qbankFilters.years.length / YEARS.length;

    return Math.min(
      Math.round(total * modeMultiplier * yearMultiplier) ||
        qbankFilters.questionCount,
      300
    );
  }, [qbankFilters, filteredSubjects]);

  return (
    <Box
      sx={{
        animation: "slideIn 0.4s ease-out",
        "@keyframes slideIn": {
          from: {
            opacity: 0,
            transform: "translateX(20px)",
          },
          to: {
            opacity: 1,
            transform: "translateX(0)",
          },
        },
      }}
    >
      {/* Mode Filters */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight={600}
          sx={{ mb: 1.5 }}
        >
          QUESTION MODE
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {QBANK_MODES.map((mode) => {
            const isSelected = qbankFilters.modes.includes(
              mode.id as QBankMode
            );
            return (
              <Chip
                key={mode.id}
                label={`${mode.label} (${mode.count})`}
                onClick={() =>
                  updateQBankFilters({
                    modes: toggleInArray(
                      qbankFilters.modes,
                      mode.id as QBankMode
                    ),
                  })
                }
                color={isSelected ? "primary" : "default"}
                variant={isSelected ? "filled" : "outlined"}
                size="small"
                sx={{
                  borderRadius: 1,
                  fontWeight: isSelected ? 600 : 400,
                  transition: "all 0.2s ease",
                  transform: isSelected ? "scale(1.02)" : "scale(1)",
                }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Exam Session */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight={600}
          sx={{ mb: 1.5 }}
        >
          EXAM SESSION
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          {[
            { id: "jour1", label: "Jour 1" },
            { id: "jour2", label: "Jour 2" },
          ].map((session) => {
            const isSelected = qbankFilters.examSession.includes(
              session.id as "jour1" | "jour2"
            );
            return (
              <Box
                key={session.id}
                onClick={() =>
                  updateQBankFilters({
                    examSession: toggleInArray(
                      qbankFilters.examSession,
                      session.id as "jour1" | "jour2"
                    ),
                  })
                }
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  px: 2,
                  py: 1,
                  borderRadius: 1.5,
                  cursor: "pointer",
                  border: 1,
                  borderColor: isSelected
                    ? isDark
                      ? "#2dd4a8"
                      : "primary.main"
                    : "divider",
                  bgcolor: isSelected
                    ? isDark
                      ? "rgba(45, 212, 168, 0.15)"
                      : "primary.lighter"
                    : "transparent",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    borderColor: isDark ? "#2dd4a8" : "primary.main",
                  },
                }}
              >
                <Checkbox
                  size="small"
                  checked={isSelected}
                  sx={{
                    p: 0,
                    color: isDark ? "#2dd4a8" : "primary.main",
                    "&.Mui-checked": {
                      color: isDark ? "#2dd4a8" : "primary.main",
                    },
                  }}
                />
                <Typography variant="body2" fontWeight={isSelected ? 600 : 400}>
                  {session.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Specialties Grid */}
      <Box sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontWeight={600}
          >
            SPECIALTY ({qbankFilters.specialties.length}/
            {QBANK_SPECIALTIES.length})
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: isDark ? "#2dd4a8" : "primary.main",
              cursor: "pointer",
              fontWeight: 600,
              "&:hover": { textDecoration: "underline" },
            }}
            onClick={() =>
              updateQBankFilters({
                specialties:
                  qbankFilters.specialties.length === QBANK_SPECIALTIES.length
                    ? []
                    : QBANK_SPECIALTIES.map((s) => s.id),
              })
            }
          >
            {qbankFilters.specialties.length === QBANK_SPECIALTIES.length
              ? "Deselect All"
              : "Select All"}
          </Typography>
        </Box>
        <Grid container spacing={1}>
          {QBANK_SPECIALTIES.map((spec) => {
            const isSelected = qbankFilters.specialties.includes(spec.id);
            return (
              <Grid size={{ xs: 6, sm: 4, md: 3 }} key={spec.id}>
                <Box
                  onClick={() =>
                    updateQBankFilters({
                      specialties: toggleInArray(
                        qbankFilters.specialties,
                        spec.id
                      ),
                    })
                  }
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 1,
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor: isSelected
                      ? isDark
                        ? "rgba(45, 212, 168, 0.15)"
                        : "primary.lighter"
                      : "transparent",
                    border: "1px solid",
                    borderColor: isSelected
                      ? isDark
                        ? "#2dd4a8"
                        : "primary.main"
                      : isDark
                        ? "rgba(255,255,255,0.05)"
                        : "divider",
                    transition: "all 0.2s",
                    "&:hover": {
                      borderColor: isDark ? "#2dd4a8" : "primary.main",
                      bgcolor: isSelected
                        ? isDark
                          ? "rgba(45, 212, 168, 0.2)"
                          : "primary.light"
                        : isDark
                          ? "rgba(45, 212, 168, 0.05)"
                          : "action.hover",
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{
                      fontWeight: isSelected ? 600 : 500,
                      flex: 1,
                      fontSize: "0.7rem",
                    }}
                  >
                    {spec.name}
                  </Typography>
                  <Chip
                    label={spec.count}
                    size="small"
                    sx={{
                      height: 16,
                      fontSize: 10,
                      borderRadius: 0.5,
                      bgcolor: isDark ? "rgba(255,255,255,0.1)" : "grey.100",
                    }}
                  />
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* Subjects with Search */}
      <Box sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontWeight={600}
          >
            SUBJECT ({qbankFilters.subjects.length}/{QBANK_SUBJECTS.length})
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: isDark ? "#2dd4a8" : "primary.main",
              cursor: "pointer",
              fontWeight: 600,
              "&:hover": { textDecoration: "underline" },
            }}
            onClick={() =>
              updateQBankFilters({
                subjects:
                  qbankFilters.subjects.length === QBANK_SUBJECTS.length
                    ? []
                    : QBANK_SUBJECTS.map((s) => s.name),
              })
            }
          >
            {qbankFilters.subjects.length === QBANK_SUBJECTS.length
              ? "Deselect All"
              : "Select All"}
          </Typography>
        </Box>

        {/* Search Input */}
        <TextField
          fullWidth
          size="small"
          placeholder="Search subjects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 18, color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            mb: 1.5,
            "& .MuiOutlinedInput-root": {
              bgcolor: isDark ? "rgba(255,255,255,0.05)" : "background.paper",
            },
          }}
        />

        <Box sx={{ maxHeight: 200, overflow: "auto", pr: 1 }}>
          <Grid container spacing={1}>
            {filteredSubjects.map((subject) => {
              const isSelected = qbankFilters.subjects.includes(subject.name);
              return (
                <Grid size={{ xs: 12, sm: 6 }} key={subject.name}>
                  <Box
                    onClick={() =>
                      updateQBankFilters({
                        subjects: toggleInArray(
                          qbankFilters.subjects,
                          subject.name
                        ),
                      })
                    }
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      p: 0.75,
                      borderRadius: 1,
                      cursor: "pointer",
                      bgcolor: isSelected
                        ? isDark
                          ? "rgba(45, 212, 168, 0.15)"
                          : "primary.lighter"
                        : "transparent",
                      border: "1px solid",
                      borderColor: isSelected
                        ? isDark
                          ? "#2dd4a8"
                          : "primary.main"
                        : "transparent",
                      transition: "all 0.2s",
                      "&:hover": {
                        bgcolor: isSelected
                          ? isDark
                            ? "rgba(45, 212, 168, 0.2)"
                            : "primary.light"
                          : isDark
                            ? "rgba(255,255,255,0.05)"
                            : "action.hover",
                      },
                    }}
                  >
                    <Checkbox
                      size="small"
                      checked={isSelected}
                      sx={{
                        p: 0,
                        color: isDark
                          ? "rgba(255,255,255,0.3)"
                          : "text.disabled",
                        "&.Mui-checked": {
                          color: isDark ? "#2dd4a8" : "primary.main",
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      noWrap
                      sx={{
                        flex: 1,
                        fontWeight: isSelected ? 600 : 400,
                        fontSize: "0.7rem",
                      }}
                    >
                      {subject.name}
                    </Typography>
                    <Chip
                      label={subject.count}
                      size="small"
                      sx={{
                        height: 16,
                        fontSize: 10,
                        borderRadius: 0.5,
                        bgcolor: isDark ? "rgba(255,255,255,0.1)" : "grey.100",
                      }}
                    />
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Box>

      {/* Year Selection */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight={600}
          sx={{ mb: 1.5 }}
        >
          YEAR
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {YEARS.map((year) => {
            const isSelected = qbankFilters.years.includes(year);
            return (
              <Chip
                key={year}
                label={year}
                onClick={() =>
                  updateQBankFilters({
                    years: toggleInArray(qbankFilters.years, year),
                  })
                }
                color={isSelected ? "primary" : "default"}
                variant={isSelected ? "filled" : "outlined"}
                size="small"
                sx={{
                  borderRadius: 1,
                  fontWeight: isSelected ? 600 : 400,
                  transition: "all 0.2s ease",
                }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Question Count Slider */}
      <Box
        sx={{
          p: 2,
          borderRadius: 2,
          bgcolor: isDark ? "rgba(45, 212, 168, 0.1)" : "primary.lighter",
          border: 1,
          borderColor: isDark ? "rgba(45, 212, 168, 0.3)" : "primary.light",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography variant="subtitle2" fontWeight={600}>
            NUMBER OF MCQs
          </Typography>
          <Chip
            label={qbankFilters.questionCount}
            color="primary"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Slider
            value={qbankFilters.questionCount}
            onChange={(_, value) =>
              updateQBankFilters({ questionCount: value as number })
            }
            min={10}
            max={300}
            step={10}
            sx={{
              flex: 1,
              "& .MuiSlider-track": {
                bgcolor: isDark ? "#2dd4a8" : "primary.main",
              },
              "& .MuiSlider-thumb": {
                bgcolor: isDark ? "#2dd4a8" : "primary.main",
              },
            }}
          />
          <TextField
            type="number"
            value={qbankFilters.questionCount}
            onChange={(e) =>
              updateQBankFilters({
                questionCount: Math.min(
                  300,
                  Math.max(10, Number(e.target.value))
                ),
              })
            }
            size="small"
            sx={{
              width: 80,
              "& .MuiInputBase-root": {
                height: 36,
                bgcolor: isDark ? "rgba(0,0,0,0.2)" : "background.paper",
              },
              "& .MuiInputBase-input": {
                textAlign: "center",
                fontWeight: 700,
              },
            }}
          />
        </Box>

        {/* Estimated Preview */}
        <Box
          sx={{
            mt: 2,
            pt: 2,
            borderTop: 1,
            borderColor: isDark ? "rgba(255,255,255,0.1)" : "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            ~ {estimatedQuestionCount} questions match your filters
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: isDark ? "#2dd4a8" : "primary.main",
            }}
          >
            <PlayArrow sx={{ fontSize: 16 }} />
            <Typography variant="caption" fontWeight={600}>
              Ready to generate
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default MiniQBank;
