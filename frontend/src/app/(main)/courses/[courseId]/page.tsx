"use client";

import { use, useState, useEffect, memo, useCallback } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Alert,
} from "@mui/material";
import {
  ExpandMore,
  PlayCircle,
  CheckCircle,
  PictureAsPdf,
  School,
  AccessTime,
} from "@mui/icons-material";
import Link from "next/link";
import {
  useGetSpecialtyByIdQuery,
  useGetModulesBySpecialtyQuery,
  useGetChaptersByModuleQuery,
  useGetLessonsByChapterQuery,
  usePrefetch,
} from "@/hooks/useContent";
import {
  getCertificationColor,
  getSpecialtyCodeColor,
} from "@/constants/certificationColors";
import { AccentBar } from "@/components/common/AccentBar";
import { ScrollToTop } from "@/components/common";

// Component to render chapters with their lessons - memoized for performance
const ChapterAccordion = memo(function ChapterAccordion({
  chapter,
  color,
  completedLessonIds,
}: {
  chapter: {
    id: number;
    title: string;
    description?: string;
    resourceCount: number;
  };
  color: string;
  completedLessonIds: number[];
}) {
  // Track if accordion is expanded for lazy loading
  const [isExpanded, setIsExpanded] = useState(false);

  // Only fetch lessons when accordion is expanded (lazy loading)
  const { data: lessons, isLoading } = useGetLessonsByChapterQuery(chapter.id, {
    skip: !isExpanded,
  });

  // Prefetch hook for hover optimization
  const prefetchLessons = usePrefetch("getLessonsByChapter");

  const handleAccordionChange = useCallback(
    (_event: React.SyntheticEvent, expanded: boolean) => {
      setIsExpanded(expanded);
    },
    []
  );

  // Prefetch lessons on hover
  const handleMouseEnter = useCallback(() => {
    if (!isExpanded) {
      prefetchLessons(chapter.id);
    }
  }, [isExpanded, prefetchLessons, chapter.id]);

  const completedInChapter =
    lessons?.filter((l) => completedLessonIds.includes(l.id))?.length || 0;
  const totalInChapter = lessons?.length || chapter.resourceCount || 0;
  const progressPercent =
    totalInChapter > 0
      ? Math.round((completedInChapter / totalInChapter) * 100)
      : 0;

  return (
    <Accordion
      expanded={isExpanded}
      onChange={handleAccordionChange}
      onMouseEnter={handleMouseEnter}
      sx={{
        bgcolor: "background.paper",
        "&:before": { display: "none" },
        borderRadius: 1,
        mb: 1,
        "&.Mui-expanded": { borderRadius: 1 },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMore />}
        sx={{
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1 }}>
          <School sx={{ color: color }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {chapter.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {completedInChapter} / {totalInChapter} lessons completed
            </Typography>
          </Box>
          {progressPercent > 0 && (
            <Chip
              label={`${progressPercent}%`}
              size="small"
              color="success"
              sx={{ fontWeight: 600 }}
            />
          )}
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        {isLoading ? (
          <Box sx={{ p: 2 }}>
            <Skeleton variant="text" />
            <Skeleton variant="text" />
          </Box>
        ) : (
          <List disablePadding>
            {(lessons || []).map((lesson) => (
              <ListItem
                key={lesson.id}
                component={Link}
                href={`/lessons/${lesson.id}`}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  "&:hover": { bgcolor: "action.hover" },
                  textDecoration: "none",
                  color: "inherit",
                  borderLeft: 4,
                  borderLeftColor: completedLessonIds.includes(lesson.id)
                    ? "success.main"
                    : "transparent",
                }}
              >
                <ListItemIcon>
                  {lesson.mediaType === "PDF" ? (
                    <PictureAsPdf
                      sx={{
                        color: completedLessonIds.includes(lesson.id)
                          ? "success.main"
                          : color,
                      }}
                    />
                  ) : (
                    <PlayCircle
                      sx={{
                        color: completedLessonIds.includes(lesson.id)
                          ? "success.main"
                          : color,
                      }}
                    />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={lesson.title}
                  secondary={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <AccessTime sx={{ fontSize: 14 }} />
                      <Typography variant="caption">
                        {lesson.durationMinutes || 0} min
                      </Typography>
                      {completedLessonIds.includes(lesson.id) && (
                        <CheckCircle
                          sx={{
                            fontSize: 16,
                            color: "success.main",
                            ml: "auto",
                          }}
                        />
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </AccordionDetails>
    </Accordion>
  );
});

// Component to render module with its chapters - memoized for performance
const ModuleSection = memo(function ModuleSection({
  module,
  color,
  completedLessonIds,
}: {
  module: { id: number; title: string; description?: string };
  color: string;
  completedLessonIds: number[];
}) {
  const { data: chapters, isLoading } = useGetChaptersByModuleQuery(module.id);

  // Prefetch chapters on hover for upcoming modules
  const prefetchChapters = usePrefetch("getChaptersByModule");

  const handleMouseEnter = useCallback(() => {
    prefetchChapters(module.id);
  }, [prefetchChapters, module.id]);

  if (isLoading) {
    return (
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="text" height={40} />
        <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 1 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ mb: 4 }} onMouseEnter={handleMouseEnter}>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        {module.title}
      </Typography>
      {module.description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {module.description}
        </Typography>
      )}
      {(chapters || []).map((chapter) => (
        <ChapterAccordion
          key={chapter.id}
          chapter={chapter}
          color={color}
          completedLessonIds={completedLessonIds}
        />
      ))}
    </Box>
  );
});

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const resolvedParams = use(params);
  const courseId = parseInt(resolvedParams.courseId);

  const {
    data: specialty,
    isLoading: specialtyLoading,
    error: specialtyError,
  } = useGetSpecialtyByIdQuery(courseId);
  const {
    data: modules,
    isLoading: modulesLoading,
    error: modulesError,
  } = useGetModulesBySpecialtyQuery(courseId);

  // Get color from specialty code or name, with fallback
  const getColor = () => {
    if (specialty?.code) {
      const codeColor = getSpecialtyCodeColor(specialty.code);
      if (codeColor !== "#6b7280") return codeColor;
    }
    if (specialty?.name) {
      return getCertificationColor(specialty.name);
    }
    return "#6b7280";
  };
  const color = getColor();

  // Track completed lessons from localStorage
  const [completedLessonIds, setCompletedLessonIds] = useState<number[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const allCompleted: number[] = [];
      // Get all lesson progress from localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key?.startsWith("lesson_progress_") &&
          localStorage.getItem(key) === "completed"
        ) {
          const lessonId = parseInt(key.replace("lesson_progress_", ""));
          allCompleted.push(lessonId);
        }
      }
      // Use setTimeout to avoid synchronous setState in effect
      setTimeout(() => {
        setCompletedLessonIds(allCompleted);
      }, 0);
    }
  }, []);

  if (specialtyLoading) {
    return (
      <Box>
        <Skeleton
          variant="rectangular"
          height={200}
          sx={{ borderRadius: 2, mb: 3 }}
        />
        <Skeleton variant="text" height={40} />
        <Skeleton variant="text" />
        <Skeleton
          variant="rectangular"
          height={300}
          sx={{ mt: 3, borderRadius: 2 }}
        />
      </Box>
    );
  }

  if (specialtyError || !specialty) {
    return (
      <Box>
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Box>
              <Typography
                component={Link}
                href="/courses"
                variant="h4"
                fontWeight={700}
                sx={{
                  textDecoration: "none",
                  color: "inherit",
                  "&:hover": { opacity: 0.8 },
                }}
              >
                Courses
              </Typography>
              <AccentBar mt={1} mb={0} maxWidth={100} />
            </Box>
          </Box>
        </Box>
        <Alert severity="error">
          Failed to load course. Please check if the backend is running or if
          you have access.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 3 }}>
          <Box>
            <Typography
              component={Link}
              href="/courses"
              variant="h4"
              fontWeight={700}
              sx={{
                textDecoration: "none",
                color: "inherit",
                "&:hover": { opacity: 0.8 },
              }}
            >
              Courses
            </Typography>
            <AccentBar mt={1} mb={0} maxWidth={100} />
          </Box>
          <Typography variant="h4" fontWeight={400} color="text.secondary">
            / {specialty.title}
          </Typography>
        </Box>

        <Card
          sx={{
            background: `linear-gradient(135deg, ${color}40, ${color}20)`,
            border: "none",
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Chip
              label={specialty.code}
              size="small"
              sx={{
                mb: 2,
                bgcolor: `${color}30`,
                color: color,
                fontWeight: 600,
              }}
            />
            <Typography variant="h4" fontWeight={700} gutterBottom>
              {specialty.title}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 3, maxWidth: 600 }}
            >
              {specialty.description || "No description available"}
            </Typography>

            <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <School sx={{ color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  {modules?.length || 0} modules
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <AccessTime sx={{ color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  {specialty.durationWeeks} weeks
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Auth Required Notice */}
      {modulesError && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Sign in with an active subscription to access course content.
        </Alert>
      )}

      {/* Modules and Content */}
      {modulesLoading ? (
        <Box>
          <Skeleton variant="text" height={40} />
          <Skeleton
            variant="rectangular"
            height={200}
            sx={{ borderRadius: 2 }}
          />
        </Box>
      ) : (
        <Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Course Content
          </Typography>

          {/* Add AVC Course for Cardiology (courseId 2) */}
          {courseId === 2 && (
            <Box sx={{ mb: 4 }}>
              <Card
                sx={{
                  bgcolor: "background.paper",
                  borderRadius: 1,
                  mb: 1,
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <School sx={{ color: color }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        AVC (Accidents Vasculaires Cérébraux)
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Comprehensive course on cerebrovascular accidents
                      </Typography>
                    </Box>
                    <Button
                      component={Link}
                      href="/courses/2/avc"
                      variant="contained"
                      startIcon={<PlayCircle />}
                      sx={{
                        bgcolor: color,
                        "&:hover": { bgcolor: color, opacity: 0.9 },
                      }}
                    >
                      Start
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          )}

          {/* Existing modules */}
          {modules && modules.length > 0
            ? modules.map((module) => (
                <ModuleSection
                  key={module.id}
                  module={module}
                  color={color}
                  completedLessonIds={completedLessonIds}
                />
              ))
            : !modulesError && (
                <Alert severity="info">
                  No modules available for this course yet.
                </Alert>
              )}
        </Box>
      )}

      {/* Scroll to Top Button */}
      <ScrollToTop />
    </Box>
  );
}
