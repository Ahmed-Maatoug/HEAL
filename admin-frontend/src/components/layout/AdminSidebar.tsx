'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Typography,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Quiz as QuizIcon,
  CardMembership as CertIcon,
  Style as FlashcardIcon,
  Notifications as NotificationIcon,
  ExpandLess,
  ExpandMore,
  MenuBook as ModuleIcon,
  Article as ChapterIcon,
  Description as LessonIcon,
  Category as SpecialtyIcon,
  CalendarMonth as StudyPlannerIcon,
  AccountTree as MindMapIcon,
  ListAlt as SeriesIcon,
  QuestionAnswer as QBankIcon,
  Note as NotebookIcon,
  Analytics as AnalyticsIcon,
  CreditCard as SubscriptionIcon,
  EmojiEvents as GamificationIcon,
  SmartToy as HealerAIIcon,
  Settings as SettingsIcon,
  Feedback as FeedbackIcon,
} from '@mui/icons-material';

const DRAWER_WIDTH = 280;

interface NavItem {
  label: string;
  path?: string;
  icon: React.ReactNode;
  children?: { label: string; path: string }[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: <DashboardIcon />,
  },
  {
    label: 'Users',
    path: '/users',
    icon: <PeopleIcon />,
  },
  {
    label: 'Content',
    icon: <SchoolIcon />,
    children: [
      { label: 'Specialties', path: '/content/specialties' },
      { label: 'Modules', path: '/content/modules' },
      { label: 'Chapters', path: '/content/chapters' },
      { label: 'Lessons', path: '/content/lessons' },
    ],
  },
  {
    label: 'Study Planner',
    icon: <StudyPlannerIcon />,
    children: [
      { label: 'User Plans', path: '/study-planner/user-plans' },
    ],
  },
  {
    label: 'Mind Maps',
    icon: <MindMapIcon />,
    children: [
      { label: 'User Mind Maps', path: '/mind-maps/user-maps' },
    ],
  },
  {
    label: 'Series',
    icon: <SeriesIcon />,
    children: [
      { label: 'Objectives', path: '/series/objectives' },
    ],
  },
  {
    label: 'QCM',
    icon: <QuizIcon />,
    children: [
      { label: 'Exams', path: '/qcm/exams' },
      { label: 'Questions', path: '/qcm/questions' },
    ],
  },
  {
    label: 'QBank',
    icon: <QBankIcon />,
    children: [
      { label: 'All Questions', path: '/qbank' },
      { label: 'Analytics', path: '/qbank/analytics' },
    ],
  },
  {
    label: 'Certifications',
    icon: <CertIcon />,
    children: [
      { label: 'Days', path: '/certifications/days' },
      { label: 'Specialties', path: '/certifications/specialties' },
      { label: 'Series', path: '/certifications/series' },
    ],
  },
  {
    label: 'Flashcards',
    icon: <FlashcardIcon />,
    children: [
      { label: 'Decks', path: '/flashcards/decks' },
      { label: 'Cards', path: '/flashcards/cards' },
    ],
  },
  {
    label: 'Notebooks',
    path: '/notebooks',
    icon: <NotebookIcon />,
  },
  {
    label: 'Analytics',
    icon: <AnalyticsIcon />,
    children: [
      { label: 'Overview', path: '/analytics' },
      { label: 'User Engagement', path: '/analytics/engagement' },
      { label: 'Learning Progress', path: '/analytics/learning' },
      { label: 'Revenue', path: '/analytics/revenue' },
    ],
  },
  {
    label: 'Notifications',
    path: '/notifications',
    icon: <NotificationIcon />,
  },
  {
    label: 'Subscriptions',
    icon: <SubscriptionIcon />,
    children: [
      { label: 'Plans', path: '/subscriptions/plans' },
      { label: 'Payments', path: '/subscriptions/payments' },
      { label: 'Coupons', path: '/subscriptions/coupons' },
    ],
  },
  {
    label: 'Gamification',
    icon: <GamificationIcon />,
    children: [
      { label: 'Star Rules', path: '/gamification/stars' },
      { label: 'Badges', path: '/gamification/badges' },
      { label: 'Leaderboard', path: '/gamification/leaderboard' },
    ],
  },
  {
    label: 'Healer AI',
    path: '/healer-ai',
    icon: <HealerAIIcon />,
  },
  {
    label: 'Feedback',
    icon: <FeedbackIcon />,
    children: [
      { label: 'Reviews', path: '/reviews' },
      { label: 'Error Reports', path: '/error-reports' },
      { label: 'University Requests', path: '/university-requests' },
    ],
  },
  {
    label: 'Settings',
    icon: <SettingsIcon />,
    children: [
      { label: 'General', path: '/settings/general' },
      { label: 'Email', path: '/settings/email' },
      { label: 'Payment', path: '/settings/payment' },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    Content: true,
    QCM: true,
  });

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isActive = (path: string) => pathname === path;
  const isParentActive = (children: { path: string }[]) =>
    children.some((child) => pathname.startsWith(child.path));

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: 'grey.900',
          color: 'white',
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight="bold" color="primary.main">
          Heal Admin
        </Typography>
        <Typography variant="caption" color="grey.500">
          Medical Education Platform
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'grey.800' }} />

      <List sx={{ px: 1 }}>
        {navItems.map((item) => (
          <Box key={item.label}>
            {item.children ? (
              <>
                <ListItemButton
                  onClick={() => toggleMenu(item.label)}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    bgcolor: isParentActive(item.children) ? 'grey.800' : 'transparent',
                    '&:hover': { bgcolor: 'grey.800' },
                  }}
                >
                  <ListItemIcon sx={{ color: 'grey.400', minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                  {openMenus[item.label] ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={openMenus[item.label]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.children.map((child) => (
                      <ListItem key={child.path} disablePadding>
                        <ListItemButton
                          component={Link}
                          href={child.path}
                          sx={{
                            pl: 6,
                            borderRadius: 1,
                            mb: 0.5,
                            bgcolor: isActive(child.path) ? 'primary.dark' : 'transparent',
                            '&:hover': { bgcolor: 'grey.800' },
                          }}
                        >
                          <ListItemText
                            primary={child.label}
                            primaryTypographyProps={{
                              fontSize: '0.875rem',
                              color: isActive(child.path) ? 'white' : 'grey.400',
                            }}
                          />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              </>
            ) : (
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  href={item.path!}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    bgcolor: isActive(item.path!) ? 'primary.dark' : 'transparent',
                    '&:hover': { bgcolor: 'grey.800' },
                  }}
                >
                  <ListItemIcon sx={{ color: 'grey.400', minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            )}
          </Box>
        ))}
      </List>
    </Drawer>
  );
}
