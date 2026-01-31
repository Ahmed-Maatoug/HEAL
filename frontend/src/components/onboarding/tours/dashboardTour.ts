import type { TourStep } from "../GuidedTour";
import {
  AutoAwesome,
  Dashboard,
  School,
  Bolt,
  TrendingUp,
  Notifications,
  DarkMode,
  RocketLaunch,
  History,
  WorkspacePremium,
} from "@mui/icons-material";

export const dashboardTourSteps: TourStep[] = [
  // Step 1: Welcome Modal (Center)
  {
    target: "center",
    title: "Welcome to HEAL",
    content:
      "Your journey to medical excellence starts here. Let us show you around!",
    placement: "center",
    icon: AutoAwesome,
  },
  // Step 2: Navigation Sidebar
  {
    target: '[data-tour="sidebar"]',
    title: "Your Navigation Hub",
    content:
      "Access all your learning tools from here — Series, Q-Bank, Flashcards, Notebook, Analytics, and more. Everything is one click away.",
    placement: "right",
    spotlightPadding: 8, // Increased from 0 to prevent spotlight border clipping
    icon: Dashboard,
  },
  // Step 3: Continue Learning
  {
    target: '[data-tour="continue-learning"]',
    title: "Continue Learning",
    content:
      "Pick up exactly where you left off. Your recent courses and progress are always front and center, so you never lose momentum.",
    placement: "right",
    spotlightPadding: 12,
    icon: School,
  },
  // Step 4: Quick Actions
  {
    target: '[data-tour="quick-actions"]',
    title: "Quick Actions",
    content:
      "Jump straight into practice exams, flashcard review, course browsing, or analytics. One-click access to accelerate your learning.",
    placement: "bottom",
    spotlightPadding: 12,
    icon: Bolt,
  },
  // Step 5: Progress Stats
  {
    target: '[data-tour="dashboard-stats"]',
    title: "Track Your Progress",
    content:
      "Monitor your study streak, questions completed, and time invested. These metrics help you stay consistent and measure your growth.",
    placement: "bottom",
    spotlightPadding: 12,
    icon: TrendingUp,
  },
  // Step 6: Updates Feed
  {
    target: '[data-tour="updates-feed"]',
    title: "What's New",
    content:
      "Stay informed about new courses, certifications, features, and special offers. Never miss an important update.",
    placement: "left",
    spotlightPadding: 12,
    icon: Notifications,
    // Fixed position: center-left of screen to avoid overlap with right-side element
    customTooltipPosition: {
      top: "35%",
      left: 250,
    },
  },
  // Step 7: Recent Activity (requires scroll down)
  {
    target: '[data-tour="recent-activity"]',
    title: "Your Recent Activity",
    content:
      "Track your learning history here. See completed exams, courses, and study sessions at a glance. Stay motivated by reviewing your achievements!",
    placement: "top",
    spotlightPadding: 12,
    icon: History,
    // Fixed position: upper area of screen to avoid overlap with bottom element
    customTooltipPosition: {
      top: 100,
      left: "35%",
    },
  },
  // Step 8: Pro Plan Status
  {
    target: '[data-tour="pro-plan-status"]',
    title: "Your Subscription",
    content:
      "View your current plan status and expiry date. Upgrade anytime to unlock premium features and accelerate your learning journey.",
    placement: "top",
    spotlightPadding: 8,
    icon: WorkspacePremium,
  },
  // Step 9: Theme Toggle
  {
    target: '[data-tour="theme-toggle"]',
    title: "Personalize Your Experience",
    content:
      "Switch between dark and light mode for comfortable studying at any time of day. Your preference is saved automatically.",
    placement: "bottom",
    spotlightPadding: 12,
    icon: DarkMode,
    // Fixed position: center of screen to avoid truncation at right edge
    customTooltipPosition: {
      top: 120,
      left: "50%",
    },
  },
  // Step 10: Completion Modal (Center)
  {
    target: "center",
    title: "You're All Set!",
    content:
      "Start with a course or dive into the Q-Bank. Your medical excellence journey begins now!",
    placement: "center",
    icon: RocketLaunch,
  },
];

export const flashcardsTourSteps: TourStep[] = [
  {
    target: '[data-tour="deck-list"]',
    title: "Your Flashcard Decks",
    content:
      "All your flashcard decks are organized here. Click on any deck to start studying or manage cards.",
    placement: "right",
  },
  {
    target: '[data-tour="create-deck"]',
    title: "Create New Deck",
    content:
      "Create custom flashcard decks for any topic. Organize your study materials by subject or specialty.",
    placement: "bottom",
  },
  {
    target: '[data-tour="study-button"]',
    title: "Start Studying",
    content:
      'Click "Study" to begin a spaced repetition session. Cards are shown based on your learning progress.',
    placement: "left",
  },
];

export const notebookTourSteps: TourStep[] = [
  {
    target: '[data-tour="notes-list"]',
    title: "Your Notes",
    content:
      "All your notes are stored here. Pin important notes, add tags, and organize by color.",
    placement: "right",
  },
  {
    target: '[data-tour="create-note"]',
    title: "Create New Note",
    content:
      "Quickly jot down notes during your study sessions. Add tags and colors for better organization.",
    placement: "bottom",
  },
  {
    target: '[data-tour="notes-search"]',
    title: "Search Notes",
    content: "Find any note instantly by searching titles, content, or tags.",
    placement: "bottom",
  },
];
