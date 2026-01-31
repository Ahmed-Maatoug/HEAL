"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  CardActionArea,
  Button,
  Chip,
  Grid2 as Grid,
  Alert,
  CircularProgress,
  Divider,
  Stack,
} from "@mui/material";
import {
  WifiOff,
  RefreshCw,
  CheckCircle,
  Wifi,
  Book,
  BookmarkIcon,
  Clock,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface CachedPage {
  url: string;
  title: string;
  cachedAt: number;
  category: "dashboard" | "courses" | "flashcards" | "exams" | "other";
}

interface OfflineStudyData {
  bookmarksCount: number;
  progressItems: number;
  highlightsCount: number;
  lastStudySession?: string;
}

export default function OfflinePage() {
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(true);
  const [cachedPages, setCachedPages] = useState<CachedPage[]>([]);
  const [offlineStudyData, setOfflineStudyData] = useState<OfflineStudyData>({
    bookmarksCount: 0,
    progressItems: 0,
    highlightsCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [lastAttempt, setLastAttempt] = useState<Date | null>(null);

  // Check online status
  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) {
        // Redirect back to dashboard when online
        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      }
    };

    // Initial check
    updateOnlineStatus();

    // Listen for online/offline events
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, [router]);

  // Load cached pages from service worker
  useEffect(() => {
    const loadCachedPages = async () => {
      setIsLoading(true);
      try {
        if ("caches" in window) {
          const cacheNames = await caches.keys();
          const pages: CachedPage[] = [];

          // Key routes to check
          const routesToCheck = [
            { url: "/dashboard", title: "Dashboard", category: "dashboard" as const },
            { url: "/courses", title: "Courses", category: "courses" as const },
            { url: "/flashcards", title: "Flashcards", category: "flashcards" as const },
            { url: "/exams", title: "Exams", category: "exams" as const },
            { url: "/qbank", title: "Q-Bank", category: "exams" as const },
            { url: "/series", title: "Series", category: "courses" as const },
            { url: "/analytics", title: "Analytics", category: "other" as const },
            { url: "/study-planner", title: "Study Planner", category: "other" as const },
          ];

          for (const cacheName of cacheNames) {
            const cache = await caches.open(cacheName);
            const requests = await cache.keys();

            for (const request of requests) {
              const url = new URL(request.url);
              const pathname = url.pathname;

              // Find matching route
              const route = routesToCheck.find((r) =>
                pathname.startsWith(r.url)
              );

              if (route && !pages.find((p) => p.url === route.url)) {
                // Get response to check cache timestamp
                const response = await cache.match(request);
                const date = response?.headers.get("date");
                const cachedAt = date ? new Date(date).getTime() : Date.now();

                pages.push({
                  url: route.url,
                  title: route.title,
                  category: route.category,
                  cachedAt,
                });
              }
            }
          }

          setCachedPages(pages.sort((a, b) => b.cachedAt - a.cachedAt));
        }
      } catch (error) {
        console.error("Error loading cached pages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCachedPages();
  }, []);

  // Load offline study data from localStorage
  useEffect(() => {
    try {
      // Count bookmarks
      const bookmarksStr = localStorage.getItem("bookmarks");
      const bookmarks = bookmarksStr ? JSON.parse(bookmarksStr) : [];

      // Count progress items
      const progressStr = localStorage.getItem("progress");
      const progress = progressStr ? JSON.parse(progressStr) : {};

      // Count highlights
      const highlightsStr = localStorage.getItem("highlights");
      const highlights = highlightsStr ? JSON.parse(highlightsStr) : [];

      // Get last study session
      const lastSessionStr = localStorage.getItem("lastStudySession");

      setOfflineStudyData({
        bookmarksCount: Array.isArray(bookmarks) ? bookmarks.length : 0,
        progressItems: Object.keys(progress).length,
        highlightsCount: Array.isArray(highlights) ? highlights.length : 0,
        lastStudySession: lastSessionStr || undefined,
      });
    } catch (error) {
      console.error("Error loading offline study data:", error);
    }
  }, []);

  const handleRetry = () => {
    setLastAttempt(new Date());
    // Force a network check
    fetch("/manifest.json", { cache: "no-store" })
      .then(() => {
        setIsOnline(true);
        router.push("/dashboard");
      })
      .catch(() => {
        setIsOnline(false);
      });
  };

  const handleNavigate = (url: string) => {
    router.push(url);
  };

  const getCategoryColor = (category: CachedPage["category"]) => {
    switch (category) {
      case "dashboard":
        return "primary";
      case "courses":
        return "secondary";
      case "flashcards":
        return "success";
      case "exams":
        return "warning";
      default:
        return "default";
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4, minHeight: "100vh" }}>
      {/* Header */}
      <Box textAlign="center" mb={4}>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 80,
            height: 80,
            borderRadius: "50%",
            bgcolor: isOnline ? "success.main" : "error.main",
            color: "white",
            mb: 2,
          }}
        >
          {isOnline ? (
            <Wifi size={40} />
          ) : (
            <WifiOff size={40} />
          )}
        </Box>
        <Typography variant="h3" gutterBottom fontWeight="bold">
          {isOnline ? "You're Back Online!" : "You're Offline"}
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={2}>
          {isOnline
            ? "Redirecting you to the dashboard..."
            : "Don't worry! You can still access cached content and study offline."}
        </Typography>

        {!isOnline && (
          <Button
            variant="contained"
            size="large"
            startIcon={<RefreshCw />}
            onClick={handleRetry}
            sx={{ minWidth: 200 }}
          >
            Retry Connection
          </Button>
        )}

        {lastAttempt && !isOnline && (
          <Typography variant="caption" display="block" mt={1} color="text.disabled">
            Last attempt: {lastAttempt.toLocaleTimeString()}
          </Typography>
        )}
      </Box>

      {!isOnline && (
        <>
          <Divider sx={{ my: 4 }} />

          {/* Offline Study Mode */}
          <Box mb={4}>
            <Typography variant="h5" gutterBottom display="flex" alignItems="center" gap={1}>
              <Book size={24} />
              Offline Study Mode
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Access your saved content and continue studying even without internet.
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card>
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                      <BookmarkIcon size={20} />
                      <Typography variant="h6">Bookmarks</Typography>
                    </Stack>
                    <Typography variant="h3" color="primary">
                      {offlineStudyData.bookmarksCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Saved items available
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <Card>
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                      <CheckCircle size={20} />
                      <Typography variant="h6">Progress</Typography>
                    </Stack>
                    <Typography variant="h3" color="secondary">
                      {offlineStudyData.progressItems}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Items tracked
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <Card>
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                      <Clock size={20} />
                      <Typography variant="h6">Last Session</Typography>
                    </Stack>
                    <Typography variant="body1" color="text.primary">
                      {offlineStudyData.lastStudySession
                        ? new Date(offlineStudyData.lastStudySession).toLocaleDateString()
                        : "No data"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Study activity
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Alert severity="info" sx={{ mt: 2 }}>
              <strong>Limited Functionality:</strong> Some features require internet connection.
              Cached content may not include the latest updates.
            </Alert>
          </Box>

          <Divider sx={{ my: 4 }} />

          {/* Cached Pages */}
          <Box>
            <Typography variant="h5" gutterBottom>
              Available Offline Content
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              {cachedPages.length === 0
                ? "No cached pages found. Browse the app while online to cache content."
                : `${cachedPages.length} pages available for offline access`}
            </Typography>

            {isLoading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={2}>
                {cachedPages.map((page) => (
                  <Grid key={page.url} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Card>
                      <CardActionArea onClick={() => handleNavigate(page.url)}>
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" alignItems="start" mb={1}>
                            <Typography variant="h6" component="div">
                              {page.title}
                            </Typography>
                            <Chip
                              label={page.category}
                              size="small"
                              color={getCategoryColor(page.category)}
                            />
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            Cached: {formatTimestamp(page.cachedAt)}
                          </Typography>
                          <Box mt={1}>
                            <Chip
                              icon={<CheckCircle size={14} />}
                              label="Available"
                              size="small"
                              color="success"
                              variant="outlined"
                            />
                          </Box>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </>
      )}

      {isOnline && (
        <Box textAlign="center" py={4}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary" mt={2}>
            Reconnecting...
          </Typography>
        </Box>
      )}
    </Container>
  );
}
