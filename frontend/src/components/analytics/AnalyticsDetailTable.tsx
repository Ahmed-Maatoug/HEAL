"use client";

import { useState, Fragment, useMemo } from "react";
import {
  Box,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Collapse,
  Skeleton,
  LinearProgress,
  useTheme,
  TableSortLabel,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ArticleIcon from "@mui/icons-material/Article";
// Restore others if needed.
// unused: FolderIcon, FolderOpenIcon, PercentIcon, CheckCircleIcon, HelpOutlineIcon.
import SchoolIcon from "@mui/icons-material/School";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import QuizIcon from "@mui/icons-material/Quiz";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import type {
  TopicAnalytics,
  AnalyticsCategory,
  CertificationSeries,
} from "@/types/analytics";
import { useAnimatedProgressWhenVisible } from "@/shared/hooks";

// Extended types for different category views
export interface CourseProgress {
  courseId: number;
  courseName: string;
  colorTag: string;
  progress: number; // 0-100
  totalLessons: number;
  completedLessons: number;
}

export interface MockExamItem {
  examId: number;
  examName: string;
  date: string;
  score: number | null;
  scoreDisplay: string;
  duration: string;
  status: "completed" | "in_progress" | "not_started";
  totalQuestions: number;
  answeredQuestions: number;
}

interface AnalyticsDetailTableProps {
  topics: TopicAnalytics[];
  category: AnalyticsCategory;
  isLoading: boolean;
  // Extended data for specific views
  courseProgress?: CourseProgress[];
  certificationSeries?: CertificationSeries[];
  mockExams?: MockExamItem[];
  // Session filter for mock exams
  selectedSession?: "2025" | "2026" | "all";
  onSessionChange?: (session: "2025" | "2026" | "all") => void;
}

// Component for animated main progress bar (used in topic rows)
function AnimatedMainProgressBar({
  value,
  bgColor,
}: {
  value: number;
  bgColor: string;
}) {
  const theme = useTheme();
  const { value: animatedValue, ref } = useAnimatedProgressWhenVisible(
    value,
    1200
  );
  return (
    <Box ref={ref} sx={{ flex: 1 }}>
      <LinearProgress
        variant="determinate"
        value={animatedValue}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: theme.palette.heal.surfaceHover,
          "& .MuiLinearProgress-bar": {
            borderRadius: 4,
            transition: "none",
          },
          "& .MuiLinearProgress-bar1Determinate": {
            borderRadius: 4,
          },
        }}
      />
    </Box>
  );
}

// Component for animated sub-course progress bar (visibility-aware for collapsed sections)
function AnimatedSubProgressBar({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  const theme = useTheme();
  const { value: animatedValue, ref } = useAnimatedProgressWhenVisible(
    value,
    1200
  );
  return (
    <Box ref={ref}>
      <LinearProgress
        variant="determinate"
        value={animatedValue}
        sx={{
          height: 6,
          borderRadius: 3,
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.08)"
              : "rgba(0,0,0,0.08)",
          "& .MuiLinearProgress-bar": {
            background: `${color} !important`,
            borderRadius: 3,
            transition: "none",
          },
          "& .MuiLinearProgress-bar1Determinate": {
            background: `${color} !important`,
            borderRadius: 3,
          },
        }}
      />
    </Box>
  );
}

// ===================== COURSES VIEW (Hierarchy + Progress Bars) =====================
function CoursesProgressView({
  topics,
  isLoading,
}: {
  topics: TopicAnalytics[];
  isLoading: boolean;
}) {
  const theme = useTheme();
  const [expandedCertifs, setExpandedCertifs] = useState<number[]>([]);
  const [collapsedDays, setCollapsedDays] = useState<string[]>([]); // Default: all open

  const toggleCertif = (id: number) => {
    setExpandedCertifs((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleDay = (dayName: string) => {
    setCollapsedDays((prev) =>
      prev.includes(dayName)
        ? prev.filter((d) => d !== dayName)
        : [...prev, dayName]
    );
  };

  let currentDay: string | null = null;

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        {[1, 2, 3].map((i) => (
          <Box key={i} sx={{ mb: 2 }}>
            <Skeleton variant="text" width="40%" height={30} />
            <Skeleton
              variant="rectangular"
              height={10}
              sx={{ mt: 1, borderRadius: 5 }}
            />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          p: 1.5,
          backgroundColor: theme.palette.primary.main,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <SchoolIcon sx={{ fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Courses Progress
        </Typography>
      </Box>

      <Box sx={{ p: 1 }}>
        {topics.map((item) => {
          if (item.isDaySeparator) {
            // eslint-disable-next-line react-hooks/immutability
            currentDay = item.topicName;
            const isCollapsed = collapsedDays.includes(item.topicName);
            return (
              <Box
                key={item.topicId}
                onClick={() => toggleDay(item.topicName)}
                sx={{
                  py: 1,
                  px: 2,
                  backgroundColor: "#059669",
                  borderRadius: 1,
                  mb: 1,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  "&:hover": { backgroundColor: "#047857" },
                  transition: "background-color 0.2s",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    left: 16,
                    color: "#ecfdf5",
                    display: "flex",
                  }}
                >
                  {isCollapsed ? (
                    <KeyboardArrowDownIcon />
                  ) : (
                    <KeyboardArrowUpIcon />
                  )}
                </Box>
                <Typography
                  variant="overline"
                  sx={{
                    fontWeight: 800,
                    color: "#ecfdf5",
                    letterSpacing: 1.2,
                    textAlign: "center",
                    display: "block",
                  }}
                >
                  {item.topicName}
                </Typography>
              </Box>
            );
          }

          if (currentDay && collapsedDays.includes(currentDay)) {
            return null;
          }

          const isExpanded = expandedCertifs.includes(item.topicId);
          const hasSubtopics = item.subtopics && item.subtopics.length > 0;

          return (
            <Box
              key={item.topicId}
              sx={{
                mb: 1,
                borderRadius: 1.5,
                overflow: "hidden",
                border: `1px solid ${theme.palette.heal.border}`,
                backgroundColor: theme.palette.heal.surface,
              }}
            >
              {/* Header Row */}
              <Box
                onClick={() => hasSubtopics && toggleCertif(item.topicId)}
                sx={{
                  p: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: hasSubtopics ? "pointer" : "default",
                  "&:hover": {
                    backgroundColor: hasSubtopics
                      ? theme.palette.heal.surfaceHover
                      : "inherit",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    flex: 1,
                  }}
                >
                  {hasSubtopics ? (
                    isExpanded ? (
                      <KeyboardArrowUpIcon fontSize="small" />
                    ) : (
                      <KeyboardArrowDownIcon fontSize="small" />
                    )
                  ) : (
                    <Box sx={{ width: 24 }} />
                  )}
                  <Box
                    sx={{
                      width: 4,
                      height: 24,
                      borderRadius: 1,
                      backgroundColor: item.colorTag,
                    }}
                  />
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, minWidth: 180 }}
                  >
                    {item.topicName}
                  </Typography>

                  {/* Progress bar extended towards the title */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      flex: 1,
                      ml: 4,
                      mr: 2,
                    }}
                  >
                    <AnimatedMainProgressBar
                      value={item.passedPercentage}
                      bgColor={theme.palette.heal.surfaceHover}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        color: theme.palette.success.main,
                        minWidth: 40,
                      }}
                    >
                      {item.passedPercentage}%
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Sub-Courses Collapse */}
              <Collapse in={isExpanded}>
                <Box
                  sx={{
                    p: 2,
                    pt: 0,
                    backgroundColor: theme.palette.heal.surfaceSubtle,
                  }}
                >
                  {item.subtopics?.map((course) => (
                    <Box key={course.topicId} sx={{ mt: 1.5 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 0.5,
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 500,
                            color: theme.palette.heal.textSecondary,
                          }}
                        >
                          {course.topicName}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: item.colorTag, fontWeight: 700 }}
                        >
                          {course.passedPercentage}%
                        </Typography>
                      </Box>
                      <AnimatedSubProgressBar
                        value={course.passedPercentage}
                        color={item.colorTag || theme.palette.heal.primary}
                      />
                    </Box>
                  ))}
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ===================== OBJECTIVE SERIES VIEW (3-Level Hierarchy) =====================
function ObjectiveSeriesView({
  topics,
  isLoading,
}: {
  topics: TopicAnalytics[];
  isLoading: boolean;
}) {
  const theme = useTheme();
  const [expandedTopics, setExpandedTopics] = useState<number[]>([]);
  const [collapsedDays, setCollapsedDays] = useState<string[]>([]);
  const [orderBy, setOrderBy] = useState<
    "average" | "answered" | "passed" | "incomplete" | "wrong"
  >("average");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  let currentGroupDay: string | null = null;

  const toggleTopic = (id: number) => {
    setExpandedTopics((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleDay = (dayName: string) => {
    setCollapsedDays((prev) =>
      prev.includes(dayName)
        ? prev.filter((d) => d !== dayName)
        : [...prev, dayName]
    );
  };

  const handleRequestSort = (
    property: "average" | "answered" | "passed" | "incomplete" | "wrong"
  ) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedTopics = useMemo(() => {
    const daySeparators: TopicAnalytics[] = [];
    const normalTopics: TopicAnalytics[] = [];

    topics.forEach((topic) => {
      if (topic.isDaySeparator) {
        daySeparators.push(topic);
      } else {
        normalTopics.push(topic);
      }
    });

    const sorted = [...normalTopics].sort((a, b) => {
      let aVal: number;
      let bVal: number;

      switch (orderBy) {
        case "average":
          aVal = a.average ?? -1;
          bVal = b.average ?? -1;
          break;
        case "answered":
          aVal = a.answered ?? 0;
          bVal = b.answered ?? 0;
          break;
        case "passed":
          aVal = a.passed ?? 0;
          bVal = b.passed ?? 0;
          break;
        case "incomplete":
          aVal = a.incomplete ?? 0;
          bVal = b.incomplete ?? 0;
          break;
        case "wrong":
          aVal = a.wrong ?? 0;
          bVal = b.wrong ?? 0;
          break;
        default:
          return 0;
      }

      return order === "asc" ? aVal - bVal : bVal - aVal;
    });

    // Reconstruct with day separators in original positions
    const result: TopicAnalytics[] = [];
    let sortedIndex = 0;

    topics.forEach((topic) => {
      if (topic.isDaySeparator) {
        result.push(topic);
      } else {
        if (sortedIndex < sorted.length) {
          result.push(sorted[sortedIndex]);
          sortedIndex++;
        }
      }
    });

    return result;
  }, [topics, orderBy, order]);

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        {[1, 2, 3].map((i) => (
          <Box key={i} sx={{ mb: 2 }}>
            <Skeleton variant="rectangular" height={40} />
          </Box>
        ))}
      </Box>
    );
  }

  const renderTopicRow = (topic: TopicAnalytics, level: number = 0) => {
    const isExpanded = expandedTopics.includes(topic.topicId);
    // Only allow expansion for level 0 (Certifications)
    const hasSubtopics =
      level === 0 && topic.subtopics && topic.subtopics.length > 0;
    const paddingLeft = level * 2 + 2;

    if (topic.isDaySeparator) {
      currentGroupDay = topic.topicName;
      const isCollapsed = collapsedDays.includes(topic.topicName);
      return (
        <TableRow
          key={topic.topicId}
          onClick={() => toggleDay(topic.topicName)}
          sx={{
            backgroundColor: "#059669",
            cursor: "pointer",
            "&:hover": { backgroundColor: "#047857" },
            transition: "background-color 0.2s",
          }}
        >
          <TableCell colSpan={6} sx={{ py: 1, pl: 2, position: "relative" }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  left: 16,
                  color: "#ecfdf5",
                  display: "flex",
                }}
              >
                {isCollapsed ? (
                  <KeyboardArrowDownIcon />
                ) : (
                  <KeyboardArrowUpIcon />
                )}
              </Box>
              <Typography
                variant="overline"
                sx={{ fontWeight: 800, color: "#ecfdf5", letterSpacing: 1.2 }}
              >
                {topic.topicName}
              </Typography>
            </Box>
          </TableCell>
        </TableRow>
      );
    }

    if (currentGroupDay && collapsedDays.includes(currentGroupDay)) {
      return null;
    }

    return (
      <Fragment key={topic.topicId}>
        <TableRow
          sx={{
            "&:hover": { backgroundColor: theme.palette.heal.surfaceHover },
            backgroundColor:
              level === 0
                ? "transparent"
                : level === 1
                  ? theme.palette.heal.surfaceSubtle
                  : "transparent",
            cursor: hasSubtopics ? "pointer" : "default",
          }}
          onClick={() => hasSubtopics && toggleTopic(topic.topicId)}
        >
          <TableCell sx={{ pl: paddingLeft, py: 1.5, width: "45%" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {hasSubtopics ? (
                isExpanded ? (
                  <KeyboardArrowUpIcon fontSize="small" />
                ) : (
                  <KeyboardArrowDownIcon fontSize="small" />
                )
              ) : level === 2 ? (
                <ArticleIcon
                  sx={{
                    fontSize: 16,
                    color: theme.palette.heal.textMuted,
                    ml: 0.5,
                  }}
                />
              ) : null}
              {level === 0 && (
                <Box
                  sx={{
                    width: 4,
                    height: 24,
                    borderRadius: 1,
                    backgroundColor: topic.colorTag,
                    mr: 0.5,
                  }}
                />
              )}
              <Typography
                variant={level === 0 ? "subtitle2" : "body2"}
                sx={{
                  fontWeight: level === 0 ? 700 : level === 1 ? 600 : 400,
                  color:
                    level === 0
                      ? theme.palette.heal.textPrimary
                      : theme.palette.heal.textSecondary,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {topic.topicName}
              </Typography>
            </Box>
          </TableCell>
          <TableCell align="center" sx={{ width: "11%" }}>
            <Typography
              variant={level === 0 ? "body2" : "caption"}
              sx={{
                fontWeight: level === 0 ? 800 : 400,
                fontSize: level === 0 ? "0.9rem" : "0.75rem",
                color:
                  topic.average !== null
                    ? theme.palette.heal.textPrimary
                    : theme.palette.heal.textMuted,
              }}
            >
              {topic.averageDisplay || "n/a"}
            </Typography>
          </TableCell>
          <TableCell align="center" sx={{ width: "11%" }}>
            <Typography
              variant={level === 0 ? "body2" : "caption"}
              sx={{
                fontWeight: level === 0 ? 800 : 400,
                fontSize: level === 0 ? "0.9rem" : "0.75rem",
                color:
                  level === 0
                    ? theme.palette.heal.textPrimary
                    : theme.palette.heal.textSecondary,
              }}
            >
              {topic.answeredDisplay}
            </Typography>
          </TableCell>
          <TableCell align="center" sx={{ width: "11%" }}>
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.success.main,
                fontWeight: level === 0 ? 800 : 500,
                fontSize: level === 0 ? "0.85rem" : "0.75rem",
              }}
            >
              {topic.passedDisplay}
            </Typography>
          </TableCell>
          <TableCell align="center" sx={{ width: "11%" }}>
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.warning.main,
                fontWeight: level === 0 ? 800 : 500,
                fontSize: level === 0 ? "0.85rem" : "0.75rem",
              }}
            >
              {topic.incompleteDisplay}
            </Typography>
          </TableCell>
          <TableCell align="center" sx={{ width: "11%" }}>
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.error.main,
                fontWeight: level === 0 ? 800 : 500,
                fontSize: level === 0 ? "0.85rem" : "0.75rem",
              }}
            >
              {topic.wrongDisplay}
            </Typography>
          </TableCell>
        </TableRow>
        {hasSubtopics && (
          <TableRow sx={{ "& td": { py: 0, border: "none" } }}>
            <TableCell colSpan={6} sx={{ p: 0 }}>
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Table size="small" sx={{ tableLayout: "fixed" }}>
                  <TableBody>
                    {topic.subtopics!.map((sub) =>
                      renderTopicRow(sub, level + 1)
                    )}
                  </TableBody>
                </Table>
              </Collapse>
            </TableCell>
          </TableRow>
        )}
      </Fragment>
    );
  };

  return (
    <Box>
      <Box
        sx={{
          p: 1.5,
          backgroundColor: theme.palette.primary.main,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <MenuBookIcon sx={{ fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Objective Series Progress
        </Typography>
      </Box>

      <TableContainer>
        <Table stickyHeader size="small" sx={{ tableLayout: "fixed" }}>
          <TableHead>
            <TableRow
              sx={{
                "& th": {
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? theme.palette.heal.bgSecondary
                      : "#f1f5f9",
                  color: theme.palette.heal.textSecondary,
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  py: 1.5,
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                },
              }}
            >
              <TableCell sx={{ pl: 4, width: "45%" }}>Certification</TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "average"}
                  direction={orderBy === "average" ? order : "asc"}
                  onClick={() => handleRequestSort("average")}
                >
                  Average
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "answered"}
                  direction={orderBy === "answered" ? order : "asc"}
                  onClick={() => handleRequestSort("answered")}
                >
                  Answered
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "passed"}
                  direction={orderBy === "passed" ? order : "asc"}
                  onClick={() => handleRequestSort("passed")}
                >
                  Passed
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "incomplete"}
                  direction={orderBy === "incomplete" ? order : "asc"}
                  onClick={() => handleRequestSort("incomplete")}
                >
                  Incomplete
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "wrong"}
                  direction={orderBy === "wrong" ? order : "asc"}
                  onClick={() => handleRequestSort("wrong")}
                >
                  Wrong
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedTopics.map((topic) => renderTopicRow(topic))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

// ===================== CERTIFICATION SERIES VIEW (Certif + Series) =====================
// ===================== CERTIFICATION SERIES VIEW (Certif + Series) =====================
function CertificationSeriesView({
  certifications,
  isLoading,
}: {
  certifications: CertificationSeries[];
  isLoading: boolean;
}) {
  const theme = useTheme();
  const [expandedCertifs, setExpandedCertifs] = useState<number[]>([]);
  const [orderBy, setOrderBy] = useState<
    "average" | "answered" | "passed" | "incomplete" | "wrong"
  >("average");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const toggleCertif = (certifId: number) => {
    setExpandedCertifs((prev) =>
      prev.includes(certifId)
        ? prev.filter((id) => id !== certifId)
        : [...prev, certifId]
    );
  };

  const [collapsedDays, setCollapsedDays] = useState<string[]>([]);
  let currentGroupDay: string | null = null;
  const toggleDay = (dayName: string) => {
    setCollapsedDays((prev) =>
      prev.includes(dayName)
        ? prev.filter((d) => d !== dayName)
        : [...prev, dayName]
    );
  };

  const handleRequestSort = (
    property: "average" | "answered" | "passed" | "incomplete" | "wrong"
  ) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedCertifications = useMemo(() => {
    const daySeparators: CertificationSeries[] = [];
    const normalCertifs: CertificationSeries[] = [];

    certifications.forEach((certif) => {
      if (certif.isDaySeparator) {
        daySeparators.push(certif);
      } else {
        normalCertifs.push(certif);
      }
    });

    const sorted = [...normalCertifs].sort((a, b) => {
      let aVal: number;
      let bVal: number;

      switch (orderBy) {
        case "average":
          aVal = a.average ?? -1;
          bVal = b.average ?? -1;
          break;
        case "answered":
          aVal = a.answered ?? 0;
          bVal = b.answered ?? 0;
          break;
        case "passed":
          aVal = a.passed ?? 0;
          bVal = b.passed ?? 0;
          break;
        case "incomplete":
          aVal = a.incomplete ?? 0;
          bVal = b.incomplete ?? 0;
          break;
        case "wrong":
          aVal = a.wrong ?? 0;
          bVal = b.wrong ?? 0;
          break;
        default:
          return 0;
      }

      return order === "asc" ? aVal - bVal : bVal - aVal;
    });

    // Reconstruct with day separators in original positions
    const result: CertificationSeries[] = [];
    let sortedIndex = 0;

    certifications.forEach((certif) => {
      if (certif.isDaySeparator) {
        result.push(certif);
      } else {
        if (sortedIndex < sorted.length) {
          result.push(sorted[sortedIndex]);
          sortedIndex++;
        }
      }
    });

    return result;
  }, [certifications, orderBy, order]);

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        {[1, 2, 3].map((i) => (
          <Box key={i} sx={{ mb: 2 }}>
            <Skeleton variant="text" width="40%" height={40} />
            <Skeleton variant="rectangular" height={60} sx={{ mt: 1 }} />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          p: 1.5,
          backgroundColor: theme.palette.primary.main,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <WorkspacePremiumIcon sx={{ fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Certification Series Progress
        </Typography>
      </Box>

      <TableContainer>
        <Table stickyHeader size="small" sx={{ tableLayout: "fixed" }}>
          <TableHead>
            <TableRow
              sx={{
                "& th": {
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? theme.palette.heal.bgSecondary
                      : "#f1f5f9",
                  color: theme.palette.heal.textSecondary,
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  py: 1.5,
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                },
              }}
            >
              <TableCell sx={{ pl: 4, width: "45%" }}>Certification</TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "average"}
                  direction={orderBy === "average" ? order : "asc"}
                  onClick={() => handleRequestSort("average")}
                >
                  Average
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "answered"}
                  direction={orderBy === "answered" ? order : "asc"}
                  onClick={() => handleRequestSort("answered")}
                >
                  Answered
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "passed"}
                  direction={orderBy === "passed" ? order : "asc"}
                  onClick={() => handleRequestSort("passed")}
                >
                  Passed
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "incomplete"}
                  direction={orderBy === "incomplete" ? order : "asc"}
                  onClick={() => handleRequestSort("incomplete")}
                >
                  Incomplete
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "wrong"}
                  direction={orderBy === "wrong" ? order : "asc"}
                  onClick={() => handleRequestSort("wrong")}
                >
                  Wrong
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedCertifications.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} sx={{ textAlign: "center", py: 4 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: theme.palette.heal.textMuted }}
                  >
                    No certification series available
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedCertifications.map((certif) => {
                const isExpanded = expandedCertifs.includes(certif.topicId);
                const hasSeries = certif.series && certif.series.length > 0;

                if (certif.isDaySeparator) {
                  currentGroupDay = certif.topicName;
                  const isCollapsed = collapsedDays.includes(certif.topicName);
                  return (
                    <TableRow
                      key={certif.topicId}
                      onClick={() => toggleDay(certif.topicName)}
                      sx={{
                        backgroundColor: "#059669",
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "#047857" },
                        transition: "background-color 0.2s",
                      }}
                    >
                      <TableCell
                        colSpan={6}
                        sx={{ py: 1, pl: 2, position: "relative" }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Box
                            sx={{
                              position: "absolute",
                              left: 16,
                              color: "#ecfdf5",
                              display: "flex",
                            }}
                          >
                            {isCollapsed ? (
                              <KeyboardArrowDownIcon />
                            ) : (
                              <KeyboardArrowUpIcon />
                            )}
                          </Box>
                          <Typography
                            variant="overline"
                            sx={{
                              fontWeight: 800,
                              color: "#ecfdf5",
                              letterSpacing: 1.2,
                            }}
                          >
                            {certif.topicName}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                }

                if (
                  currentGroupDay &&
                  collapsedDays.includes(currentGroupDay)
                ) {
                  return null;
                }

                return (
                  <Fragment key={certif.topicId}>
                    <TableRow
                      sx={{
                        "&:hover": {
                          backgroundColor: theme.palette.heal.surfaceHover,
                        },
                        backgroundColor: "transparent",
                        cursor: hasSeries ? "pointer" : "default",
                      }}
                      onClick={() => hasSeries && toggleCertif(certif.topicId)}
                    >
                      <TableCell sx={{ pl: 2, py: 1.5, width: "45%" }}>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          {hasSeries ? (
                            isExpanded ? (
                              <KeyboardArrowUpIcon fontSize="small" />
                            ) : (
                              <KeyboardArrowDownIcon fontSize="small" />
                            )
                          ) : null}
                          <Box
                            sx={{
                              width: 4,
                              height: 24,
                              borderRadius: 1,
                              backgroundColor: certif.colorTag,
                              mr: 0.5,
                            }}
                          />
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              color: theme.palette.heal.textPrimary,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {certif.topicName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center" sx={{ width: "11%" }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            fontSize: "0.9rem",
                            color: theme.palette.heal.textPrimary,
                          }}
                        >
                          {certif.averageDisplay || "n/a"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ width: "11%" }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            fontSize: "0.9rem",
                            color: theme.palette.heal.textPrimary,
                          }}
                        >
                          {certif.answeredDisplay}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ width: "11%" }}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: theme.palette.success.main,
                            fontWeight: 800,
                            fontSize: "0.85rem",
                          }}
                        >
                          {certif.passedDisplay}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ width: "11%" }}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: theme.palette.warning.main,
                            fontWeight: 800,
                            fontSize: "0.85rem",
                          }}
                        >
                          {certif.incompleteDisplay}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ width: "11%" }}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: theme.palette.error.main,
                            fontWeight: 800,
                            fontSize: "0.85rem",
                          }}
                        >
                          {certif.wrongDisplay}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Series Rows */}
                    {hasSeries && (
                      <TableRow sx={{ "& td": { py: 0, border: "none" } }}>
                        <TableCell colSpan={6} sx={{ p: 0 }}>
                          <Collapse
                            in={isExpanded}
                            timeout="auto"
                            unmountOnExit
                          >
                            <Table size="small" sx={{ tableLayout: "fixed" }}>
                              <TableBody>
                                {certif.series.map((serie) => (
                                  <TableRow
                                    key={serie.serieId}
                                    sx={{
                                      backgroundColor:
                                        theme.palette.heal.surfaceSubtle,
                                      "&:hover": {
                                        backgroundColor:
                                          theme.palette.heal.surfaceHover,
                                      },
                                    }}
                                  >
                                    <TableCell
                                      sx={{ pl: 4, py: 1.5, width: "45%" }}
                                    >
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: 1,
                                          ml: 2,
                                        }}
                                      >
                                        <Typography
                                          variant="body2"
                                          sx={{
                                            fontWeight: 400,
                                            color:
                                              theme.palette.heal.textSecondary,
                                          }}
                                        >
                                          {serie.serieName}
                                        </Typography>
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      align="center"
                                      sx={{ width: "11%" }}
                                    >
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontWeight: 400,
                                          fontSize: "0.75rem",
                                          color: theme.palette.heal.textMuted,
                                        }}
                                      >
                                        {serie.averageDisplay}
                                      </Typography>
                                    </TableCell>
                                    <TableCell
                                      align="center"
                                      sx={{ width: "11%" }}
                                    >
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontWeight: 400,
                                          fontSize: "0.75rem",
                                          color:
                                            theme.palette.heal.textSecondary,
                                        }}
                                      >
                                        {serie.answeredDisplay}
                                      </Typography>
                                    </TableCell>
                                    <TableCell
                                      align="center"
                                      sx={{ width: "11%" }}
                                    >
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontWeight: 500,
                                          fontSize: "0.75rem",
                                          color: theme.palette.success.main,
                                        }}
                                      >
                                        {serie.passedDisplay}
                                      </Typography>
                                    </TableCell>
                                    <TableCell
                                      align="center"
                                      sx={{ width: "11%" }}
                                    >
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontWeight: 500,
                                          fontSize: "0.75rem",
                                          color: theme.palette.warning.main,
                                        }}
                                      >
                                        {serie.incompleteDisplay}
                                      </Typography>
                                    </TableCell>
                                    <TableCell
                                      align="center"
                                      sx={{ width: "11%" }}
                                    >
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontWeight: 500,
                                          fontSize: "0.75rem",
                                          color: theme.palette.error.main,
                                        }}
                                      >
                                        {serie.wrongDisplay}
                                      </Typography>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

// ===================== MOCK EXAMS VIEW (Table View) =====================
function MockExamsView({
  topics,
  isLoading,
  selectedSession,
  onSessionChange,
}: {
  topics: TopicAnalytics[];
  isLoading: boolean;
  selectedSession?: "2025" | "2026" | "all";
  onSessionChange?: (session: "2025" | "2026" | "all") => void;
}) {
  const theme = useTheme();
  const [collapsedDays, setCollapsedDays] = useState<number[]>([]);
  const [orderBy, setOrderBy] = useState<
    "average" | "answered" | "passed" | "incomplete" | "wrong"
  >("average");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const toggleDay = (dayId: number) => {
    setCollapsedDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((id) => id !== dayId)
        : [...prev, dayId]
    );
  };

  const handleRequestSort = (
    property: "average" | "answered" | "passed" | "incomplete" | "wrong"
  ) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedTopics = useMemo(() => {
    const daySeparators: TopicAnalytics[] = [];
    const normalTopics: TopicAnalytics[] = [];

    topics.forEach((topic) => {
      if (topic.isDaySeparator) {
        daySeparators.push(topic);
      } else {
        normalTopics.push(topic);
      }
    });

    const sorted = [...normalTopics].sort((a, b) => {
      let aVal: number;
      let bVal: number;

      switch (orderBy) {
        case "average":
          aVal = a.average ?? -1;
          bVal = b.average ?? -1;
          break;
        case "answered":
          aVal = a.answered ?? 0;
          bVal = b.answered ?? 0;
          break;
        case "passed":
          aVal = a.passed ?? 0;
          bVal = b.passed ?? 0;
          break;
        case "incomplete":
          aVal = a.incomplete ?? 0;
          bVal = b.incomplete ?? 0;
          break;
        case "wrong":
          aVal = a.wrong ?? 0;
          bVal = b.wrong ?? 0;
          break;
        default:
          return 0;
      }

      return order === "asc" ? aVal - bVal : bVal - aVal;
    });

    // Reconstruct with day separators in original positions
    const result: TopicAnalytics[] = [];
    let sortedIndex = 0;

    topics.forEach((topic) => {
      if (topic.isDaySeparator) {
        result.push(topic);
      } else {
        if (sortedIndex < sorted.length) {
          result.push(sorted[sortedIndex]);
          sortedIndex++;
        }
      }
    });

    return result;
  }, [topics, orderBy, order]);

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        {[1, 2, 3].map((i) => (
          <Box key={i} sx={{ mb: 2 }}>
            <Skeleton variant="rectangular" height={50} />
          </Box>
        ))}
      </Box>
    );
  }

  let currentGroupDay: number | null = null;

  return (
    <Box>
      <Box
        sx={{
          p: 1.5,
          backgroundColor: theme.palette.primary.main,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <QuizIcon sx={{ fontSize: 20 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Mock Exams Results
          </Typography>
        </Box>
        {selectedSession && onSessionChange && (
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <Select
              value={selectedSession}
              onChange={(e) =>
                onSessionChange(e.target.value as "2025" | "2026" | "all")
              }
              sx={{
                backgroundColor: "rgba(255, 255, 255, 0.15)",
                borderRadius: 1.5,
                color: "#fff",
                fontSize: "0.8rem",
                "& .MuiOutlinedInput-notchedOutline": { border: "none" },
                "& .MuiSelect-icon": { color: "#fff" },
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.25)",
                },
              }}
            >
              <MenuItem value="2026">Session 2026</MenuItem>
              <MenuItem value="2025">Session 2025</MenuItem>
              <MenuItem value="all">All Time</MenuItem>
            </Select>
          </FormControl>
        )}
      </Box>

      <TableContainer>
        <Table stickyHeader size="small" sx={{ tableLayout: "fixed" }}>
          <TableHead>
            <TableRow
              sx={{
                "& th": {
                  py: 1.5,
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? theme.palette.heal.bgSecondary
                      : "#f1f5f9",
                  color: theme.palette.heal.textSecondary,
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                },
              }}
            >
              <TableCell sx={{ pl: 2, width: "45%" }}>Certification</TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "average"}
                  direction={orderBy === "average" ? order : "asc"}
                  onClick={() => handleRequestSort("average")}
                >
                  Average
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "answered"}
                  direction={orderBy === "answered" ? order : "asc"}
                  onClick={() => handleRequestSort("answered")}
                >
                  Answered
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "passed"}
                  direction={orderBy === "passed" ? order : "asc"}
                  onClick={() => handleRequestSort("passed")}
                >
                  Passed
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "incomplete"}
                  direction={orderBy === "incomplete" ? order : "asc"}
                  onClick={() => handleRequestSort("incomplete")}
                >
                  Incomplete
                </TableSortLabel>
              </TableCell>
              <TableCell align="center" sx={{ width: "11%" }}>
                <TableSortLabel
                  active={orderBy === "wrong"}
                  direction={orderBy === "wrong" ? order : "asc"}
                  onClick={() => handleRequestSort("wrong")}
                >
                  Wrong
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedTopics.map((topic) => {
              if (topic.isDaySeparator) {
                currentGroupDay = topic.topicId;
                const isCollapsed = collapsedDays.includes(topic.topicId);

                return (
                  <TableRow
                    key={topic.topicId}
                    onClick={() => toggleDay(topic.topicId)}
                    sx={{
                      backgroundColor: "#059669",
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "#047857" },
                    }}
                  >
                    <TableCell
                      colSpan={6}
                      sx={{ py: 1, pl: 2, textAlign: "center" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 1,
                        }}
                      >
                        {isCollapsed ? (
                          <KeyboardArrowDownIcon sx={{ color: "#ecfdf5" }} />
                        ) : (
                          <KeyboardArrowUpIcon sx={{ color: "#ecfdf5" }} />
                        )}
                        <Typography
                          variant="overline"
                          sx={{
                            fontWeight: 800,
                            color: "#ecfdf5",
                            letterSpacing: 1.2,
                          }}
                        >
                          {topic.topicName}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              }

              if (currentGroupDay && collapsedDays.includes(currentGroupDay)) {
                return null;
              }

              return (
                <TableRow
                  key={topic.topicId}
                  sx={{
                    "&:hover": {
                      backgroundColor: theme.palette.heal.surfaceHover,
                    },
                  }}
                >
                  <TableCell sx={{ pl: 2, py: 1.5, width: "45%" }}>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor:
                            topic.colorTag || theme.palette.primary.main,
                        }}
                      />
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {topic.topicName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center" sx={{ width: "11%" }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {topic.averageDisplay || "n/a"}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ width: "11%" }}>
                    <Typography variant="caption">
                      {topic.answeredDisplay}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ width: "11%" }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: theme.palette.success.main,
                        fontWeight: 600,
                      }}
                    >
                      {topic.passedDisplay}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ width: "11%" }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: theme.palette.warning.main,
                        fontWeight: 600,
                      }}
                    >
                      {topic.incompleteDisplay}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ width: "11%" }}>
                    <Typography
                      variant="caption"
                      sx={{ color: theme.palette.error.main, fontWeight: 600 }}
                    >
                      {topic.wrongDisplay}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

// ===================== MAIN COMPONENT =====================
export function AnalyticsDetailTable({
  topics,
  category,
  isLoading,
  certificationSeries,
  selectedSession,
  onSessionChange,
}: AnalyticsDetailTableProps) {
  const theme = useTheme();

  const renderContent = () => {
    switch (category) {
      case "courses_qcm":
        return <CoursesProgressView topics={topics} isLoading={isLoading} />;

      case "objective_series":
        return <ObjectiveSeriesView topics={topics} isLoading={isLoading} />;

      case "certif_series":
        if (certificationSeries && certificationSeries.length > 0) {
          return (
            <CertificationSeriesView
              certifications={certificationSeries}
              isLoading={isLoading}
            />
          );
        }
        // Generate dummy certifications from topics if certificationSeries is empty
        const generatedCertifs: CertificationSeries[] = topics.map((t) => {
          if (t.isDaySeparator) {
            return {
              topicId: t.topicId,
              topicName: t.topicName,
              colorTag: "#transparent",
              isDaySeparator: true,
              average: null,
              averageDisplay: "",
              answered: 0,
              totalQuestions: 0,
              answeredDisplay: "",
              passed: 0,
              passedPercentage: 0,
              passedDisplay: "",
              incomplete: 0,
              incompletePercentage: 0,
              incompleteDisplay: "",
              wrong: 0,
              wrongPercentage: 0,
              wrongDisplay: "",
              series: [],
            };
          }

          return {
            topicId: t.topicId,
            topicName: t.topicName,
            colorTag: t.colorTag || "#8b5cf6",

            // Populate overall stats from the topic itself
            average: t.average,
            averageDisplay: t.averageDisplay,
            answered: t.answered,
            totalQuestions: t.totalQuestions,
            answeredDisplay: t.answeredDisplay,
            passed: t.passed,
            passedPercentage: t.passedPercentage,
            passedDisplay: t.passedDisplay,
            incomplete: t.incomplete,
            incompletePercentage: t.incompletePercentage,
            incompleteDisplay: t.incompleteDisplay,
            wrong: t.wrong,
            wrongPercentage: t.wrongPercentage,
            wrongDisplay: t.wrongDisplay,

            series: Array.from({ length: 3 }, (_, i) => ({
              serieId: t.topicId * 100 + i + 1,
              serieName: `Serie ${i + 1}`,
              average: t.average ? t.average + (Math.random() * 2 - 1) : null,
              averageDisplay: t.average
                ? `${(t.average + (Math.random() * 2 - 1)).toFixed(1)}/20`
                : "n/a",
              answered: Math.floor(t.answered / 3),
              totalQuestions: Math.floor(t.totalQuestions / 3),
              answeredDisplay: `${Math.floor(t.answered / 3)}/${Math.floor(t.totalQuestions / 3)}`,
              passed: Math.floor(t.passed / 3),
              passedPercentage: t.passedPercentage,
              passedDisplay: `${Math.floor(t.passed / 3)} (${t.passedPercentage}%)`,
              incomplete: Math.floor(t.incomplete / 3),
              incompletePercentage: t.incompletePercentage,
              incompleteDisplay: `${Math.floor(t.incomplete / 3)} (${t.incompletePercentage}%)`,
              wrong: Math.floor(t.wrong / 3),
              wrongPercentage: t.wrongPercentage,
              wrongDisplay: `${Math.floor(t.wrong / 3)} (${t.wrongPercentage}%)`,
            })),
          };
        });
        return (
          <CertificationSeriesView
            certifications={generatedCertifs}
            isLoading={isLoading}
          />
        );

      case "mock_exams":
        return (
          <MockExamsView
            topics={topics}
            isLoading={isLoading}
            selectedSession={selectedSession}
            onSessionChange={onSessionChange}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Card
      sx={{
        backgroundColor: theme.palette.heal.surface,
        border: `1px solid ${theme.palette.heal.border}`,
        borderRadius: 3,
        overflow: "hidden",
        boxShadow: theme.palette.heal.glowSm,
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: theme.palette.heal.primary,
          boxShadow: theme.palette.heal.glowMd,
          transform: "translateY(-2px)",
        },
      }}
    >
      {renderContent()}
    </Card>
  );
}

export default AnalyticsDetailTable;
