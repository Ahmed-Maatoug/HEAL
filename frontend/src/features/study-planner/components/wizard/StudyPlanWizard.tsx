"use client";

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  LinearProgress,
  Typography,
  IconButton,
  useTheme,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Close as X,
} from "@mui/icons-material";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { WIZARD_STEPS } from "../../data/mockData";
import { PlanTypeStep } from "./PlanTypeStep";
import { DatesStep } from "./DatesStep";
import { PacingStep } from "./PacingStep";
import { AvailabilityStep } from "./AvailabilityStep";

export const StudyPlanWizard: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {
    wizard,
    closeWizard,
    nextWizardStep,
    prevWizardStep,
    generatePlan,
    setWizardStep,
  } = useStudyPlannerStore();

  const currentStep = wizard.currentStep;
  const progress = (currentStep / WIZARD_STEPS.length) * 100;

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        return wizard.planType !== null;
      case 2:
        return wizard.startDate !== null && wizard.endDate !== null;
      case 3:
        return true; // Pacing always has defaults
      case 4:
        return Object.values(wizard.weeklySchedule).some(
          (day) => day.isAvailable
        );
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < WIZARD_STEPS.length) {
      nextWizardStep();
    }
  };

  const handleComplete = () => {
    generatePlan();
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <PlanTypeStep />;
      case 2:
        return <DatesStep />;
      case 3:
        return <PacingStep />;
      case 4:
        return <AvailabilityStep />;
      default:
        return null;
    }
  };

  return (
    <Dialog
      open={wizard.isOpen}
      onClose={closeWizard}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          maxHeight: "90vh",
          borderRadius: 3,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          bgcolor: isDark ? "rgba(13, 61, 45, 0.98)" : "background.paper",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          pb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Create Your Study Plan
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Step {currentStep} of {WIZARD_STEPS.length}:{" "}
              {WIZARD_STEPS[currentStep - 1]?.title}
            </Typography>
          </Box>
          <IconButton onClick={closeWizard} size="small">
            <X />
          </IconButton>
        </Box>

        {/* Progress Bar */}
        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Box>

        {/* Step Indicators */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mt: 2,
            gap: 1,
          }}
        >
          {WIZARD_STEPS.map((step, index) => {
            const isActive = index + 1 === currentStep;
            const isCompleted = index + 1 < currentStep;
            const isDisabled = index + 1 > currentStep;

            return (
              <Button
                key={step.id}
                onClick={() => isCompleted && setWizardStep(index + 1)}
                disabled={isDisabled}
                sx={{
                  flex: 1,
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  bgcolor: isActive
                    ? isDark
                      ? "#2dd4a8"
                      : "#0056D2"
                    : isCompleted
                      ? isDark
                        ? "rgba(16, 185, 129, 0.2)"
                        : "#d1fae5"
                      : isDark
                        ? "rgba(255,255,255,0.05)"
                        : "grey.100",
                  color: isActive
                    ? "white"
                    : isCompleted
                      ? isDark
                        ? "#34d399"
                        : "#059669"
                      : "text.disabled",
                  "&:hover": {
                    bgcolor: isCompleted
                      ? isDark
                        ? "rgba(16, 185, 129, 0.3)"
                        : "#a7f3d0"
                      : undefined,
                  },
                  "&.Mui-disabled": {
                    color: "text.disabled",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mr: 1,
                    bgcolor: isActive
                      ? "white"
                      : isCompleted
                        ? isDark
                          ? "#10b981"
                          : "#10b981"
                        : isDark
                          ? "rgba(255,255,255,0.1)"
                          : "grey.300",
                    color: isActive
                      ? isDark
                        ? "#2dd4a8"
                        : "#0056D2"
                      : isCompleted
                        ? "white"
                        : "grey.500",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {isCompleted ? <Check sx={{ fontSize: 14 }} /> : step.id}
                </Box>
                <Typography
                  variant="caption"
                  fontWeight={600}
                  sx={{ display: { xs: "none", sm: "block" } }}
                >
                  {step.title}
                </Typography>
              </Button>
            );
          })}
        </Box>
      </DialogTitle>

      {/* Content */}
      <DialogContent
        sx={{
          flex: 1,
          overflow: "auto",
          p: 3,
          bgcolor: isDark ? "rgba(255,255,255,0.02)" : "grey.50",
        }}
      >
        {renderStepContent()}
      </DialogContent>

      {/* Footer */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: 1,
          borderColor: "divider",
          justifyContent: "space-between",
        }}
      >
        <Button
          variant="outlined"
          onClick={prevWizardStep}
          disabled={currentStep === 1}
          startIcon={<ChevronLeft />}
          sx={{ textTransform: "none" }}
        >
          Back
        </Button>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button onClick={closeWizard} sx={{ textTransform: "none" }}>
            Cancel
          </Button>

          {currentStep < WIZARD_STEPS.length ? (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!canProceed()}
              endIcon={<ChevronRight />}
              sx={{
                textTransform: "none",
                bgcolor: isDark ? "#2dd4a8" : "#0f9d7a",
                "&:hover": { bgcolor: isDark ? "#1fa88a" : "#0d8a6b" },
              }}
            >
              Continue
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              onClick={handleComplete}
              disabled={!canProceed()}
              startIcon={<Check />}
              sx={{ textTransform: "none" }}
            >
              Generate Plan
            </Button>
          )}
        </Box>
      </DialogActions>
    </Dialog>
  );
};
