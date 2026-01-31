"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  LinearProgress,
  Collapse,
  Tooltip,
  useTheme,
  useMediaQuery,
  Theme,
} from "@mui/material";
import {
  Dashboard,
  MenuBook,
  Quiz,
  Layers,
  Assignment,
  ExpandLess,
  ExpandMore,
  WorkspacePremium as PlanIcon,
  Style as FlashcardsIcon,
  MenuBook as NotebookIcon,
  BarChart as AnalyticsIcon,
  Settings as SettingsIcon,
  RecordVoiceOver as CoursesIcon,
  QuestionAnswer as QbankIcon,
  CalendarMonth,
  AccountTree as MindMapIcon,
  PlaylistPlay as PlaylistIcon,
} from "@mui/icons-material";
import ComingSoonBadge from "@/components/common/ComingSoonBadge";

interface NavigationChild {
  title: string;
  href: string;
  comingSoon?: boolean;
}

interface NavigationItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ sx?: object }>;
  children?: NavigationChild[];
  comingSoon?: boolean;
}

const navigationItems: NavigationItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: Dashboard },
  { title: "Study Planner", href: "/study-planner", icon: CalendarMonth },
  { title: "Courses", href: "/courses", icon: CoursesIcon },
  { title: "MindMaps", href: "/mindmaps", icon: MindMapIcon },
  {
    title: "Series",
    href: "/series/objective",
    icon: Layers,
    children: [
      { title: "Objectif", href: "/series/objective" },
      { title: "Certification", href: "/series/certification" },
      { title: "Adaptative", href: "/rectification" },
    ],
  },
  { title: "Exams", href: "/exams", icon: Assignment },
  { title: "Qbank", href: "/qbank", icon: QbankIcon },
  { title: "Flashcards", href: "/flashcards", icon: FlashcardsIcon },
  { title: "Notebook", href: "/notebook", icon: NotebookIcon },
  { title: "Playlist", href: "/notebook/playlist", icon: PlaylistIcon, comingSoon: true },
  { title: "Analytics", href: "/analytics", icon: AnalyticsIcon },
  { title: "Settings", href: "/settings", icon: SettingsIcon },
];

interface PlanInfo {
  title: string;
  label: string;
  color: string;
  expiryDate?: string;
}

const PLANS: Record<string, PlanInfo> = {
  pro: {
    title: "Pro Plan",
    label: "Active",
    color: "#2dd4a8",
    expiryDate: "Dec 31, 2026",
  },
};

interface SidebarProps {
  drawerWidth: number;
  mobileDrawerWidth: number;
  mobileOpen: boolean;
  onMobileClose: () => void;
  isFocusMode?: boolean;
}

export default function Sidebar({
  drawerWidth,
  mobileDrawerWidth,
  mobileOpen,
  onMobileClose,
  isFocusMode = false,
}: SidebarProps) {
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [seriesOpen, setSeriesOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const EXEMPT_ROUTES = [
    "/courses",
    "/course2",
    "/lessons",
    "/series/objective",
    "/series/certification",
    "/exams",
    "/exam",
    "/study-planner",
    "/mindmaps",
  ];
  const isExempt = EXEMPT_ROUTES.some((route) => pathname?.startsWith(route));
  const isCourse2 =
    pathname === "/course2" || pathname?.startsWith("/lessons/2");

  const COLLAPSED_WIDTH = 72;
  // Page names sidebar always visible except for courses, course2, series and exam
  const isExpanded = !isExempt || isHovered;
  const effectiveDesktopWidth = isExpanded ? drawerWidth : COLLAPSED_WIDTH;
  const effectiveMobileWidth = mobileDrawerWidth;

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  // Sync sidebar width with CSS variable for global layout alignment
  useEffect(() => {
    const width = isMobile ? 0 : isExpanded ? drawerWidth : COLLAPSED_WIDTH;
    document.documentElement.style.setProperty(
      "--app-sidebar-width",
      `${width}px`
    );
  }, [isExpanded, isMobile, drawerWidth]);

  // Close series if collapsed
  useEffect(() => {
    if (!isExpanded && !isMobile && seriesOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeriesOpen(false);
    }
  }, [isExpanded, isMobile, seriesOpen]);

  const currentPlan = PLANS["pro"];

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflowX: "hidden",
      }}
    >
      {/* Logo & Brand */}
      <Box
        component={Link}
        href="/dashboard"
        sx={{
          p: isFocusMode ? 1.5 : 2,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          textDecoration: "none",
          transition: "opacity 0.2s ease, height 0.3s ease, padding 0.3s ease",
          "&:hover": { opacity: 0.8 },
          overflow: "hidden",
          whiteSpace: "nowrap",
          height: isFocusMode ? 48 : 64,
          minHeight: isFocusMode ? 48 : 64,
        }}
      >
        <Box
          sx={{
            minWidth: 32,
            width: 32,
            height: 32,
            borderRadius: "50%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: (theme) =>
              theme.palette.mode === "dark"
                ? "0 4px 20px rgba(45, 212, 168, 0.3)"
                : "0 4px 20px rgba(15, 157, 122, 0.25)",
          }}
        >
          <Box
            component="img"
            src="/heal_logo.svg"
            alt="HEAL"
            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Box>
        <Box
          sx={{
            opacity: isExpanded || isMobile ? 1 : 0,
            transition: "opacity 0.2s",
            pointerEvents: isExpanded || isMobile ? "auto" : "none",
          }}
        >
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{
              lineHeight: 1.2,
              background: (theme) =>
                theme.palette.mode === "dark"
                  ? "linear-gradient(135deg, #2dd4a8 0%, #86efac 100%)"
                  : "linear-gradient(135deg, #0f9d7a 0%, #047857 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontStyle: "italic",
              letterSpacing: "0.02em",
            }}
          >
            HEAL
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: (theme) =>
                (theme.palette as any).heal?.textMuted ||
                theme.palette.text.secondary,
              fontWeight: 500,
              letterSpacing: "0.05em",
            }}
          >
            Medical Education
          </Typography>
        </Box>
      </Box>

      <Divider
        sx={{
          borderColor: (theme) =>
            (theme.palette as any).heal?.border || theme.palette.divider,
        }}
      />

      {/* Navigation Items */}
      <List sx={{ flex: 1, px: 1, py: 1.5, overflowX: "hidden" }}>
        {navigationItems.map((item) => {
          const hasChildren =
            (item as any).children && (item as any).children.length > 0;

          // Check if active: exact match OR starts with href AND no other nav item is a better match
          const isActive =
            pathname === item.href ||
            (item.href !== "/" &&
             pathname?.startsWith(item.href + "/") &&
             // Ensure no other nav item is a more specific match
             !navigationItems.some(other =>
               other.href !== item.href &&
               other.href.length > item.href.length &&
               pathname?.startsWith(other.href)
             ));

          const Icon = item.icon;

          return (
            <Box key={item.title}>
              <Tooltip
                title={!isExpanded && !isMobile ? item.title : ""}
                placement="right"
                arrow
              >
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  {hasChildren ? (
                    <ListItemButton
                      component="div"
                      onClick={() => {
                        if (!isExpanded && !isMobile) {
                          setIsHovered(true);
                          setSeriesOpen(true);
                        } else {
                          setSeriesOpen(!seriesOpen);
                        }
                      }}
                    sx={{
                      borderRadius: 1.5,
                      py: { xs: 1.5, md: 0.6 },
                      px: { xs: 2, md: 1 },
                      minHeight: { xs: 52, md: 48 },
                      justifyContent:
                        isExpanded || isMobile ? "initial" : "center",
                      position: "relative",
                      overflow: "hidden",
                      bgcolor: isActive
                        ? (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(45, 212, 168, 0.15)"
                              : "rgba(15, 157, 122, 0.12)"
                        : "transparent",
                      border: "1px solid",
                      borderColor: isActive
                        ? (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(45, 212, 168, 0.3)"
                              : "rgba(15, 157, 122, 0.25)"
                        : "transparent",
                      color: isActive
                        ? (theme: Theme) =>
                            (theme.palette as any).heal?.primary ||
                            theme.palette.primary.main
                        : (theme: Theme) =>
                            (theme.palette as any).heal?.textSecondary ||
                            theme.palette.text.secondary,
                      transition: "transform 0.2s ease, box-shadow 0.2s ease, background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease",
                      "&:hover": {
                        bgcolor: isActive
                          ? (theme) =>
                              theme.palette.mode === "dark"
                                ? "rgba(45, 212, 168, 0.2)"
                                : "rgba(15, 157, 122, 0.15)"
                          : (theme) =>
                              (theme.palette as any).heal?.surfaceSubtle ||
                              theme.palette.action.hover,
                        borderColor: isActive
                          ? (theme) =>
                              theme.palette.mode === "dark"
                                ? "rgba(45, 212, 168, 0.4)"
                                : "rgba(15, 157, 122, 0.35)"
                          : (theme) =>
                              (theme.palette as any).heal?.border ||
                              theme.palette.divider,
                        transform: "translateX(3px)",
                        boxShadow: (theme) =>
                          theme.palette.mode === "dark"
                            ? "0 4px 15px rgba(45, 212, 168, 0.12)"
                            : "0 4px 15px rgba(15, 157, 122, 0.08)",
                      },
                      "&::before": isActive
                        ? {
                            content: '""',
                            position: "absolute",
                            left: 0,
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: 4,
                            height: "65%",
                            borderRadius: "0 4px 4px 0",
                            background: (theme: Theme) =>
                              theme.palette.mode === "dark"
                                ? "linear-gradient(180deg, #2dd4a8 0%, #1fa88a 100%)"
                                : "linear-gradient(180deg, #0f9d7a 0%, #0d8a6b 100%)",
                            boxShadow:
                              theme.palette.mode === "dark"
                                ? "2px 0 8px rgba(45, 212, 168, 0.3)"
                                : "2px 0 8px rgba(15, 157, 122, 0.2)",
                            animation: "healNavSlideIn 0.25s ease-out",
                          }
                        : {},
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 32,
                        color: isActive
                          ? (theme: Theme) =>
                              (theme.palette as any).heal?.primary ||
                              theme.palette.primary.main
                          : (theme: Theme) =>
                              (theme.palette as any).heal?.icon ||
                              theme.palette.text.secondary,
                        transition: "transform 0.2s ease, color 0.3s ease",
                        mr: isExpanded || isMobile ? 1.5 : 0,
                        justifyContent: "center",
                        ".MuiListItemButton-root:hover &": {
                          transform: "scale(1.1)",
                        },
                      }}
                    >
                      <Icon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.title}
                      primaryTypographyProps={{
                        fontSize: { xs: "0.875rem", md: "0.75rem" },
                        fontWeight: isActive ? 600 : 500,
                        noWrap: true,
                      }}
                      sx={{
                        opacity: isExpanded || isMobile ? 1 : 0,
                        display: isExpanded || isMobile ? "block" : "none",
                      }}
                    />
                    {hasChildren &&
                      (isExpanded || isMobile) &&
                      (seriesOpen ? (
                        <ExpandLess sx={{ fontSize: 16 }} />
                      ) : (
                        <ExpandMore sx={{ fontSize: 16 }} />
                      ))}
                  </ListItemButton>
                  ) : (
                    <ListItemButton
                      onClick={() => {
                        if (isMobile) onMobileClose();
                        // Use window.location for reliable navigation
                        window.location.href = item.href;
                      }}
                    sx={{
                      borderRadius: 1.5,
                      py: { xs: 1.5, md: 0.6 },
                      px: { xs: 2, md: 1 },
                      minHeight: { xs: 52, md: 48 },
                      justifyContent:
                        isExpanded || isMobile ? "initial" : "center",
                      position: "relative",
                      overflow: "hidden",
                      bgcolor: isActive
                        ? (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(45, 212, 168, 0.15)"
                              : "rgba(15, 157, 122, 0.12)"
                        : "transparent",
                      border: "1px solid",
                      borderColor: isActive
                        ? (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(45, 212, 168, 0.3)"
                              : "rgba(15, 157, 122, 0.25)"
                        : "transparent",
                      color: isActive
                        ? (theme: Theme) =>
                            (theme.palette as any).heal?.primary ||
                            theme.palette.primary.main
                        : (theme: Theme) =>
                            (theme.palette as any).heal?.textSecondary ||
                            theme.palette.text.secondary,
                      transition: "transform 0.2s ease, box-shadow 0.2s ease, background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease",
                      "&:hover": {
                        bgcolor: isActive
                          ? (theme) =>
                              theme.palette.mode === "dark"
                                ? "rgba(45, 212, 168, 0.2)"
                                : "rgba(15, 157, 122, 0.15)"
                          : (theme) =>
                              (theme.palette as any).heal?.surfaceSubtle ||
                              theme.palette.action.hover,
                        borderColor: isActive
                          ? (theme) =>
                              theme.palette.mode === "dark"
                                ? "rgba(45, 212, 168, 0.4)"
                                : "rgba(15, 157, 122, 0.35)"
                          : (theme) =>
                              (theme.palette as any).heal?.border ||
                              theme.palette.divider,
                        transform: "translateX(3px)",
                        boxShadow: (theme) =>
                          theme.palette.mode === "dark"
                            ? "0 4px 15px rgba(45, 212, 168, 0.12)"
                            : "0 4px 15px rgba(15, 157, 122, 0.08)",
                      },
                      "&::before": isActive
                        ? {
                            content: '""',
                            position: "absolute",
                            left: 0,
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: 4,
                            height: "65%",
                            borderRadius: "0 4px 4px 0",
                            background:
                              theme.palette.mode === "dark"
                                ? "linear-gradient(180deg, #2dd4a8 0%, #1fb58b 100%)"
                                : "linear-gradient(180deg, #0f9d7a 0%, #0d8a6b 100%)",
                            boxShadow:
                              theme.palette.mode === "dark"
                                ? "2px 0 8px rgba(45, 212, 168, 0.3)"
                                : "2px 0 8px rgba(15, 157, 122, 0.2)",
                            animation: "healNavSlideIn 0.25s ease-out",
                          }
                        : {},
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 32,
                        color: isActive
                          ? (theme: Theme) =>
                              (theme.palette as any).heal?.primary ||
                              theme.palette.primary.main
                          : (theme: Theme) =>
                              (theme.palette as any).heal?.icon ||
                              theme.palette.text.secondary,
                        transition: "transform 0.2s ease, color 0.3s ease",
                        mr: isExpanded || isMobile ? 1.5 : 0,
                        justifyContent: "center",
                        ".MuiListItemButton-root:hover &": {
                          transform: "scale(1.1)",
                        },
                      }}
                    >
                      <Icon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box
                          component="span"
                          sx={{
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          {item.title}
                          {item.comingSoon && (isExpanded || isMobile) && (
                            <ComingSoonBadge size="small" />
                          )}
                        </Box>
                      }
                      primaryTypographyProps={{
                        fontSize: { xs: "0.875rem", md: "0.75rem" },
                        fontWeight: isActive ? 600 : 500,
                        noWrap: true,
                      }}
                      sx={{
                        opacity: isExpanded || isMobile ? 1 : 0,
                        display: isExpanded || isMobile ? "block" : "none",
                      }}
                    />
                    {/* Collapsed sidebar dot indicator for Coming Soon items */}
                    {item.comingSoon && !(isExpanded || isMobile) && (
                      <ComingSoonBadge collapsed />
                    )}
                  </ListItemButton>
                  )}
                </ListItem>
              </Tooltip>

              {hasChildren && (item as any).children && (
                <Collapse
                  in={seriesOpen && (isExpanded || isMobile)}
                  timeout="auto"
                  unmountOnExit
                >
                  <List component="div" disablePadding sx={{ ml: 2, mb: 1 }}>
                    {(item as any).children.map(
                      (child: NavigationChild) => {
                        const isChildActive =
                          pathname === child.href ||
                          (child.href !== "/series/objective" &&
                            pathname?.startsWith(child.href));

                        return (
                          <ListItem
                            key={child.title}
                            disablePadding
                            sx={{ mb: 0.25 }}
                          >
                            <ListItemButton
                              component={Link}
                              href={child.href}
                              onClick={() => {
                                if (isMobile) onMobileClose();
                              }}
                              sx={{
                                borderRadius: 1,
                                py: 0.5,
                                px: 1.5,
                                minHeight: 36,
                                bgcolor: isChildActive
                                  ? (theme) =>
                                      theme.palette.mode === "dark"
                                        ? "rgba(45, 212, 168, 0.1)"
                                        : "rgba(15, 157, 122, 0.08)"
                                  : "transparent",
                                color: isChildActive
                                  ? (theme) =>
                                      (theme.palette as any).heal?.primary ||
                                      theme.palette.primary.main
                                  : (theme) =>
                                      (theme.palette as any).heal
                                        ?.textSecondary ||
                                      theme.palette.text.secondary,
                                "&:hover": {
                                  bgcolor: (theme) =>
                                    theme.palette.mode === "dark"
                                      ? "rgba(45, 212, 168, 0.08)"
                                      : "rgba(15, 157, 122, 0.05)",
                                },
                              }}
                            >
                              <ListItemText
                                primary={
                                  <Box
                                    component="span"
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    {child.title}
                                    {child.comingSoon && (
                                      <ComingSoonBadge size="small" />
                                    )}
                                  </Box>
                                }
                                primaryTypographyProps={{
                                  fontSize: "0.7rem",
                                  fontWeight: isChildActive ? 600 : 500,
                                }}
                              />
                            </ListItemButton>
                          </ListItem>
                        );
                      }
                    )}
                  </List>
                </Collapse>
              )}
            </Box>
          );
        })}
      </List>

      <Box
        sx={{
          px: 1.5,
          pb: 1.5,
          opacity: isExpanded || isMobile ? 1 : 0,
          transition: "opacity 0.2s",
        }}
      >
        {(isExpanded || isMobile) && (
          <>
            <Box sx={{ px: 1, pb: 1 }} data-tour="pro-plan-status">
              <Box
                component={Link}
                href="/subscription"
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.05)"
                      : "rgba(255, 255, 255, 0.7)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid",
                  borderColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? `${currentPlan.color}40`
                      : `${currentPlan.color}30`,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  textDecoration: "none",
                  color: currentPlan.color,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(255, 255, 255, 0.9)",
                    borderColor: currentPlan.color,
                    transform: "translateY(-2px)",
                    boxShadow: `0 4px 20px ${currentPlan.color}25`,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: 1.5,
                    bgcolor: `${currentPlan.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <PlanIcon sx={{ fontSize: 18 }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    lineHeight={1.1}
                  >
                    {currentPlan.title}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        lineHeight: 1,
                        fontSize: "0.6rem",
                        color: (theme) =>
                          (theme.palette as any).heal?.textMuted ||
                          theme.palette.text.secondary,
                      }}
                    >
                      {currentPlan.label}
                    </Typography>
                    {currentPlan.expiryDate && (
                      <Typography
                        variant="caption"
                        sx={{
                          display: "block",
                          lineHeight: 1,
                          fontSize: "0.6rem",
                          fontWeight: 600,
                          color: currentPlan.color,
                        }}
                      >
                        {currentPlan.expiryDate}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>

            <Divider
              sx={{
                borderColor: (theme) =>
                  (theme.palette as any).heal?.border || theme.palette.divider,
                mb: 2,
              }}
            />

            <Box sx={{ px: 1, pb: 1 }}>
              <Box
                component={Link}
                href="/analytics"
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.05)"
                      : "rgba(255, 255, 255, 0.7)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid",
                  borderColor: (theme) =>
                    (theme.palette as any).heal?.border ||
                    theme.palette.divider,
                  display: "block",
                  textDecoration: "none",
                  color: "inherit",
                  transition: "all 0.1s ease",
                  "&:hover": {
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(255, 255, 255, 0.9)",
                    borderColor: (theme) =>
                      (theme.palette as any).heal?.primary ||
                      theme.palette.primary.main,
                  },
                }}
              >
                {[
                  { label: "Course", value: 35, color: "#2dd4a8" },
                  { label: "Series", value: 12, color: "#3b82f6" },
                  { label: "Moc Exam", value: 45, color: "#f59e0b" },
                ].map((prog) => (
                  <Box key={prog.label} sx={{ mb: 0.5 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.25,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: "0.6rem",
                          fontWeight: 600,
                          color: (theme) =>
                            (theme.palette as any).heal?.textMuted ||
                            theme.palette.text.secondary,
                        }}
                      >
                        {prog.label}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: "0.6rem",
                          fontWeight: 700,
                          color: prog.color,
                        }}
                      >
                        {prog.value}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={prog.value}
                      sx={{
                        height: 3,
                        borderRadius: 1.5,
                        bgcolor: (theme) =>
                          theme.palette.mode === "dark"
                            ? "rgba(255, 255, 255, 0.05)"
                            : "rgba(0, 0, 0, 0.05)",
                        "& .MuiLinearProgress-bar": {
                          borderRadius: 1.5,
                          bgcolor: prog.color,
                        },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{
        width: { md: effectiveDesktopWidth },
        flexShrink: { md: 0 },
        transition: "width 0.3s ease",
      }}
      data-tour="sidebar"
    >
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: effectiveMobileWidth,
            maxWidth: "85vw",
            boxSizing: "border-box",
            borderRight: "1px solid",
            borderColor: (theme) =>
              (theme.palette as any).heal?.border || theme.palette.divider,
            backgroundImage: "none",
            background: (theme) =>
              theme.palette.mode === "dark"
                ? "linear-gradient(180deg, rgba(2, 18, 8, 0.98) 0%, rgba(4, 30, 16, 0.96) 100%)"
                : "linear-gradient(180deg, rgba(187, 247, 208, 0.96) 0%, rgba(209, 250, 229, 0.94) 100%)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            paddingTop: "env(safe-area-inset-top, 0px)",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          },
          "& .MuiBackdrop-root": {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: effectiveDesktopWidth,
          flexShrink: 0,
          transition: "width 0.3s ease",
          zIndex: 1300,
          pointerEvents: "auto",
          "& .MuiDrawer-paper": {
            width: effectiveDesktopWidth,
            boxSizing: "border-box",
            zIndex: 1300,
            pointerEvents: "auto",
            borderRight: "1px solid",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(45, 212, 168, 0.12)"
                : "rgba(15, 157, 122, 0.15)",
            backgroundImage: "none",
            background: (theme) =>
              theme.palette.mode === "dark"
                ? "linear-gradient(180deg, rgba(2, 18, 8, 0.97) 0%, rgba(4, 30, 16, 0.95) 100%)"
                : "linear-gradient(180deg, rgba(187, 247, 208, 0.95) 0%, rgba(209, 250, 229, 0.92) 100%)",
            boxShadow: (theme) =>
              theme.palette.mode === "dark"
                ? "4px 0 20px rgba(0, 0, 0, 0.25), 0 0 30px rgba(45, 212, 168, 0.03)"
                : "4px 0 15px rgba(0, 0, 0, 0.04)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            overflowX: "hidden",
            transition: "width 0.3s ease",
            // Hide scrollbar
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          },
        }}
        open
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}
