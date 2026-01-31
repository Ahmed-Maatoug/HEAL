// User Types
export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  phoneNumber?: string
  profilePictureUrl?: string
  role: UserRole
  status: UserStatus
  emailVerified: boolean
  emailVerifiedAt?: string
  onboardingCompletedAt?: string
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

export interface Student {
  id: number
  userId: number
  universityId?: number
  yearOfStudy?: string
  classLevel?: string
  learningStreak: number
  lastStreakDate?: string
  totalStudyTimeMinutes: number
  lastActivityAt?: string
  createdAt: string
  user?: User
}

export interface University {
  id: number
  name: string
  code: string
  city: string
  country: string
}

// Content Types
export type ContentStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED'
export type MediaType = 'PDF' | 'VIDEO' | 'AUDIO' | 'TEXT' | 'INTERACTIVE'

export interface Specialty {
  id: number
  code: string
  title: string
  description?: string
  price: number
  durationWeeks?: number
  level?: string
  targetAudience?: string
  status: ContentStatus
  thumbnailUrl?: string
  createdAt: string
  updatedAt: string
  moduleCount?: number
}

export interface Module {
  id: number
  specialtyId: number
  title: string
  description?: string
  sequence: number
  estimatedHours?: number
  createdAt: string
  chapterCount?: number
}

export interface Chapter {
  id: number
  moduleId: number
  title: string
  description?: string
  sequence: number
  estimatedHours?: number
  createdAt: string
  lessonCount?: number
}

export interface Lesson {
  id: number
  chapterId: number
  title: string
  description?: string
  sequence: number
  mediaType: MediaType
  resourceUrl?: string
  durationMinutes?: number
  isMandatory: boolean
  contentJson?: Record<string, unknown>
  createdAt: string
}

// Exam & QCM Types
export type ExamType = 'QUIZ' | 'MODULE_EXAM' | 'CHAPTER_EXAM' | 'OBJECTIVE_SERIES' | 'CERTIFICATION_SERIES' | 'MOCK_EXAM' | 'FINAL_EXAM' | 'PRACTICE_EXAM'
export type QuestionType = 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE'
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'

export interface Exam {
  id: number
  title: string
  description?: string
  specialtyId?: number
  moduleId?: number
  examType: ExamType
  timeLimitMinutes?: number
  maxScore: number
  passingScore: number
  status: ContentStatus
  createdAt: string
  updatedAt: string
  questionCount?: number
}

export interface Question {
  id: number
  examId: number
  questionText: string
  questionTextAr?: string
  questionType: QuestionType
  difficulty: Difficulty
  points: number
  sequence: number
  lessonId?: number
  explanation?: string
  metadata?: Record<string, unknown>
  createdAt: string
  answers?: Answer[]
}

export interface Answer {
  id: number
  questionId: number
  answerText: string
  answerTextAr?: string
  isCorrect: boolean
  sequence: number
  explanation?: string
  sourceLessonId?: number
  sourceChapterId?: number
}

// Certification Types
export interface CertificationDay {
  id: number
  name: string
  nameFr: string
  description?: string
  sequence: number
}

export interface CertificationSpecialty {
  id: number
  dayId: number
  name: string
  slug: string
  description?: string
  iconUrl?: string
  sequence: number
  isActive: boolean
}

export interface CertificationSeries {
  id: number
  certificationSpecialtyId: number
  examId: number
  name: string
  slug: string
  description?: string
  estimatedTimeMinutes?: number
  difficulty: Difficulty
  sequence: number
  isActive: boolean
}

// Flashcard Types
export interface FlashcardDeck {
  id: number
  studentId?: number
  moduleId?: number
  chapterId?: number
  name: string
  nameFr?: string
  description?: string
  isPublic: boolean
  isPublished?: boolean
  createdAt: string
  updatedAt: string
  cardCount?: number
}

export interface Flashcard {
  id: number
  deckId: number
  front: string
  frontFr?: string
  back: string
  backFr?: string
  sequence: number
  questionId?: number
  lessonId?: number
  tags?: string[]
  createdAt: string
  updatedAt: string
}

// Notification Types
export type NotificationType = 'INFO' | 'WARNING' | 'ERROR' | 'SYSTEM_ANNOUNCEMENT'
export type NotificationCategory = 'ONBOARDING' | 'SECURITY' | 'ACHIEVEMENT' | 'BILLING' | 'SYSTEM'

export interface Notification {
  id: number
  userId: number
  type: NotificationType
  category: NotificationCategory
  title: string
  message: string
  actionUrl?: string
  isRead: boolean
  sentAt: string
  readAt?: string
}

// Dashboard Stats
export interface DashboardStats {
  totalUsers: number
  totalStudents: number
  activeStudents: number
  totalAdmins: number
  totalSpecialties: number
  totalModules: number
  totalChapters: number
  totalLessons: number
  totalExams: number
  totalQuestions: number
  activeUsers7Days: number
}

// Pagination
export interface PaginatedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

// API Response
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// Analytics Types
export interface AnalyticsOverview {
  totalUsers: number
  activeUsers: number
  totalRevenue: number
  totalExamsTaken: number
  averageScore: number
  completionRate: number
  newUsersThisMonth: number
  revenueThisMonth: number
}

export interface EngagementStats {
  dailyActiveUsers: number
  weeklyActiveUsers: number
  monthlyActiveUsers: number
  averageSessionMinutes: number
  totalStudyHours: number
  lessonsCompleted: number
  flashcardsReviewed: number
  examsTaken: number
}

export interface ActiveUsersTrend {
  date: string
  activeUsers: number
}

export interface LearningStats {
  totalExamsTaken: number
  averageScore: number
  passRate: number
  totalQuestionsAnswered: number
  correctAnswerRate: number
  averageTimePerExam: number
  topPerformingSpecialty: string
  lowestPerformingSpecialty: string
}

export interface ExamScoresTrend {
  date: string
  averageScore: number
  examCount: number
}

export interface ProgressBySpecialty {
  specialtyId: number
  specialtyName: string
  enrolledStudents: number
  averageProgress: number
  averageScore: number
  completionRate: number
}

export interface RevenueStats {
  totalRevenue: number
  monthlyRevenue: number
  yearlyRevenue: number
  averageOrderValue: number
  totalTransactions: number
  activeSubscriptions: number
  churnRate: number
  lifetimeValue: number
}

export interface RevenueTrend {
  date: string
  revenue: number
  transactions: number
}

export interface SubscriptionsByPlan {
  planId: number
  planName: string
  activeCount: number
  revenue: number
  percentage: number
}

// Subscription Types
export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PENDING' | 'TRIAL'
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
export type PaymentGateway = 'STRIPE' | 'PAYPAL' | 'CHARGILY' | 'MANUAL'
export type DiscountType = 'PERCENTAGE' | 'FIXED'

export interface SubscriptionPlan {
  id: number
  name: string
  nameFr?: string
  description?: string
  descriptionFr?: string
  priceMonthly: number
  priceYearly: number
  features: string[]
  isActive: boolean
  trialDays: number
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface Subscription {
  id: number
  userId: number
  planId: number
  status: SubscriptionStatus
  startDate: string
  endDate: string
  cancelledAt?: string
  autoRenew: boolean
  createdAt: string
  user?: User
  plan?: SubscriptionPlan
}

export interface Payment {
  id: number
  userId: number
  subscriptionId?: number
  amount: number
  currency: string
  status: PaymentStatus
  gateway: PaymentGateway
  gatewayTransactionId?: string
  description?: string
  metadata?: Record<string, unknown>
  createdAt: string
  user?: User
}

export interface Coupon {
  id: number
  code: string
  discountType: DiscountType
  discountValue: number
  maxUses?: number
  usedCount: number
  validFrom: string
  validUntil: string
  isActive: boolean
  applicablePlans?: number[]
  createdAt: string
}

export interface CouponUsage {
  id: number
  couponId: number
  userId: number
  usedAt: string
  user?: User
}

// Gamification Types
export type StarSourceType = 'LESSON_COMPLETE' | 'EXAM_PASS' | 'STREAK_BONUS' | 'ACHIEVEMENT' | 'REFERRAL' | 'DAILY_LOGIN' | 'ADMIN_GRANT'
export type BadgeType = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND'
export type LeaderboardPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME'

export interface StarTransaction {
  id: number
  studentId: number
  amount: number
  source: StarSourceType
  referenceId?: number
  description?: string
  createdAt: string
  student?: Student
}

export interface Badge {
  id: number
  name: string
  nameFr?: string
  description?: string
  descriptionFr?: string
  iconUrl?: string
  type: BadgeType
  requirement: string
  requirementValue: number
  starsReward: number
  isActive: boolean
  createdAt: string
}

export interface UserBadge {
  id: number
  studentId: number
  badgeId: number
  earnedAt: string
  student?: Student
  badge?: Badge
}

export interface LeaderboardEntry {
  rank: number
  studentId: number
  studentName: string
  profilePictureUrl?: string
  totalStars: number
  university?: string
}

export interface GamificationStats {
  totalStarsAwarded: number
  totalBadgesEarned: number
  averageStarsPerUser: number
  topSource: StarSourceType
  activeStreaks: number
  longestStreak: number
}

export interface StarTrend {
  date: string
  starsAwarded: number
}

export interface StarsBySource {
  source: StarSourceType
  count: number
  percentage: number
}

// Study Planner Types
export type TaskType = 'LESSON' | 'EXAM' | 'FLASHCARD' | 'REVIEW' | 'CUSTOM'
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED'
export type OwnerType = 'STUDENT' | 'ADMIN'

export interface StudyPlanTemplate {
  id: number
  name: string
  nameFr?: string
  description?: string
  descriptionFr?: string
  specialtyId?: number
  durationDays: number
  tasksPerDay: number
  ownerType: OwnerType
  isPublished: boolean
  createdAt: string
  updatedAt: string
  specialty?: Specialty
}

export interface StudyPlan {
  id: number
  studentId: number
  studentName: string
  studentEmail: string
  templateId?: number
  name: string
  examDate?: string
  startDate: string
  endDate: string
  isActive: boolean
  completedTasksCount: number
  totalTasksCount: number
  createdAt: string
  student?: Student
  template?: StudyPlanTemplate
}

export interface StudyTask {
  id: number
  planId: number
  taskType: TaskType
  title: string
  description?: string
  referenceId?: number
  scheduledDate: string
  status: TaskStatus
  completedAt?: string
  sequence: number
  createdAt: string
}

export interface StudyTaskTemplate {
  id: number
  templateId: number
  taskType: TaskType
  title: string
  description?: string
  referenceId?: number
  dayNumber: number
  sequence: number
}

// Mind Map Types
export interface MindMap {
  id: number
  ownerId: number
  ownerName: string
  ownerEmail: string
  ownerType: OwnerType
  moduleId?: number
  moduleTitle?: string
  chapterId?: number
  chapterTitle?: string
  lessonId?: number
  lessonTitle?: string
  title: string
  titleFr?: string
  description?: string
  nodesJson: string
  nodeCount: number
  thumbnailUrl?: string
  isPublished: boolean
  viewCount: number
  createdAt: string
  updatedAt: string
}

export interface MindMapNode {
  id: string
  parentId?: string
  label: string
  labelFr?: string
  color?: string
  x: number
  y: number
  children?: MindMapNode[]
}

// Notebook Types
export interface Note {
  id: number
  studentId: number
  studentName: string
  studentEmail: string
  lessonId?: number
  lessonTitle?: string
  chapterId?: number
  chapterTitle?: string
  title: string
  content: string
  tags?: string[]
  color: string
  isPinned: boolean
  isFavorite: boolean
  createdAt: string
  updatedAt: string
  student?: Student
}

// Healer AI Types
export interface HealerSession {
  id: number
  studentId: number
  title: string
  context?: string
  messagesCount: number
  createdAt: string
  updatedAt: string
  student?: Student
}

export interface HealerMessage {
  id: number
  sessionId: number
  role: 'USER' | 'ASSISTANT'
  content: string
  tokensUsed?: number
  createdAt: string
}

export interface HealerStats {
  totalSessions: number
  totalMessages: number
  totalTokensUsed: number
  averageMessagesPerSession: number
  activeUsersCount: number
  avgTokensPerSession: number
}

export interface HealerUserTokenStats {
  userId: number
  userName: string
  email: string
  sessionCount: number
  totalTokensUsed: number
  avgTokensPerSession: number
  lastActivity: string
}

// Settings Types
export interface SystemSettings {
  siteName: string
  siteNameFr: string
  logoUrl?: string
  faviconUrl?: string
  primaryColor: string
  secondaryColor: string
  maintenanceMode: boolean
  maintenanceMessage?: string
  defaultLanguage: string
  supportEmail: string
  supportPhone?: string
}

export interface EmailSettings {
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPassword: string
  fromEmail: string
  fromName: string
  enableEmailVerification: boolean
}

export interface PaymentSettings {
  stripeEnabled: boolean
  stripePublicKey?: string
  stripeSecretKey?: string
  chargilyEnabled: boolean
  chargilyApiKey?: string
  chargilyApiSecret?: string
  defaultCurrency: string
}

// Feedback Types - Reviews, Error Reports, University Change Requests
export type ErrorReportCategory = 'explanation' | 'statement' | 'duplicate' | 'answers' | 'other'
export type ErrorReportStatus = 'pending' | 'reviewing' | 'resolved' | 'rejected'
export type UniversityChangeRequestStatus = 'pending' | 'approved' | 'rejected'

export interface Review {
  id: number
  userId?: number
  reviewerName: string
  reviewerRole?: string
  reviewerInstitution?: string
  content: string
  rating: number
  isApproved: boolean
  isFeatured: boolean
  adminNotes?: string
  createdAt: string
  updatedAt: string
  userEmail?: string
}

export interface ErrorReport {
  id: number
  userId?: number
  questionId?: number
  examId?: number
  category: ErrorReportCategory
  description?: string
  status: ErrorReportStatus
  adminNotes?: string
  resolvedBy?: number
  resolvedAt?: string
  createdAt: string
  updatedAt: string
  userEmail?: string
  userName?: string
  questionText?: string
  examTitle?: string
}

export interface UniversityChangeRequest {
  id: number
  userId: number
  studentId: number
  currentUniversityId?: number
  requestedUniversityId?: number
  reason?: string
  status: UniversityChangeRequestStatus
  adminNotes?: string
  processedBy?: number
  processedAt?: string
  createdAt: string
  updatedAt: string
  userEmail?: string
  userName?: string
  currentUniversityName?: string
  requestedUniversityName?: string
}

export interface FeedbackStats {
  reviews: {
    total: number
    pending: number
    approved: number
  }
  errorReports: {
    total: number
    pending: number
    resolved: number
  }
  universityChangeRequests: {
    total: number
    pending: number
  }
}

