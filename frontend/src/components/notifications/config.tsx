import {
  EmojiEvents,
  School,
  Campaign,
  Payment,
  InfoOutlined,
  Person,
  Link,
  Grade,
  Timer,
  Autorenew,
  Lock,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  Shield,
  LocalFireDepartment,
  EmojiObjects,
  CardMembership,
  Security,
  Devices,
  Flag,
  Style,
} from "@mui/icons-material";

// Matching NotificationType enum from backend
export type NotificationType =
  // Onboarding
  | "WELCOME"
  | "ONBOARDING_COMPLETE"
  // Security
  | "ACCOUNT_LINKED"
  | "PASSWORD_UPDATED"
  | "PROFILE_UPDATED"
  | "TWO_FACTOR_ENABLED"
  | "TWO_FACTOR_DISABLED"
  | "LOGIN_NEW_DEVICE"
  // Achievement
  | "COURSE_COMPLETED"
  | "SERIES_COMPLETED"
  | "OBJECTIVE_COMPLETED"
  | "LESSON_COMPLETED"
  | "EXAM_COMPLETED"
  | "STREAK_MILESTONE"
  | "FLASHCARD_MASTERY"
  // Billing
  | "PAYMENT_SUCCESS"
  | "SUBSCRIPTION_EXPIRY"
  | "SUBSCRIPTION_UPDATED"
  | "SUBSCRIPTION_RENEWED"
  | "TRIAL_ENDING"
  // System
  | "EXAM_REMINDER"
  | "GRADE_UPDATE"
  | "SYSTEM_ANNOUNCEMENT"
  | "INFO"
  | "WARNING"
  | "ERROR";

export interface NotificationConfigItem {
  icon: React.ElementType;
  color: string;
  label: string;
}

export const notificationConfig: Record<
  NotificationType,
  NotificationConfigItem
> = {
  // ===== ONBOARDING =====
  WELCOME: {
    icon: EmojiEvents,
    color: "#f59e0b", // Amber-500
    label: "Welcome",
  },
  ONBOARDING_COMPLETE: {
    icon: CheckCircle,
    color: "#10b981", // Emerald-500
    label: "Onboarding Complete",
  },

  // ===== SECURITY =====
  ACCOUNT_LINKED: {
    icon: Link,
    color: "#06b6d4", // Cyan-500
    label: "Account Linked",
  },
  PASSWORD_UPDATED: {
    icon: Lock,
    color: "#6b7280", // Gray-500
    label: "Password Updated",
  },
  PROFILE_UPDATED: {
    icon: Person,
    color: "#3b82f6", // Blue-500
    label: "Profile Updated",
  },
  TWO_FACTOR_ENABLED: {
    icon: Shield,
    color: "#10b981", // Emerald-500 (green for security enabled)
    label: "2FA Enabled",
  },
  TWO_FACTOR_DISABLED: {
    icon: Security,
    color: "#f97316", // Orange-500 (warning color)
    label: "2FA Disabled",
  },
  LOGIN_NEW_DEVICE: {
    icon: Devices,
    color: "#8b5cf6", // Violet-500
    label: "New Login",
  },

  // ===== ACHIEVEMENT =====
  COURSE_COMPLETED: {
    icon: EmojiEvents,
    color: "#f59e0b", // Amber-500 (gold for achievement)
    label: "Course Completed",
  },
  SERIES_COMPLETED: {
    icon: EmojiEvents,
    color: "#f59e0b", // Amber-500 (gold for achievement)
    label: "Series Completed",
  },
  OBJECTIVE_COMPLETED: {
    icon: Flag,
    color: "#3b82f6", // Blue-500
    label: "Objective Achieved",
  },
  LESSON_COMPLETED: {
    icon: CheckCircle,
    color: "#10b981", // Emerald-500
    label: "Lesson Complete",
  },
  EXAM_COMPLETED: {
    icon: School,
    color: "#10b981", // Emerald-500 (green for success)
    label: "Exam Completed",
  },
  STREAK_MILESTONE: {
    icon: LocalFireDepartment,
    color: "#f97316", // Orange-500 (fire color)
    label: "Streak Milestone",
  },
  FLASHCARD_MASTERY: {
    icon: Style,
    color: "#8b5cf6", // Violet-500
    label: "Flashcard Mastery",
  },

  // ===== BILLING =====
  PAYMENT_SUCCESS: {
    icon: Payment,
    color: "#10b981", // Emerald-500
    label: "Payment Successful",
  },
  SUBSCRIPTION_EXPIRY: {
    icon: Timer,
    color: "#f97316", // Orange-500
    label: "Subscription Expiring",
  },
  SUBSCRIPTION_UPDATED: {
    icon: Autorenew,
    color: "#3b82f6", // Blue-500
    label: "Subscription Updated",
  },
  SUBSCRIPTION_RENEWED: {
    icon: CardMembership,
    color: "#10b981", // Emerald-500
    label: "Subscription Renewed",
  },
  TRIAL_ENDING: {
    icon: Timer,
    color: "#f97316", // Orange-500
    label: "Trial Ending",
  },

  // ===== SYSTEM =====
  EXAM_REMINDER: {
    icon: School,
    color: "#3b82f6", // Blue-500
    label: "Exam Reminder",
  },
  GRADE_UPDATE: {
    icon: Grade,
    color: "#8b5cf6", // Violet-500
    label: "Grade Update",
  },
  SYSTEM_ANNOUNCEMENT: {
    icon: Campaign,
    color: "#f59e0b", // Amber-500
    label: "Announcement",
  },
  INFO: {
    icon: InfoOutlined,
    color: "#6b7280", // Gray-500
    label: "Information",
  },
  WARNING: {
    icon: Warning,
    color: "#f97316", // Orange-500
    label: "Warning",
  },
  ERROR: {
    icon: ErrorIcon,
    color: "#ef4444", // Red-500
    label: "Error",
  },
};
