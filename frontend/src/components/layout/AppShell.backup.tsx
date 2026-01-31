"use client";

import { ReactNode, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery,
  Tooltip,
  ListItemIcon,
  CircularProgress,
} from "@mui/material";
import {
  Menu as MenuIcon,
  DarkMode,
  LightMode,
  AccountCircle,
  Settings,
  Logout,
  ArrowBackRounded,
} from "@mui/icons-material";
import { useThemeMode } from "@/theme";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { clearSession } from "@/store/slices/authSlice";
import { clearTokens } from "@/lib/apollo";
import Sidebar from "./Sidebar";
import { NotificationsPanel, useNotificationToasts } from "@/components/notifications";
import { useFocusMode } from "@/contexts/FocusModeContext";
import { StatsPill, LeaderboardModal } from "@/components/gamification";

const DRAWER_WIDTH = 240;
const DRAWER_WIDTH_MOBILE = 280;

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { mode, toggleTheme } = useThemeMode();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { isFullFocusMode } = useFocusMode();
  const { ToastContainer } = useNotificationToasts();

  // Get user from Redux auth state
  const user = useAppSelector((state) => state.auth.user);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [pathname, setPathname] = useState<string>("");
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  // Track pathname for focus mode detection
  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  // Track navigation history for back button visibility
  useEffect(() => {
    // Check if there's history to go back to
    const checkHistory = () => {
      // Use sessionStorage to track navigation within the app
      const navHistory = sessionStorage.getItem("navHistory");
      const history = navHistory ? JSON.parse(navHistory) : [];

      // Add current page to history if it's different from the last entry
      const currentPath = window.location.pathname;
      if (history.length === 0 || history[history.length - 1] !== currentPath) {
        history.push(currentPath);
        sessionStorage.setItem("navHistory", JSON.stringify(history));
      }

      // Can go back if there's more than one page in history
      setCanGoBack(history.length > 1);
    };

    checkHistory();

    // Listen for popstate (browser back/forward)
    const handlePopState = () => {
      const navHistory = sessionStorage.getItem("navHistory");
      const history = navHistory ? JSON.parse(navHistory) : [];
      if (history.length > 0) {
        history.pop();
        sessionStorage.setItem("navHistory", JSON.stringify(history));
        setCanGoBack(history.length > 1);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [pathname]);

  // Detect if we're on a focus-capable page (course/series/exam/study-planner pages)
  const isFocusModePage = pathname.includes("/course") ||
                          pathname.includes("/series/") ||
                          pathname.includes("/exam/") ||
                          pathname.includes("/lessons/") ||
                          pathname.includes("/study-planner");

  // Use reduced header in focus mode pages (not full focus)
  const isFocusMode = isFocusModePage && !isFullFocusMode;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    handleProfileMenuClose();
    try {
      // Clear tokens and Redux state
      clearTokens();
      dispatch(clearSession());
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleNavigateToProfile = () => {
    handleProfileMenuClose();
    router.push("/profile");
  };

  const handleNavigateToSettings = () => {
    handleProfileMenuClose();
    router.push("/settings");
  };

  // Handle back navigation
  const handleGoBack = () => {
    const navHistory = sessionStorage.getItem("navHistory");
    const history = navHistory ? JSON.parse(navHistory) : [];

    if (history.length > 1) {
      // Remove current page
      history.pop();
      // Get the previous page
      const previousPage = history[history.length - 1];
      // Update storage (keep previous page as current)
      sessionStorage.setItem("navHistory", JSON.stringify(history));
      // Navigate to previous page
      router.push(previousPage);
    } else {
      // Fallback to browser back
      router.back();
    }
  };

  // Get user display info
  const userEmail = user?.email || "student@medapp.com";
  const firstName = user?.firstName || userEmail.split("@")[0];
  const lastName = user?.lastName || "";
  const fullName = lastName ? `${firstName} ${lastName}` : firstName;
  const userInitials =
    `${firstName.charAt(0)}${lastName.charAt(0) || ""}`.toUpperCase() || "U";
  const avatarUrl = user?.profilePictureUrl || null;

  const isDark = mode === "dark";

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* App Bar - Hidden in full focus mode */}
      {!isFullFocusMode && (
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            width: { md: `calc(100% - var(--app-sidebar-width, 72px))` },
            ml: { md: `var(--app-sidebar-width, 72px)` },
            transition:
              "width 0.3s ease, margin-left 0.3s ease, height 0.3s ease",
            height: isFocusMode ? "48px" : "64px",
            minHeight: isFocusMode ? "48px !important" : "64px !important",
            bgcolor: isDark
              ? "rgba(10, 46, 34, 0.88)"
              : "rgba(238, 247, 244, 0.92)",
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            borderBottom: "1px solid",
            borderColor: "transparent",
            borderImage: isDark
              ? "linear-gradient(90deg, transparent, rgba(45, 212, 168, 0.3), transparent) 1"
              : "linear-gradient(90deg, transparent, rgba(15, 157, 122, 0.25), transparent) 1",
            backgroundImage: "none",
            boxShadow: isDark
              ? "0 4px 30px rgba(0, 0, 0, 0.3), 0 0 40px rgba(45, 212, 168, 0.05)"
              : "0 4px 20px rgba(0, 0, 0, 0.08)",
            "&::after": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "1px",
              background: isDark
                ? "linear-gradient(90deg, transparent, rgba(45, 212, 168, 0.2), transparent)"
                : "linear-gradient(90deg, transparent, rgba(15, 157, 122, 0.15), transparent)",
              pointerEvents: "none",
            },
          }}
        >
        <Toolbar
          sx={{
            gap: isFocusMode ? 1 : 2,
            minHeight: isFocusMode ? "48px !important" : "64px !important",
            height: isFocusMode ? "48px" : "64px",
            padding: isFocusMode ? "0 12px !important" : undefined,
          }}
        >
          {isMobile && (
            <IconButton
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ color: "text.primary" }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* Retour (Back) Button */}
          {canGoBack && (
            <Tooltip title="Retour" placement="bottom">
              <Box
                onClick={handleGoBack}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: isFocusMode ? 1.25 : 1.5,
                  py: isFocusMode ? 0.5 : 0.75,
                  borderRadius: "20px",
                  cursor: "pointer",
                  background: isDark
                    ? "linear-gradient(135deg, rgba(45, 212, 168, 0.12) 0%, rgba(45, 212, 168, 0.06) 100%)"
                    : "linear-gradient(135deg, rgba(15, 157, 122, 0.1) 0%, rgba(15, 157, 122, 0.05) 100%)",
                  border: "1px solid",
                  borderColor: isDark
                    ? "rgba(45, 212, 168, 0.25)"
                    : "rgba(15, 157, 122, 0.2)",
                  transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  "&:hover": {
                    background: isDark
                      ? "linear-gradient(135deg, rgba(45, 212, 168, 0.22) 0%, rgba(45, 212, 168, 0.12) 100%)"
                      : "linear-gradient(135deg, rgba(15, 157, 122, 0.18) 0%, rgba(15, 157, 122, 0.1) 100%)",
                    borderColor: isDark
                      ? "rgba(45, 212, 168, 0.4)"
                      : "rgba(15, 157, 122, 0.35)",
                    boxShadow: isDark
                      ? "0 4px 16px rgba(45, 212, 168, 0.2), 0 0 0 1px rgba(45, 212, 168, 0.1)"
                      : "0 4px 16px rgba(15, 157, 122, 0.15), 0 0 0 1px rgba(15, 157, 122, 0.08)",
                    transform: "translateX(-2px)",
                    "& .retour-icon": {
                      transform: "translateX(-2px)",
                    },
                  },
                  "&:active": {
                    transform: "translateX(-4px) scale(0.98)",
                  },
                  "@media print": {
                    display: "none",
                  },
                }}
              >
                <ArrowBackRounded
                  className="retour-icon"
                  sx={{
                    fontSize: isFocusMode ? 16 : 18,
                    color: isDark ? "#2dd4a8" : "#0f9d7a",
                    transition: "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: isFocusMode ? "0.7rem" : "0.75rem",
                    color: isDark ? "#2dd4a8" : "#0f9d7a",
                    letterSpacing: "0.02em",
                    display: { xs: "none", sm: "block" },
                  }}
                >
                  Retour
                </Typography>
              </Box>
            </Tooltip>
          )}

          <Box sx={{ flexGrow: 1 }} />

          {/* Stats Pill - Stars & Rank */}
          <StatsPill onClick={() => setLeaderboardOpen(true)} />

          {/* Theme Toggle */}
          <Tooltip title={mode === "dark" ? "Light mode" : "Dark mode"}>
            <IconButton
              onClick={toggleTheme}
              sx={{
                color: "text.secondary",
                "@media print": {
                  display: "none",
                },
              }}
              data-tour="theme-toggle"
            >
              {mode === "dark" ? <LightMode /> : <DarkMode />}
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <Box
            sx={{
              "@media print": {
                display: "none",
              },
            }}
          >
            <NotificationsPanel />
          </Box>

          {/* Profile Menu */}
          <IconButton
            onClick={handleProfileMenuOpen}
            sx={{
              p: 0,
              ml: 1,
              "@media print": {
                display: "none",
              },
            }}
            disabled={isLoggingOut}
            data-tour="profile-menu"
          >
            {isLoggingOut ? (
              <CircularProgress
                size={36}
                sx={{ color: isDark ? "#2dd4a8" : "#0f9d7a" }}
              />
            ) : (
              <Avatar
                src={avatarUrl || undefined}
                sx={{
                  width: isFocusMode ? 28 : 32,
                  height: isFocusMode ? 28 : 32,
                  background: isDark
                    ? "linear-gradient(135deg, #2dd4a8 0%, #1fa88a 100%)"
                    : "linear-gradient(135deg, #0f9d7a 0%, #0d8a6b 100%)",
                  fontSize: isFocusMode ? "0.75rem" : "0.875rem",
                  fontWeight: 600,
                  border: "2px solid",
                  borderColor: isDark
                    ? "rgba(45, 212, 168, 0.3)"
                    : "rgba(15, 157, 122, 0.25)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    boxShadow: isDark
                      ? "0 0 15px rgba(45, 212, 168, 0.4)"
                      : "0 0 15px rgba(15, 157, 122, 0.3)",
                  },
                }}
              >
                {userInitials}
              </Avatar>
            )}
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1.5,
                  minWidth: 220,
                  bgcolor: isDark
                    ? "rgba(13, 61, 45, 0.95)"
                    : "rgba(255, 255, 255, 0.98)",
                  backdropFilter: "blur(20px)",
                  WebkitBackdropFilter: "blur(20px)",
                  border: "1px solid",
                  borderColor: isDark
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(15, 157, 122, 0.15)",
                  borderRadius: 3,
                  boxShadow: isDark
                    ? "0 8px 32px rgba(0, 0, 0, 0.4)"
                    : "0 8px 32px rgba(0, 0, 0, 0.1)",
                },
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {fullName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {userEmail}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleNavigateToProfile}>
              <ListItemIcon>
                <AccountCircle fontSize="small" />
              </ListItemIcon>
              Profile
            </MenuItem>
            <MenuItem onClick={handleNavigateToSettings}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              Settings
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={handleLogout}
              sx={{ color: "error.main" }}
              disabled={isLoggingOut}
            >
              <ListItemIcon>
                {isLoggingOut ? (
                  <CircularProgress size={20} color="error" />
                ) : (
                  <Logout fontSize="small" sx={{ color: "error.main" }} />
                )}
              </ListItemIcon>
              {isLoggingOut ? "Logging out..." : "Logout"}
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      )}

      {/* Sidebar - Hidden in full focus mode */}
      {!isFullFocusMode && (
        <Sidebar
          drawerWidth={DRAWER_WIDTH}
          mobileDrawerWidth={DRAWER_WIDTH_MOBILE}
          mobileOpen={mobileOpen}
          onMobileClose={handleDrawerToggle}
          isFocusMode={isFocusMode}
        />
      )}

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: isFullFocusMode ? 0 : { xs: 1, sm: 1.5, md: 2 },
          minHeight: "100vh",
          bgcolor: "background.default",
          pb: isFullFocusMode
            ? 0
            : {
                xs: "calc(16px + env(safe-area-inset-bottom, 0px))",
                md: 2,
              },
          overflowX: "hidden",
        }}
      >
        {!isFullFocusMode && <Toolbar />}
        {children}
      </Box>

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Leaderboard Modal */}
      <LeaderboardModal
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
      />
    </Box>
  );
}
