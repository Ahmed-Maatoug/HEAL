"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import { Box, Chip, useTheme, alpha } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import QuizIcon from "@mui/icons-material/Quiz";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import LinkIcon from "@mui/icons-material/Link";
import PsychologyIcon from "@mui/icons-material/Psychology";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EventNoteIcon from "@mui/icons-material/EventNote";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import ExploreIcon from "@mui/icons-material/Explore";
import SchoolIcon from "@mui/icons-material/School";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import InfoIcon from "@mui/icons-material/Info";
import SettingsIcon from "@mui/icons-material/Settings";
import PersonIcon from "@mui/icons-material/Person";
import { QuickAction } from "@/contexts/HealerContext";

// Icon mapping
const iconMap: Record<string, React.ComponentType<any>> = {
  AutoAwesome: AutoAwesomeIcon,
  Quiz: QuizIcon,
  Lightbulb: LightbulbIcon,
  MedicalServices: MedicalServicesIcon,
  CheckCircle: CheckCircleIcon,
  Cancel: CancelIcon,
  Link: LinkIcon,
  Psychology: PsychologyIcon,
  TrendingDown: TrendingDownIcon,
  TrendingUp: TrendingUpIcon,
  EventNote: EventNoteIcon,
  ContentCopy: ContentCopyIcon,
  Analytics: AnalyticsIcon,
  Explore: ExploreIcon,
  School: SchoolIcon,
  QuestionAnswer: QuestionAnswerIcon,
  Info: InfoIcon,
  Settings: SettingsIcon,
  Person: PersonIcon,
};

interface HealerQuickActionsProps {
  actions: QuickAction[];
  onSelect: (action: QuickAction) => void;
}

// Stagger animation for chips
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const chipVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 25,
    },
  },
};

export default function HealerQuickActions({
  actions,
  onSelect,
}: HealerQuickActionsProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          justifyContent: "center",
        }}
      >
        {actions.map((action) => {
          const IconComponent = iconMap[action.icon] || AutoAwesomeIcon;

          return (
            <motion.div key={action.id} variants={chipVariants}>
              <Chip
                label={action.label}
                icon={
                  <IconComponent
                    sx={{
                      fontSize: 16,
                      color: "#2dd4a8 !important",
                    }}
                  />
                }
                onClick={() => onSelect(action)}
                sx={{
                  height: 32,
                  px: 0.5,
                  fontSize: 13,
                  fontWeight: 500,
                  background: isDark
                    ? alpha("#2dd4a8", 0.1)
                    : alpha("#2dd4a8", 0.08),
                  border: `1px solid ${alpha("#2dd4a8", 0.3)}`,
                  color: isDark ? "#fff" : theme.palette.text.primary,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    background: isDark
                      ? alpha("#2dd4a8", 0.2)
                      : alpha("#2dd4a8", 0.15),
                    borderColor: "#2dd4a8",
                    transform: "translateY(-1px)",
                    boxShadow: `0 4px 12px ${alpha("#2dd4a8", 0.25)}`,
                  },
                  "&:active": {
                    transform: "translateY(0)",
                  },
                  "& .MuiChip-icon": {
                    ml: 0.5,
                  },
                  "& .MuiChip-label": {
                    px: 1,
                  },
                }}
              />
            </motion.div>
          );
        })}
      </Box>
    </motion.div>
  );
}
