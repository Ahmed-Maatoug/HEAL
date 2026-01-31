"use client";

import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  useTheme,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import AssignmentIcon from "@mui/icons-material/Assignment";
import type { AnalyticsCategory } from "@/types/analytics";

interface AnalyticsCategorySelectorProps {
  selectedCategory: AnalyticsCategory;
  onCategoryChange: (category: AnalyticsCategory) => void;
}

const CATEGORY_CONFIG: Record<
  AnalyticsCategory,
  { label: string; labelFr: string; icon: React.ReactNode; color: string }
> = {
  courses_qcm: {
    label: "Courses",
    labelFr: "Courses",
    icon: <SchoolIcon />,
    color: "#3b82f6",
  },
  objective_series: {
    label: "Objective Series",
    labelFr: "Objective Series",
    icon: <TrackChangesIcon />,
    color: "#f59e0b",
  },
  certif_series: {
    label: "Certification Series",
    labelFr: "Certification Series",
    icon: <WorkspacePremiumIcon />,
    color: "#8b5cf6",
  },
  mock_exams: {
    label: "Mock Exams",
    labelFr: "Mock Exams",
    icon: <AssignmentIcon />,
    color: "#22c55e",
  },
};

export function AnalyticsCategorySelector({
  selectedCategory,
  onCategoryChange,
}: AnalyticsCategorySelectorProps) {
  const theme = useTheme();

  const handleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newCategory: AnalyticsCategory | null
  ) => {
    if (newCategory !== null) {
      onCategoryChange(newCategory);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        mb: 3,
      }}
    >
      <ToggleButtonGroup
        value={selectedCategory}
        exclusive
        onChange={handleChange}
        aria-label="analytics category"
        sx={{
          backgroundColor: theme.palette.heal.surface,
          borderRadius: 3,
          padding: 0.5,
          border: `1px solid ${theme.palette.heal.border}`,
          "& .MuiToggleButtonGroup-grouped": {
            border: 0,
            borderRadius: "12px !important",
            mx: 0.5,
            "&:not(:first-of-type)": {
              borderRadius: "12px !important",
            },
            "&:first-of-type": {
              borderRadius: "12px !important",
            },
          },
        }}
      >
        {(Object.keys(CATEGORY_CONFIG) as AnalyticsCategory[]).map(
          (category) => {
            const config = CATEGORY_CONFIG[category];
            const isSelected = selectedCategory === category;

            return (
              <Tooltip key={category} title={config.label} arrow>
                <ToggleButton
                  value={category}
                  aria-label={config.label}
                  sx={{
                    px: { xs: 0.75, sm: 1.25 },
                    py: 0.5,
                    gap: 0.5,
                    color: isSelected
                      ? "#fff"
                      : theme.palette.heal.textSecondary,
                    backgroundColor: isSelected ? config.color : "transparent",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      backgroundColor: isSelected
                        ? config.color
                        : theme.palette.heal.surfaceHover,
                    },
                    "&.Mui-selected": {
                      backgroundColor: config.color,
                      color: "#fff",
                      "&:hover": {
                        backgroundColor: config.color,
                      },
                    },
                    "& .MuiSvgIcon-root": {
                      fontSize: { xs: "1rem", sm: "1.2rem" },
                    },
                  }}
                >
                  {config.icon}
                  <Box
                    component="span"
                    sx={{
                      display: { xs: "none", md: "inline" },
                      fontSize: "0.6875rem",
                      fontWeight: 600,
                    }}
                  >
                    {config.labelFr}
                  </Box>
                </ToggleButton>
              </Tooltip>
            );
          }
        )}
      </ToggleButtonGroup>
    </Box>
  );
}

export default AnalyticsCategorySelector;
