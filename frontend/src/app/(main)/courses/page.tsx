"use client";

import {
  Box,
  Typography,
  Chip,
  Button,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  useTheme,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Autocomplete,
  Paper,
  CircularProgress,
} from "@mui/material";
import {
  Search,
  MenuBook,
  School,
  ExpandMore,
  PlayCircle,
  CheckCircle,
} from "@mui/icons-material";
import Link from "next/link";
import { useState, useMemo } from "react";
import { getCertificationColor } from "@/constants/certificationColors";
import { AccentBar, ScrollToTop } from "@/components/common";
import {
  useGetBatchCourseProgressQuery,
  createCourseProgressMap,
  type CourseProgress,
} from "@/api/courseProgressApi";

// Component to highlight matching text in search results
function HighlightedText({
  text,
  query,
  highlightColor,
}: {
  text: string;
  query: string;
  highlightColor: string;
}) {
  if (!query.trim()) {
    return <>{text}</>;
  }

  // Normalize both text and query for matching
  const normalizedText = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const normalizedQuery = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  const matchIndex = normalizedText.indexOf(normalizedQuery);

  if (matchIndex === -1) {
    return <>{text}</>;
  }

  // Find the corresponding indices in the original text
  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + query.trim().length);
  const after = text.slice(matchIndex + query.trim().length);

  return (
    <>
      {before}
      <Box
        component="span"
        sx={{
          backgroundColor: highlightColor,
          borderRadius: 0.5,
          px: 0.25,
          fontWeight: 600,
        }}
      >
        {match}
      </Box>
      {after}
    </>
  );
}

// Complete course hierarchy from certif_classification.txt
// EXACT names - DO NOT CHANGE
interface CertificationData {
  name: string;
  objectives: string[];
}

interface DayData {
  label: string;
  certifications: CertificationData[];
}

const DAY_CLASSIFICATION: { day1: DayData; day2: DayData } = {
  day1: {
    label: "Jour 1",
    certifications: [
      {
        name: "Cardiologie – CCV",
        objectives: [
          "Ischémie aiguë des membres",
          "Syndromes coronariens aigus",
          "Endocardites infectieuses",
          "Douleurs thoraciques aiguës",
          "Maladies veineuses thrombo-emboliques",
          "Hypertension artérielle",
        ],
      },
      {
        name: "Chirurgie Générale",
        objectives: [
          "Occlusions intestinales aiguës",
          "Hémorragies digestives",
          "Hydatidoses hépatiques et pulmonaires",
          "Péritonites aiguës",
          "Cancers colorectaux",
          "Appendicite aiguë",
        ],
      },
      {
        name: "Gastro-entérologie",
        objectives: [
          "Hépatites virales",
          "Diarrhées chroniques",
          "Ictères",
          "Ulcère gastrique et duodénal",
        ],
      },
      {
        name: "Gynécologie – Obstétrique",
        objectives: [
          "Cancer du col de l'utérus",
          "Métrorragies",
          "Cancer du sein",
          "Contraception",
          "Prééclampsies et éclampsies",
          "Grossesse extra-utérine",
        ],
      },
      {
        name: "Neurologie",
        objectives: [
          "Accident vasculaire cérébral",
          "Céphalées",
          "Épilepsies",
        ],
      },
      {
        name: "ORL et Ophtalmologie",
        objectives: [
          "Cancer du cavum",
          "Œil rouge",
          "Dysphagies",
          "Infections des voies aériennes supérieures",
        ],
      },
      {
        name: "Pneumologie",
        objectives: [
          "Infections respiratoires basses",
          "Tuberculose pulmonaire commune",
          "Broncho-pneumopathie chronique obstructive (BPCO)",
          "Cancers broncho-pulmonaires",
          "Asthme",
        ],
      },
      {
        name: "Psychiatrie",
        objectives: [
          "États confusionnels",
          "Troubles anxieux",
          "Troubles de l'humeur",
          "Schizophrénie",
        ],
      },
    ],
  },
  day2: {
    label: "Jour 2",
    certifications: [
      {
        name: "Endocrinologie",
        objectives: [
          "Hyperthyroïdies",
          "Hypothyroïdies de l'enfant et de l'adulte",
          "Diabète sucré",
          "Dyslipidémies",
          "Hypercalcémies",
          "Insuffisance surrénalienne aiguë",
        ],
      },
      {
        name: "Hématologie",
        objectives: [
          "Purpuras",
          "Splénomégalies",
          "Transfusion sanguine",
          "Anémies",
          "Adénopathies superficielles",
        ],
      },
      {
        name: "Maladies Infectieuses",
        objectives: [
          "Méningites bactériennes",
          "Méningites virales",
          "Infections sexuellement transmissibles (IST)",
        ],
      },
      {
        name: "Néphrologie",
        objectives: [
          "Troubles de l'hydratation et dyskaliémies",
          "Troubles acido-basiques",
          "Hématuries",
          "Insuffisance rénale aiguë",
          "Œdèmes",
        ],
      },
      {
        name: "Orthopédie – Rhumatologie",
        objectives: [
          "Polyarthrite rhumatoïde",
          "Arthrite septique",
          "Fractures ouvertes de la jambe",
        ],
      },
      {
        name: "Pédiatrie",
        objectives: [
          "Vaccinations",
          "Bronchiolite",
          "Déshydratation aiguë de l'enfant",
        ],
      },
      {
        name: "Réanimation – Urgences",
        objectives: [
          "Coma",
          "Prise en charge de la douleur aiguë",
          "Brûlures cutanées",
          "État de choc hémorragique",
          "Traumatisme crânien",
          "État de choc cardiogénique",
          "Intoxications aiguës",
          "États septiques graves",
          "Arrêt cardio-respiratoire",
          "Polytraumatismes",
        ],
      },
      {
        name: "Urologie",
        objectives: [
          "Infections urinaires",
          "Lithiases urinaires",
          "Tumeur de la prostate",
        ],
      },
    ],
  },
};

// Normalize text for search matching
function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[–—-]/g, " ") // Replace all dash types with space
    .replace(/[_,()]/g, " ") // Replace other separators
    .replace(/\s+/g, " ") // Collapse multiple spaces
    .trim();
}

// Convert string to URL-friendly slug
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric with hyphens
    .replace(/(^-|-$)/g, ""); // Remove leading/trailing hyphens
}

// Generate a deterministic course ID from certification and objective names
// Uses a simple hash function to ensure consistent IDs
function generateCourseId(certificationName: string, objectiveName: string): number {
  const combined = `${certificationName}::${objectiveName}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Progress indicator component
function CourseProgressIndicator({
  progress,
  size = 28,
  showText = true,
}: {
  progress: CourseProgress | undefined;
  size?: number;
  showText?: boolean;
}) {
  if (!progress) {
    return null;
  }

  const percentage = Math.round(progress.completionPercentage);
  const isCompleted = progress.isCompleted;

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
      <Box sx={{ position: "relative", display: "inline-flex" }}>
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={size}
          thickness={4}
          sx={{
            color: isCompleted ? "success.main" : "primary.main",
            "& .MuiCircularProgress-circle": {
              strokeLinecap: "round",
            },
          }}
        />
        {isCompleted && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircle
              sx={{
                fontSize: size * 0.6,
                color: "success.main",
              }}
            />
          </Box>
        )}
      </Box>
      {showText && (
        <Typography
          variant="caption"
          fontWeight={600}
          sx={{
            color: isCompleted ? "success.main" : "text.secondary",
            minWidth: 32,
          }}
        >
          {percentage}%
        </Typography>
      )}
    </Box>
  );
}

// ObjectivesList component - shows objectives for a certification
function ObjectivesList({
  certification,
  color,
  progressMap,
}: {
  certification: CertificationData;
  color: string;
  progressMap: Map<number, CourseProgress>;
}) {
  return (
    <List disablePadding>
      {certification.objectives.map((objective, index) => {
        // Generate slug-based URL
        const certSlug = toSlug(certification.name);
        const objectiveSlug = toSlug(objective);
        const href = `/courses/${certSlug}/${objectiveSlug}`;
        const courseId = generateCourseId(certification.name, objective);
        const progress = progressMap.get(courseId);

        return (
          <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={Link}
              href={href}
              sx={{
                borderRadius: 1,
                border: "1px solid",
                borderColor: progress?.isCompleted ? "success.light" : "divider",
                bgcolor: progress?.isCompleted ? "success.lighter" : "transparent",
                "&:hover": {
                  bgcolor: progress?.isCompleted ? "success.lighter" : `${color}10`,
                  borderColor: progress?.isCompleted ? "success.main" : `${color}40`,
                },
              }}
            >
              <ListItemIcon>
                {progress?.isCompleted ? (
                  <CheckCircle sx={{ color: "success.main" }} />
                ) : (
                  <MenuBook sx={{ color: color }} />
                )}
              </ListItemIcon>
              <ListItemText
                primary={objective}
                primaryTypographyProps={{
                  fontWeight: 500,
                  fontSize: "0.95rem",
                }}
              />
              {progress && progress.completionPercentage > 0 && (
                <CourseProgressIndicator progress={progress} size={24} />
              )}
              <Button
                variant="contained"
                size="small"
                startIcon={progress?.isCompleted ? <CheckCircle /> : <PlayCircle />}
                sx={{
                  ml: 1,
                  bgcolor: progress?.isCompleted ? "success.main" : color,
                  "&:hover": {
                    bgcolor: progress?.isCompleted ? "success.dark" : color,
                    opacity: 0.9,
                  },
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {progress?.isCompleted ? "Revoir" : "Commencer"}
              </Button>
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
}

// CertificationCard component - expandable card for each certification
function CertificationCard({
  certification,
  color,
  progressMap,
}: {
  certification: CertificationData;
  color: string;
  progressMap: Map<number, CourseProgress>;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [expanded, setExpanded] = useState(false);

  // Calculate overall certification progress
  const certificationProgress = useMemo(() => {
    let totalCompleted = 0;
    let totalObjectives = certification.objectives.length;
    let totalPercentage = 0;

    certification.objectives.forEach((objective) => {
      const courseId = generateCourseId(certification.name, objective);
      const progress = progressMap.get(courseId);
      if (progress) {
        totalPercentage += progress.completionPercentage;
        if (progress.isCompleted) {
          totalCompleted++;
        }
      }
    });

    return {
      completed: totalCompleted,
      total: totalObjectives,
      percentage: totalObjectives > 0 ? totalPercentage / totalObjectives : 0,
      isFullyCompleted: totalCompleted === totalObjectives && totalObjectives > 0,
    };
  }, [certification, progressMap]);

  return (
    <Accordion
      expanded={expanded}
      onChange={(_, isExpanded) => setExpanded(isExpanded)}
      sx={{
        bgcolor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(20px)",
        border: "1px solid",
        borderColor: certificationProgress.isFullyCompleted
          ? "success.light"
          : isDark
            ? "rgba(255, 255, 255, 0.1)"
            : "rgba(15, 157, 122, 0.15)",
        borderRadius: "12px !important",
        mb: 2,
        "&:before": { display: "none" },
        "&.Mui-expanded": {
          borderColor: certificationProgress.isFullyCompleted ? "success.main" : `${color}50`,
          boxShadow: certificationProgress.isFullyCompleted
            ? "0 8px 25px rgba(16, 185, 129, 0.2)"
            : `0 8px 25px ${color}20`,
        },
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: certificationProgress.isFullyCompleted ? "success.main" : `${color}40`,
        },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMore sx={{ color: certificationProgress.isFullyCompleted ? "success.main" : color }} />}
        sx={{
          px: 3,
          py: 1,
          "& .MuiAccordionSummary-content": {
            my: 2,
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: certificationProgress.isFullyCompleted ? "success.lighter" : `${color}20`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid",
              borderColor: certificationProgress.isFullyCompleted ? "success.light" : `${color}30`,
            }}
          >
            {certificationProgress.isFullyCompleted ? (
              <CheckCircle sx={{ fontSize: 24, color: "success.main" }} />
            ) : (
              <School sx={{ fontSize: 24, color: color }} />
            )}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight={600}>
              {certification.name}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {certificationProgress.completed}/{certificationProgress.total} objectifs
              </Typography>
              {certificationProgress.percentage > 0 && (
                <Chip
                  label={`${Math.round(certificationProgress.percentage)}%`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    bgcolor: certificationProgress.isFullyCompleted
                      ? "success.lighter"
                      : certificationProgress.percentage > 50
                        ? "primary.lighter"
                        : "grey.100",
                    color: certificationProgress.isFullyCompleted
                      ? "success.main"
                      : certificationProgress.percentage > 50
                        ? "primary.main"
                        : "text.secondary",
                  }}
                />
              )}
            </Box>
          </Box>
          {/* Progress indicator on the right */}
          {certificationProgress.percentage > 0 && (
            <Box sx={{ mr: 1 }}>
              <CircularProgress
                variant="determinate"
                value={certificationProgress.percentage}
                size={40}
                thickness={4}
                sx={{
                  color: certificationProgress.isFullyCompleted ? "success.main" : color,
                  "& .MuiCircularProgress-circle": {
                    strokeLinecap: "round",
                  },
                }}
              />
            </Box>
          )}
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 3, pb: 3 }}>
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>
          Objectifs du cours
        </Typography>
        <ObjectivesList
          certification={certification}
          color={color}
          progressMap={progressMap}
        />
      </AccordionDetails>
    </Accordion>
  );
}

export default function CoursesPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [searchQuery, setSearchQuery] = useState("");
  const [dayTab, setDayTab] = useState<"day1" | "day2">("day1");

  // Get certifications for current day
  const currentDayData = DAY_CLASSIFICATION[dayTab];

  // Generate all course IDs for both days (to batch fetch progress)
  const allCourseIds = useMemo(() => {
    const ids: number[] = [];
    [DAY_CLASSIFICATION.day1, DAY_CLASSIFICATION.day2].forEach((dayData) => {
      dayData.certifications.forEach((cert) => {
        cert.objectives.forEach((objective) => {
          ids.push(generateCourseId(cert.name, objective));
        });
      });
    });
    return ids;
  }, []);

  // Fetch progress for all courses (batch query for performance)
  const { data: progressData } = useGetBatchCourseProgressQuery(allCourseIds, {
    skip: allCourseIds.length === 0,
  });

  // Create progress lookup map for O(1) access
  const progressMap = useMemo(
    () => createCourseProgressMap(progressData),
    [progressData]
  );

  // Filter by search - only matches certification names
  const filteredCertifications = useMemo(() => {
    if (!searchQuery.trim()) {
      return currentDayData.certifications;
    }

    const query = normalizeTitle(searchQuery);
    return currentDayData.certifications.filter((cert) => {
      const normalizedName = normalizeTitle(cert.name);
      return normalizedName.includes(query);
    });
  }, [currentDayData.certifications, searchQuery]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>
          Courses
        </Typography>
        <AccentBar mt={1} mb={1.5} />
        <Typography variant="body1" color="text.secondary">
          Prepare for your certification with courses structured by exam day
        </Typography>
      </Box>

      {/* Day Selection Tabs */}
      <Box sx={{ mb: 3, overflow: "visible" }}>
        <Tabs
          value={dayTab}
          onChange={(_, newValue) => setDayTab(newValue)}
          sx={{
            bgcolor: isDark
              ? "rgba(255, 255, 255, 0.05)"
              : "rgba(255, 255, 255, 0.7)",
            borderRadius: 3,
            p: 0.5,
            "& .MuiTabs-indicator": {
              height: "100%",
              borderRadius: 2.5,
              background: isDark
                ? "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 100%)"
                : "linear-gradient(90deg, #0f9d7a 0%, #0d8a6b 100%)",
              zIndex: 0,
            },
            "& .MuiTab-root": {
              textTransform: "none",
              minWidth: 140,
              px: 4,
              py: 1.5,
              fontWeight: 700,
              fontSize: "1rem",
              color: theme.palette.heal?.textMuted || "text.secondary",
              zIndex: 1,
              transition: "all 0.3s ease",
              "&.Mui-selected": {
                color: "white",
              },
            },
          }}
        >
          <Tab
            value="day1"
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography fontWeight={700}>Jour 1</Typography>
                <Chip
                  label={DAY_CLASSIFICATION.day1.certifications.length}
                  size="small"
                  sx={{
                    height: 22,
                    bgcolor:
                      dayTab === "day1"
                        ? "rgba(255,255,255,0.3)"
                        : "rgba(0,0,0,0.1)",
                    color: dayTab === "day1" ? "white" : "text.secondary",
                    fontWeight: 600,
                  }}
                />
              </Box>
            }
          />
          <Tab
            value="day2"
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography fontWeight={700}>Jour 2</Typography>
                <Chip
                  label={DAY_CLASSIFICATION.day2.certifications.length}
                  size="small"
                  sx={{
                    height: 22,
                    bgcolor:
                      dayTab === "day2"
                        ? "rgba(255,255,255,0.3)"
                        : "rgba(0,0,0,0.1)",
                    color: dayTab === "day2" ? "white" : "text.secondary",
                    fontWeight: 600,
                  }}
                />
              </Box>
            }
          />
        </Tabs>
      </Box>

      {/* Search with Autocomplete */}
      <Box sx={{ mb: 4, overflow: "visible" }}>
        <Autocomplete
          freeSolo
          options={currentDayData.certifications}
          getOptionLabel={(option) =>
            typeof option === "string" ? option : option.name
          }
          inputValue={searchQuery}
          onInputChange={(_, newValue) => setSearchQuery(newValue)}
          filterOptions={(options, { inputValue }) => {
            if (!inputValue.trim()) return [];
            const query = normalizeTitle(inputValue);
            return options.filter((cert) => {
              const normalizedName = normalizeTitle(cert.name);
              return normalizedName.includes(query);
            });
          }}
          renderOption={(props, option) => {
            const { key, ...otherProps } = props;
            const certColor = getCertificationColor(option.name);
            return (
              <Box
                component="li"
                key={key}
                {...otherProps}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  py: 1.5,
                  px: 2,
                  cursor: "pointer",
                  "&:hover": {
                    bgcolor: isDark
                      ? "rgba(45, 212, 168, 0.1)"
                      : "rgba(15, 157, 122, 0.08)",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: certColor,
                    flexShrink: 0,
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{ color: theme.palette.text.primary }}
                >
                  <HighlightedText
                    text={option.name}
                    query={searchQuery}
                    highlightColor={
                      isDark
                        ? "rgba(45, 212, 168, 0.3)"
                        : "rgba(15, 157, 122, 0.25)"
                    }
                  />
                </Typography>
                <Chip
                  label={`${option.objectives.length} objectives`}
                  size="small"
                  sx={{
                    ml: "auto",
                    height: 20,
                    fontSize: "0.7rem",
                    bgcolor: isDark
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.06)",
                  }}
                />
              </Box>
            );
          }}
          PaperComponent={(props) => (
            <Paper
              {...props}
              sx={{
                mt: 1,
                bgcolor: isDark
                  ? "rgba(13, 61, 45, 0.98)"
                  : "rgba(255, 255, 255, 0.98)",
                backdropFilter: "blur(20px)",
                border: "1px solid",
                borderColor: isDark
                  ? "rgba(45, 212, 168, 0.2)"
                  : "rgba(15, 157, 122, 0.15)",
                borderRadius: 3,
                boxShadow: isDark
                  ? "0 8px 32px rgba(0, 0, 0, 0.4)"
                  : "0 8px 32px rgba(0, 0, 0, 0.12)",
                overflow: "hidden",
              }}
            />
          )}
          noOptionsText={
            searchQuery.trim() ? (
              <Typography
                variant="body2"
                sx={{ py: 2, textAlign: "center", color: "text.secondary" }}
              >
                No courses found
              </Typography>
            ) : null
          }
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Rechercher des cours..."
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <Search
                      sx={{
                        color: theme.palette.heal?.icon || "text.secondary",
                      }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                maxWidth: 500,
                "& .MuiOutlinedInput-root": {
                  bgcolor: isDark
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(255, 255, 255, 0.7)",
                  backdropFilter: "blur(10px)",
                  borderRadius: 3,
                  height: 48,
                },
                "& .MuiOutlinedInput-input": {
                  py: 1.5,
                },
              }}
            />
          )}
          sx={{ maxWidth: 500 }}
        />
      </Box>

      {/* Certifications List */}
      <Box>
        {filteredCertifications.length > 0 ? (
          filteredCertifications.map((certification, index) => {
            const color = getCertificationColor(certification.name);
            return (
              <CertificationCard
                key={index}
                certification={certification}
                color={color}
                progressMap={progressMap}
              />
            );
          })
        ) : (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              px: 4,
            }}
          >
            <School sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No courses found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search
            </Typography>
          </Box>
        )}
      </Box>

      {/* Scroll to Top Button */}
      <ScrollToTop />
    </Box>
  );
}
