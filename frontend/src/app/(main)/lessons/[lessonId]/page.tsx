"use client";

import { use, useState } from "react";
import dynamic from "next/dynamic";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Breadcrumbs,
  Button,
  IconButton,
  Chip,
  Tabs,
  Tab,
  TextField,
  Skeleton,
  Alert,
  CircularProgress,
} from "@mui/material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import {
  ArrowBack,
  ArrowForward,
  CheckCircle,
  Bookmark,
  BookmarkBorder,
  NoteAdd,
  Download,
  PictureAsPdf,
} from "@mui/icons-material";
import Link from "next/link";
import { useGetLessonByIdQuery } from "@/api/contentApi";

// Dynamic import for PDF Viewer to avoid SSR issues
const PDFViewer = dynamic(() => import("@/components/pdf/PDFViewer"), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
      }}
    >
      <Skeleton variant="rectangular" width="100%" height="100%" />
    </Box>
  ),
});

export default function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = use(params);
  const {
    data: lesson,
    isLoading,
    error,
  } = useGetLessonByIdQuery(parseInt(lessonId));

  const [tabValue, setTabValue] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(`lesson_bookmark_${lessonId}`) === "true";
    }
    return false;
  });
  const [notes, setNotes] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(`lesson_notes_${lessonId}`) || "";
    }
    return "";
  });
  const [isCompleted, setIsCompleted] = useState(() => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem(`lesson_progress_${lessonId}`) === "completed"
      );
    }
    return false;
  });
  const [saving, setSaving] = useState(false);

  const isPdf =
    lesson?.mediaType === "PDF" || lesson?.resourceUrl?.endsWith(".pdf");

  const handleBookmark = () => {
    const newState = !isBookmarked;
    setIsBookmarked(newState);
    if (typeof window !== "undefined") {
      localStorage.setItem(`lesson_bookmark_${lessonId}`, newState.toString());
    }
  };

  const handleSaveNotes = async () => {
    if (!notes.trim()) return;

    setSaving(true);
    try {
      // Simulate API call - in real app this would save to backend
      if (typeof window !== "undefined") {
        localStorage.setItem(`lesson_notes_${lessonId}`, notes);
      }

      // Show success feedback
      setTimeout(() => setSaving(false), 500);
    } catch (error) {
      console.error("Failed to save notes:", error);
      setSaving(false);
    }
  };

  const handleMarkComplete = () => {
    setIsCompleted(true);
    if (typeof window !== "undefined") {
      localStorage.setItem(`lesson_progress_${lessonId}`, "completed");
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Accessing lesson materials..." />
      </Box>
    );
  }

  if (error || !lesson) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load lesson. Please try again later.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link href="/courses" style={{ textDecoration: "none" }}>
          <Typography
            color="text.secondary"
            sx={{ "&:hover": { color: "primary.main" } }}
          >
            Courses
          </Typography>
        </Link>
        <Typography color="text.primary" fontWeight={500}>
          {lesson.title}
        </Typography>
      </Breadcrumbs>

      {/* Lesson Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            {isPdf && (
              <Chip
                icon={<PictureAsPdf />}
                label="PDF"
                size="small"
                sx={{ bgcolor: "error.dark", color: "white" }}
              />
            )}
            <Chip
              label={
                lesson.durationMinutes ? `${lesson.durationMinutes} min` : "N/A"
              }
              size="small"
              variant="outlined"
            />
            {isCompleted && (
              <Chip
                icon={<CheckCircle />}
                label="Completed"
                size="small"
                color="success"
                sx={{ fontWeight: 600 }}
              />
            )}
          </Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            {lesson.title}
          </Typography>
          {lesson.description && (
            <Typography variant="body2" color="text.secondary">
              {lesson.description}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={handleBookmark}>
            {isBookmarked ? <Bookmark color="primary" /> : <BookmarkBorder />}
          </IconButton>
          {lesson.resourceUrl && (
            <IconButton component="a" href={lesson.resourceUrl} download>
              <Download />
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Main Content Area - Split View */}
      <Box sx={{ display: "flex", gap: 3, height: "calc(100vh - 380px)" }}>
        {/* Left Panel - Content */}
        <Card
          sx={{
            flex: 2,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)}>
              <Tab label="Content" />
              {isPdf && <Tab label="PDF Viewer" />}
            </Tabs>
          </Box>

          <CardContent
            sx={{ flex: 1, overflow: "auto", p: tabValue === 1 ? 0 : 3 }}
          >
            {tabValue === 0 ? (
              <Box
                sx={{
                  "& h1": {
                    fontSize: "1.75rem",
                    fontWeight: 700,
                    mb: 2,
                    mt: 0,
                  },
                  "& h2": {
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    mb: 1.5,
                    mt: 3,
                  },
                  "& h3": { fontSize: "1rem", fontWeight: 600, mb: 1, mt: 2 },
                  "& p": { mb: 1.5, lineHeight: 1.7 },
                  "& ul, & ol": { pl: 3, mb: 1.5 },
                  "& li": { mb: 0.5 },
                }}
              >
                {/* Priority: 1. Extracted text content, 2. Description, 3. PDF fallback */}
                {lesson.content?.extractedText ? (
                  <Typography
                    variant="body1"
                    sx={{
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.8,
                      fontSize: "1.1rem",
                    }}
                  >
                    {lesson.content.extractedText}
                  </Typography>
                ) : lesson.description ? (
                  <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                    {lesson.description}
                  </Typography>
                ) : (
                  <Box sx={{ textAlign: "center", py: 4 }}>
                    <PictureAsPdf
                      sx={{ fontSize: 64, color: "error.main", mb: 2 }}
                    />
                    <Typography variant="h6" gutterBottom>
                      PDF Content
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      View PDF tab to see this lesson&apos;s content
                    </Typography>
                  </Box>
                )}
              </Box>
            ) : (
              lesson.resourceUrl && (
                <PDFViewer url={lesson.resourceUrl} title={lesson.title} />
              )
            )}
          </CardContent>
        </Card>

        {/* Right Panel - Notes */}
        <Card sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <NoteAdd sx={{ color: "primary.main" }} />
              <Typography variant="h6" fontWeight={600}>
                My Notes
              </Typography>
              {notes.length > 0 && (
                <Chip
                  label={`${notes.length} chars`}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              )}
            </Box>
          </Box>
          <CardContent
            sx={{ flex: 1, display: "flex", flexDirection: "column" }}
          >
            <TextField
              multiline
              fullWidth
              placeholder="Take notes while studying..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              sx={{
                flex: 1,
                "& .MuiOutlinedInput-root": {
                  height: "100%",
                  alignItems: "flex-start",
                },
                "& .MuiInputBase-input": {
                  height: "100% !important",
                },
              }}
            />
            <Button
              variant="contained"
              onClick={handleSaveNotes}
              sx={{ mt: 2 }}
              disabled={!notes.trim() || saving}
              startIcon={saving ? <CircularProgress size={16} /> : <NoteAdd />}
            >
              {saving ? "Saving..." : "Save Notes"}
            </Button>
          </CardContent>
        </Card>
      </Box>

      {/* Navigation */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mt: 3,
          pt: 2,
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Button
          startIcon={<ArrowBack />}
          onClick={() => window.history.back()}
          variant="outlined"
        >
          Previous Lesson
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleMarkComplete}
          startIcon={isCompleted ? <CheckCircle /> : null}
          disabled={isCompleted}
        >
          {isCompleted ? "Completed" : "Mark as Complete"}
        </Button>
        <Button endIcon={<ArrowForward />} variant="outlined" disabled>
          Next Lesson
        </Button>
      </Box>
    </Box>
  );
}
