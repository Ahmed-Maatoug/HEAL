import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type {
  ApiResponse, PaginatedResult, User, Student, University, Specialty, Module, Chapter, Lesson,
  Exam, Question, Answer, CertificationDay, CertificationSpecialty, CertificationSeries,
  FlashcardDeck, Flashcard, Notification, DashboardStats,
  // Analytics Types
  AnalyticsOverview, EngagementStats, ActiveUsersTrend, LearningStats, ExamScoresTrend,
  ProgressBySpecialty, RevenueStats, RevenueTrend, SubscriptionsByPlan,
  // Subscription Types
  SubscriptionPlan, Subscription, Payment, Coupon, CouponUsage,
  // Gamification Types
  StarTransaction, Badge, UserBadge, LeaderboardEntry, GamificationStats, StarTrend, StarsBySource,
  // Study Planner Types
  StudyPlan, StudyTask,
  // Mind Map Types
  MindMap,
  // Notebook Types
  Note,
  // Healer AI Types
  HealerSession, HealerStats, HealerUserTokenStats,
  // Settings Types
  SystemSettings, EmailSettings, PaymentSettings,
  // Feedback Types
  Review, ErrorReport, UniversityChangeRequest, FeedbackStats
} from '@/types'

const API_URL = process.env.NEXT_PUBLIC_ADMIN_API_URL || 'http://localhost:8081'

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/admin/v1`,
    prepareHeaders: (headers) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: [
    'User', 'Student', 'University', 'Specialty', 'Module', 'Chapter', 'Lesson',
    'Exam', 'Question', 'Answer', 'CertificationDay', 'CertificationSpecialty', 'CertificationSeries',
    'FlashcardDeck', 'Flashcard', 'Notification', 'Dashboard',
    'Analytics', 'SubscriptionPlan', 'Subscription', 'Payment', 'Coupon',
    'StarTransaction', 'Badge', 'Leaderboard', 'Gamification',
    'StudyPlan', 'StudyTask', 'MindMap', 'Note',
    'HealerSession', 'HealerStats', 'Settings',
    'Review', 'ErrorReport', 'UniversityChangeRequest', 'FeedbackStats'
  ],
  endpoints: (builder) => ({
    // Dashboard
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => '/dashboard/stats',
      transformResponse: (response: ApiResponse<DashboardStats>) => response.data!,
      providesTags: ['Dashboard'],
    }),

    // Users
    getUsers: builder.query<PaginatedResult<User>, { page?: number; pageSize?: number; role?: string; status?: string; search?: string }>({
      query: (params) => ({ url: '/users', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<User>>) => response.data!,
      providesTags: ['User'],
    }),
    getUser: builder.query<User, number>({
      query: (id) => `/users/${id}`,
      transformResponse: (response: ApiResponse<User>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),
    createUser: builder.mutation<User, Partial<User> & { password?: string }>({
      query: (body) => ({ url: '/users', method: 'POST', body }),
      transformResponse: (response: ApiResponse<User>) => response.data!,
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation<User, { id: number } & Partial<User>>({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<User>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }, 'User'],
    }),
    deleteUser: builder.mutation<void, number>({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['User'],
    }),
    updateUserStatus: builder.mutation<void, { id: number; status: string }>({
      query: ({ id, status }) => ({ url: `/users/${id}/status`, method: 'PUT', body: { status } }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }, 'User'],
    }),
    updateUserRole: builder.mutation<void, { id: number; role: string }>({
      query: ({ id, role }) => ({ url: `/users/${id}/role`, method: 'PUT', body: { role } }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }, 'User'],
    }),

    // Students
    getStudents: builder.query<PaginatedResult<Student>, { page?: number; pageSize?: number; universityId?: number; search?: string }>({
      query: (params) => ({ url: '/students', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Student>>) => response.data!,
      providesTags: ['Student'],
    }),
    getStudent: builder.query<Student, number>({
      query: (id) => `/students/${id}`,
      transformResponse: (response: ApiResponse<Student>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Student', id }],
    }),

    // Universities
    getUniversities: builder.query<University[], void>({
      query: () => '/universities',
      transformResponse: (response: ApiResponse<University[]>) => response.data!,
      providesTags: ['University'],
    }),
    createUniversity: builder.mutation<University, Partial<University>>({
      query: (body) => ({ url: '/universities', method: 'POST', body }),
      transformResponse: (response: ApiResponse<University>) => response.data!,
      invalidatesTags: ['University'],
    }),
    updateUniversity: builder.mutation<University, { id: number } & Partial<University>>({
      query: ({ id, ...body }) => ({ url: `/universities/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<University>) => response.data!,
      invalidatesTags: ['University'],
    }),
    deleteUniversity: builder.mutation<void, number>({
      query: (id) => ({ url: `/universities/${id}`, method: 'DELETE' }),
      invalidatesTags: ['University'],
    }),

    // Specialties
    getSpecialties: builder.query<PaginatedResult<Specialty>, { page?: number; pageSize?: number; status?: string }>({
      query: (params) => ({ url: '/specialties', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Specialty>>) => response.data!,
      providesTags: ['Specialty'],
    }),
    getSpecialty: builder.query<Specialty, number>({
      query: (id) => `/specialties/${id}`,
      transformResponse: (response: ApiResponse<Specialty>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Specialty', id }],
    }),
    createSpecialty: builder.mutation<Specialty, Partial<Specialty>>({
      query: (body) => ({ url: '/specialties', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Specialty>) => response.data!,
      invalidatesTags: ['Specialty', 'Dashboard'],
    }),
    updateSpecialty: builder.mutation<Specialty, { id: number } & Partial<Specialty>>({
      query: ({ id, ...body }) => ({ url: `/specialties/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Specialty>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'Specialty', id }, 'Specialty'],
    }),
    deleteSpecialty: builder.mutation<void, number>({
      query: (id) => ({ url: `/specialties/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Specialty', 'Dashboard'],
    }),

    // Modules
    getModules: builder.query<PaginatedResult<Module>, { page?: number; pageSize?: number; specialtyId?: number }>({
      query: (params) => ({ url: '/modules', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Module>>) => response.data!,
      providesTags: ['Module'],
    }),
    createModule: builder.mutation<Module, Partial<Module>>({
      query: (body) => ({ url: '/modules', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Module>) => response.data!,
      invalidatesTags: ['Module', 'Specialty', 'Dashboard'],
    }),
    updateModule: builder.mutation<Module, { id: number } & Partial<Module>>({
      query: ({ id, ...body }) => ({ url: `/modules/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Module>) => response.data!,
      invalidatesTags: ['Module'],
    }),
    deleteModule: builder.mutation<void, number>({
      query: (id) => ({ url: `/modules/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Module', 'Specialty', 'Dashboard'],
    }),

    // Chapters
    getChapters: builder.query<PaginatedResult<Chapter>, { page?: number; pageSize?: number; moduleId?: number }>({
      query: (params) => ({ url: '/chapters', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Chapter>>) => response.data!,
      providesTags: ['Chapter'],
    }),
    createChapter: builder.mutation<Chapter, Partial<Chapter>>({
      query: (body) => ({ url: '/chapters', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Chapter>) => response.data!,
      invalidatesTags: ['Chapter', 'Module'],
    }),
    updateChapter: builder.mutation<Chapter, { id: number } & Partial<Chapter>>({
      query: ({ id, ...body }) => ({ url: `/chapters/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Chapter>) => response.data!,
      invalidatesTags: ['Chapter'],
    }),
    deleteChapter: builder.mutation<void, number>({
      query: (id) => ({ url: `/chapters/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Chapter', 'Module'],
    }),

    // Lessons
    getLessons: builder.query<PaginatedResult<Lesson>, { page?: number; pageSize?: number; chapterId?: number }>({
      query: (params) => ({ url: '/lessons', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Lesson>>) => response.data!,
      providesTags: ['Lesson'],
    }),
    createLesson: builder.mutation<Lesson, Partial<Lesson>>({
      query: (body) => ({ url: '/lessons', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Lesson>) => response.data!,
      invalidatesTags: ['Lesson', 'Chapter', 'Dashboard'],
    }),
    updateLesson: builder.mutation<Lesson, { id: number } & Partial<Lesson>>({
      query: ({ id, ...body }) => ({ url: `/lessons/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Lesson>) => response.data!,
      invalidatesTags: ['Lesson'],
    }),
    deleteLesson: builder.mutation<void, number>({
      query: (id) => ({ url: `/lessons/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Lesson', 'Chapter', 'Dashboard'],
    }),

    // Exams
    getExams: builder.query<PaginatedResult<Exam>, { page?: number; pageSize?: number; examType?: string; specialtyId?: number; status?: string }>({
      query: (params) => ({ url: '/exams', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Exam>>) => response.data!,
      providesTags: ['Exam'],
    }),
    getExam: builder.query<Exam, number>({
      query: (id) => `/exams/${id}`,
      transformResponse: (response: ApiResponse<Exam>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Exam', id }],
    }),
    createExam: builder.mutation<Exam, Partial<Exam>>({
      query: (body) => ({ url: '/exams', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Exam>) => response.data!,
      invalidatesTags: ['Exam', 'Dashboard'],
    }),
    updateExam: builder.mutation<Exam, { id: number } & Partial<Exam>>({
      query: ({ id, ...body }) => ({ url: `/exams/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Exam>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'Exam', id }, 'Exam'],
    }),
    deleteExam: builder.mutation<void, number>({
      query: (id) => ({ url: `/exams/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Exam', 'Dashboard'],
    }),

    // Questions
    getQuestionsByExam: builder.query<Question[], number>({
      query: (examId) => `/exams/${examId}/questions`,
      transformResponse: (response: ApiResponse<Question[]>) => response.data!,
      providesTags: ['Question'],
    }),
    getQuestion: builder.query<Question, number>({
      query: (id) => `/questions/${id}`,
      transformResponse: (response: ApiResponse<Question>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Question', id }],
    }),
    createQuestion: builder.mutation<Question, Partial<Question>>({
      query: (body) => ({ url: '/questions', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Question>) => response.data!,
      invalidatesTags: ['Question', 'Exam', 'Dashboard'],
    }),
    updateQuestion: builder.mutation<Question, { id: number } & Partial<Question>>({
      query: ({ id, ...body }) => ({ url: `/questions/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Question>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'Question', id }, 'Question'],
    }),
    deleteQuestion: builder.mutation<void, number>({
      query: (id) => ({ url: `/questions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Question', 'Exam', 'Dashboard'],
    }),

    // Answers - GRANULAR CRUD
    getAnswersByQuestion: builder.query<Answer[], number>({
      query: (questionId) => `/questions/${questionId}/answers`,
      transformResponse: (response: ApiResponse<Answer[]>) => response.data!,
      providesTags: ['Answer'],
    }),
    getAnswer: builder.query<Answer, number>({
      query: (id) => `/answers/${id}`,
      transformResponse: (response: ApiResponse<Answer>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Answer', id }],
    }),
    createAnswer: builder.mutation<Answer, Partial<Answer>>({
      query: (body) => ({ url: '/answers', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Answer>) => response.data!,
      invalidatesTags: ['Answer', 'Question'],
    }),
    updateAnswer: builder.mutation<Answer, { id: number } & Partial<Answer>>({
      query: ({ id, ...body }) => ({ url: `/answers/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Answer>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'Answer', id }, 'Answer'],
    }),
    deleteAnswer: builder.mutation<void, number>({
      query: (id) => ({ url: `/answers/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Answer', 'Question'],
    }),
    updateAnswerSource: builder.mutation<void, { id: number; sourceLessonId?: number; sourceChapterId?: number }>({
      query: ({ id, ...body }) => ({ url: `/answers/${id}/source`, method: 'PUT', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Answer', id }, 'Answer'],
    }),

    // Certification Days
    getCertificationDays: builder.query<CertificationDay[], void>({
      query: () => '/certification-days',
      transformResponse: (response: ApiResponse<CertificationDay[]>) => response.data!,
      providesTags: ['CertificationDay'],
    }),
    createCertificationDay: builder.mutation<CertificationDay, Partial<CertificationDay>>({
      query: (body) => ({ url: '/certification-days', method: 'POST', body }),
      transformResponse: (response: ApiResponse<CertificationDay>) => response.data!,
      invalidatesTags: ['CertificationDay'],
    }),
    updateCertificationDay: builder.mutation<CertificationDay, { id: number } & Partial<CertificationDay>>({
      query: ({ id, ...body }) => ({ url: `/certification-days/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<CertificationDay>) => response.data!,
      invalidatesTags: ['CertificationDay'],
    }),
    deleteCertificationDay: builder.mutation<void, number>({
      query: (id) => ({ url: `/certification-days/${id}`, method: 'DELETE' }),
      invalidatesTags: ['CertificationDay'],
    }),

    // Certification Specialties
    getCertificationSpecialties: builder.query<CertificationSpecialty[], { dayId?: number }>({
      query: (params) => ({ url: '/certification-specialties', params }),
      transformResponse: (response: ApiResponse<CertificationSpecialty[]>) => response.data!,
      providesTags: ['CertificationSpecialty'],
    }),
    createCertificationSpecialty: builder.mutation<CertificationSpecialty, Partial<CertificationSpecialty>>({
      query: (body) => ({ url: '/certification-specialties', method: 'POST', body }),
      transformResponse: (response: ApiResponse<CertificationSpecialty>) => response.data!,
      invalidatesTags: ['CertificationSpecialty'],
    }),
    updateCertificationSpecialty: builder.mutation<CertificationSpecialty, { id: number } & Partial<CertificationSpecialty>>({
      query: ({ id, ...body }) => ({ url: `/certification-specialties/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<CertificationSpecialty>) => response.data!,
      invalidatesTags: ['CertificationSpecialty'],
    }),
    deleteCertificationSpecialty: builder.mutation<void, number>({
      query: (id) => ({ url: `/certification-specialties/${id}`, method: 'DELETE' }),
      invalidatesTags: ['CertificationSpecialty'],
    }),

    // Certification Series
    getCertificationSeries: builder.query<PaginatedResult<CertificationSeries>, { page?: number; pageSize?: number; specialtyId?: number }>({
      query: (params) => ({ url: '/certification-series', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<CertificationSeries>>) => response.data!,
      providesTags: ['CertificationSeries'],
    }),
    createCertificationSeries: builder.mutation<CertificationSeries, Partial<CertificationSeries>>({
      query: (body) => ({ url: '/certification-series', method: 'POST', body }),
      transformResponse: (response: ApiResponse<CertificationSeries>) => response.data!,
      invalidatesTags: ['CertificationSeries'],
    }),
    updateCertificationSeries: builder.mutation<CertificationSeries, { id: number } & Partial<CertificationSeries>>({
      query: ({ id, ...body }) => ({ url: `/certification-series/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<CertificationSeries>) => response.data!,
      invalidatesTags: ['CertificationSeries'],
    }),
    deleteCertificationSeries: builder.mutation<void, number>({
      query: (id) => ({ url: `/certification-series/${id}`, method: 'DELETE' }),
      invalidatesTags: ['CertificationSeries'],
    }),

    // Flashcard Decks
    getFlashcardDecks: builder.query<PaginatedResult<FlashcardDeck>, { page?: number; pageSize?: number; isPublic?: boolean }>({
      query: (params) => ({ url: '/flashcard-decks', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<FlashcardDeck>>) => response.data!,
      providesTags: ['FlashcardDeck'],
    }),
    createFlashcardDeck: builder.mutation<FlashcardDeck, Partial<FlashcardDeck>>({
      query: (body) => ({ url: '/flashcard-decks', method: 'POST', body }),
      transformResponse: (response: ApiResponse<FlashcardDeck>) => response.data!,
      invalidatesTags: ['FlashcardDeck'],
    }),
    updateFlashcardDeck: builder.mutation<FlashcardDeck, { id: number } & Partial<FlashcardDeck>>({
      query: ({ id, ...body }) => ({ url: `/flashcard-decks/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<FlashcardDeck>) => response.data!,
      invalidatesTags: ['FlashcardDeck'],
    }),
    deleteFlashcardDeck: builder.mutation<void, number>({
      query: (id) => ({ url: `/flashcard-decks/${id}`, method: 'DELETE' }),
      invalidatesTags: ['FlashcardDeck'],
    }),

    // Flashcards
    getFlashcards: builder.query<PaginatedResult<Flashcard>, { page?: number; pageSize?: number; deckId: number }>({
      query: (params) => ({ url: '/flashcards', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Flashcard>>) => response.data!,
      providesTags: ['Flashcard'],
    }),
    createFlashcard: builder.mutation<Flashcard, Partial<Flashcard>>({
      query: (body) => ({ url: '/flashcards', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Flashcard>) => response.data!,
      invalidatesTags: ['Flashcard', 'FlashcardDeck'],
    }),
    updateFlashcard: builder.mutation<Flashcard, { id: number } & Partial<Flashcard>>({
      query: ({ id, ...body }) => ({ url: `/flashcards/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Flashcard>) => response.data!,
      invalidatesTags: ['Flashcard'],
    }),
    deleteFlashcard: builder.mutation<void, number>({
      query: (id) => ({ url: `/flashcards/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Flashcard', 'FlashcardDeck'],
    }),

    // Notifications
    getNotifications: builder.query<PaginatedResult<Notification>, { page?: number; pageSize?: number; category?: string }>({
      query: (params) => ({ url: '/notifications', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Notification>>) => response.data!,
      providesTags: ['Notification'],
    }),
    broadcastNotification: builder.mutation<{ sentCount: number; message: string }, { type?: string; category?: string; title: string; message: string; actionUrl?: string }>({
      query: (body) => ({ url: '/notifications/broadcast', method: 'POST', body }),
      transformResponse: (response: ApiResponse<{ sentCount: number; message: string }>) => response.data!,
      invalidatesTags: ['Notification'],
    }),
    sendNotification: builder.mutation<void, { userIds: number[]; type?: string; category?: string; title: string; message: string; actionUrl?: string }>({
      query: (body) => ({ url: '/notifications/send', method: 'POST', body }),
      invalidatesTags: ['Notification'],
    }),
    deleteNotification: builder.mutation<void, number>({
      query: (id) => ({ url: `/notifications/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Notification'],
    }),

    // ==================== ANALYTICS ====================
    getAnalyticsOverview: builder.query<AnalyticsOverview, void>({
      query: () => '/analytics/overview',
      transformResponse: (response: ApiResponse<AnalyticsOverview>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getEngagementStats: builder.query<EngagementStats, void>({
      query: () => '/analytics/engagement',
      transformResponse: (response: ApiResponse<EngagementStats>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getActiveUsersTrend: builder.query<ActiveUsersTrend[], { days?: number }>({
      query: (params) => ({ url: '/analytics/engagement/trend', params }),
      transformResponse: (response: ApiResponse<ActiveUsersTrend[]>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getLearningStats: builder.query<LearningStats, void>({
      query: () => '/analytics/learning',
      transformResponse: (response: ApiResponse<LearningStats>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getExamScoresTrend: builder.query<ExamScoresTrend[], { days?: number }>({
      query: (params) => ({ url: '/analytics/learning/scores-trend', params }),
      transformResponse: (response: ApiResponse<ExamScoresTrend[]>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getProgressBySpecialty: builder.query<ProgressBySpecialty[], void>({
      query: () => '/analytics/learning/by-specialty',
      transformResponse: (response: ApiResponse<ProgressBySpecialty[]>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getRevenueStats: builder.query<RevenueStats, void>({
      query: () => '/analytics/revenue',
      transformResponse: (response: ApiResponse<RevenueStats>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getRevenueTrend: builder.query<RevenueTrend[], { days?: number }>({
      query: (params) => ({ url: '/analytics/revenue/trend', params }),
      transformResponse: (response: ApiResponse<RevenueTrend[]>) => response.data!,
      providesTags: ['Analytics'],
    }),
    getSubscriptionsByPlan: builder.query<SubscriptionsByPlan[], void>({
      query: () => '/analytics/revenue/by-plan',
      transformResponse: (response: ApiResponse<SubscriptionsByPlan[]>) => response.data!,
      providesTags: ['Analytics'],
    }),

    // ==================== SUBSCRIPTION PLANS ====================
    getSubscriptionPlans: builder.query<SubscriptionPlan[], void>({
      query: () => '/subscription-plans',
      transformResponse: (response: ApiResponse<SubscriptionPlan[]>) => response.data!,
      providesTags: ['SubscriptionPlan'],
    }),
    getSubscriptionPlan: builder.query<SubscriptionPlan, number>({
      query: (id) => `/subscription-plans/${id}`,
      transformResponse: (response: ApiResponse<SubscriptionPlan>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'SubscriptionPlan', id }],
    }),
    createSubscriptionPlan: builder.mutation<SubscriptionPlan, Partial<SubscriptionPlan>>({
      query: (body) => ({ url: '/subscription-plans', method: 'POST', body }),
      transformResponse: (response: ApiResponse<SubscriptionPlan>) => response.data!,
      invalidatesTags: ['SubscriptionPlan'],
    }),
    updateSubscriptionPlan: builder.mutation<SubscriptionPlan, { id: number } & Partial<SubscriptionPlan>>({
      query: ({ id, ...body }) => ({ url: `/subscription-plans/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<SubscriptionPlan>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'SubscriptionPlan', id }, 'SubscriptionPlan'],
    }),
    deleteSubscriptionPlan: builder.mutation<void, number>({
      query: (id) => ({ url: `/subscription-plans/${id}`, method: 'DELETE' }),
      invalidatesTags: ['SubscriptionPlan'],
    }),

    // ==================== SUBSCRIPTIONS ====================
    getSubscriptions: builder.query<PaginatedResult<Subscription>, { page?: number; pageSize?: number; status?: string; planId?: number }>({
      query: (params) => ({ url: '/subscriptions', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Subscription>>) => response.data!,
      providesTags: ['Subscription'],
    }),
    getSubscription: builder.query<Subscription, number>({
      query: (id) => `/subscriptions/${id}`,
      transformResponse: (response: ApiResponse<Subscription>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Subscription', id }],
    }),
    updateSubscriptionStatus: builder.mutation<void, { id: number; status: string }>({
      query: ({ id, status }) => ({ url: `/subscriptions/${id}/status`, method: 'PUT', body: { status } }),
      invalidatesTags: ['Subscription'],
    }),

    // ==================== PAYMENTS ====================
    getPayments: builder.query<PaginatedResult<Payment>, { page?: number; pageSize?: number; status?: string; gateway?: string }>({
      query: (params) => ({ url: '/payments', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Payment>>) => response.data!,
      providesTags: ['Payment'],
    }),
    getPayment: builder.query<Payment, number>({
      query: (id) => `/payments/${id}`,
      transformResponse: (response: ApiResponse<Payment>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Payment', id }],
    }),
    refundPayment: builder.mutation<void, number>({
      query: (id) => ({ url: `/payments/${id}/refund`, method: 'POST' }),
      invalidatesTags: ['Payment'],
    }),

    // ==================== COUPONS ====================
    getCoupons: builder.query<Coupon[], void>({
      query: () => '/coupons',
      transformResponse: (response: ApiResponse<Coupon[]>) => response.data!,
      providesTags: ['Coupon'],
    }),
    getCoupon: builder.query<Coupon, number>({
      query: (id) => `/coupons/${id}`,
      transformResponse: (response: ApiResponse<Coupon>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Coupon', id }],
    }),
    createCoupon: builder.mutation<Coupon, Partial<Coupon>>({
      query: (body) => ({ url: '/coupons', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Coupon>) => response.data!,
      invalidatesTags: ['Coupon'],
    }),
    updateCoupon: builder.mutation<Coupon, { id: number } & Partial<Coupon>>({
      query: ({ id, ...body }) => ({ url: `/coupons/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Coupon>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'Coupon', id }, 'Coupon'],
    }),
    deleteCoupon: builder.mutation<void, number>({
      query: (id) => ({ url: `/coupons/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Coupon'],
    }),
    getCouponUsage: builder.query<CouponUsage[], number>({
      query: (couponId) => `/coupons/${couponId}/usage`,
      transformResponse: (response: ApiResponse<CouponUsage[]>) => response.data!,
      providesTags: ['Coupon'],
    }),

    // ==================== GAMIFICATION - STARS ====================
    getStarTransactions: builder.query<PaginatedResult<StarTransaction>, { page?: number; pageSize?: number; source?: string; studentId?: number }>({
      query: (params) => ({ url: '/gamification/stars', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<StarTransaction>>) => response.data!,
      providesTags: ['StarTransaction'],
    }),
    grantStars: builder.mutation<void, { studentId: number; amount: number; description?: string }>({
      query: (body) => ({ url: '/gamification/stars/grant', method: 'POST', body }),
      invalidatesTags: ['StarTransaction', 'Leaderboard'],
    }),
    getGamificationStats: builder.query<GamificationStats, void>({
      query: () => '/gamification/stats',
      transformResponse: (response: ApiResponse<GamificationStats>) => response.data!,
      providesTags: ['Gamification'],
    }),
    getStarTrend: builder.query<StarTrend[], { days?: number }>({
      query: (params) => ({ url: '/gamification/stars/trend', params }),
      transformResponse: (response: ApiResponse<StarTrend[]>) => response.data!,
      providesTags: ['Gamification'],
    }),
    getStarsBySource: builder.query<StarsBySource[], void>({
      query: () => '/gamification/stars/by-source',
      transformResponse: (response: ApiResponse<StarsBySource[]>) => response.data!,
      providesTags: ['Gamification'],
    }),

    // ==================== GAMIFICATION - BADGES ====================
    getBadges: builder.query<Badge[], void>({
      query: () => '/gamification/badges',
      transformResponse: (response: ApiResponse<Badge[]>) => response.data!,
      providesTags: ['Badge'],
    }),
    getBadge: builder.query<Badge, number>({
      query: (id) => `/gamification/badges/${id}`,
      transformResponse: (response: ApiResponse<Badge>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Badge', id }],
    }),
    createBadge: builder.mutation<Badge, Partial<Badge>>({
      query: (body) => ({ url: '/gamification/badges', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Badge>) => response.data!,
      invalidatesTags: ['Badge'],
    }),
    updateBadge: builder.mutation<Badge, { id: number } & Partial<Badge>>({
      query: ({ id, ...body }) => ({ url: `/gamification/badges/${id}`, method: 'PUT', body }),
      transformResponse: (response: ApiResponse<Badge>) => response.data!,
      invalidatesTags: (result, error, { id }) => [{ type: 'Badge', id }, 'Badge'],
    }),
    deleteBadge: builder.mutation<void, number>({
      query: (id) => ({ url: `/gamification/badges/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Badge'],
    }),
    getUserBadges: builder.query<UserBadge[], number>({
      query: (studentId) => `/gamification/badges/user/${studentId}`,
      transformResponse: (response: ApiResponse<UserBadge[]>) => response.data!,
      providesTags: ['Badge'],
    }),

    // ==================== GAMIFICATION - LEADERBOARD ====================
    getLeaderboard: builder.query<LeaderboardEntry[], { period?: string; limit?: number }>({
      query: (params) => ({ url: '/gamification/leaderboard', params }),
      transformResponse: (response: ApiResponse<LeaderboardEntry[]>) => response.data!,
      providesTags: ['Leaderboard'],
    }),

    // ==================== STUDY PLANNER - USER PLANS (READ-ONLY) ====================
    getStudyPlans: builder.query<PaginatedResult<StudyPlan>, { page?: number; pageSize?: number; studentId?: number; isActive?: boolean }>({
      query: (params) => ({ url: '/study-planner/plans', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<StudyPlan>>) => response.data!,
      providesTags: ['StudyPlan'],
    }),
    getStudyPlan: builder.query<StudyPlan, number>({
      query: (id) => `/study-planner/plans/${id}`,
      transformResponse: (response: ApiResponse<StudyPlan>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'StudyPlan', id }],
    }),
    getStudyTasks: builder.query<StudyTask[], number>({
      query: (planId) => `/study-planner/plans/${planId}/tasks`,
      transformResponse: (response: ApiResponse<StudyTask[]>) => response.data!,
      providesTags: ['StudyTask'],
    }),

    // ==================== MIND MAPS (READ-ONLY) ====================
    getMindMaps: builder.query<PaginatedResult<MindMap>, { page?: number; pageSize?: number; studentId?: number }>({
      query: (params) => ({ url: '/mind-maps', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<MindMap>>) => response.data!,
      providesTags: ['MindMap'],
    }),
    getMindMap: builder.query<MindMap, number>({
      query: (id) => `/mind-maps/${id}`,
      transformResponse: (response: ApiResponse<MindMap>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'MindMap', id }],
    }),

    // ==================== NOTEBOOKS (READ-ONLY) ====================
    getNotes: builder.query<PaginatedResult<Note>, { page?: number; pageSize?: number; studentId?: number }>({
      query: (params) => ({ url: '/notes', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Note>>) => response.data!,
      providesTags: ['Note'],
    }),
    getNote: builder.query<Note, number>({
      query: (id) => `/notes/${id}`,
      transformResponse: (response: ApiResponse<Note>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Note', id }],
    }),

    // ==================== HEALER AI (TOKEN USAGE FOCUSED) ====================
    getHealerStats: builder.query<HealerStats, void>({
      query: () => '/healer/stats',
      transformResponse: (response: ApiResponse<HealerStats>) => response.data!,
      providesTags: ['HealerStats'],
    }),
    getHealerUserStats: builder.query<PaginatedResult<HealerUserTokenStats>, { page?: number; pageSize?: number }>({
      query: (params) => ({ url: '/healer/user-stats', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<HealerUserTokenStats>>) => response.data!,
      providesTags: ['HealerStats'],
    }),
    getHealerSessions: builder.query<PaginatedResult<HealerSession>, { page?: number; pageSize?: number; studentId?: number }>({
      query: (params) => ({ url: '/healer/sessions', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<HealerSession>>) => response.data!,
      providesTags: ['HealerSession'],
    }),

    // ==================== SETTINGS ====================
    getSystemSettings: builder.query<SystemSettings, void>({
      query: () => '/settings/system',
      transformResponse: (response: ApiResponse<SystemSettings>) => response.data!,
      providesTags: ['Settings'],
    }),
    updateSystemSettings: builder.mutation<SystemSettings, Partial<SystemSettings>>({
      query: (body) => ({ url: '/settings/system', method: 'PUT', body }),
      transformResponse: (response: ApiResponse<SystemSettings>) => response.data!,
      invalidatesTags: ['Settings'],
    }),
    getEmailSettings: builder.query<EmailSettings, void>({
      query: () => '/settings/email',
      transformResponse: (response: ApiResponse<EmailSettings>) => response.data!,
      providesTags: ['Settings'],
    }),
    updateEmailSettings: builder.mutation<EmailSettings, Partial<EmailSettings>>({
      query: (body) => ({ url: '/settings/email', method: 'PUT', body }),
      transformResponse: (response: ApiResponse<EmailSettings>) => response.data!,
      invalidatesTags: ['Settings'],
    }),
    getPaymentSettings: builder.query<PaymentSettings, void>({
      query: () => '/settings/payment',
      transformResponse: (response: ApiResponse<PaymentSettings>) => response.data!,
      providesTags: ['Settings'],
    }),
    updatePaymentSettings: builder.mutation<PaymentSettings, Partial<PaymentSettings>>({
      query: (body) => ({ url: '/settings/payment', method: 'PUT', body }),
      transformResponse: (response: ApiResponse<PaymentSettings>) => response.data!,
      invalidatesTags: ['Settings'],
    }),

    // ==================== FEEDBACK - REVIEWS ====================
    getReviews: builder.query<PaginatedResult<Review>, { page?: number; pageSize?: number; isApproved?: string }>({
      query: (params) => ({ url: '/reviews', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<Review>>) => response.data!,
      providesTags: ['Review'],
    }),
    getReview: builder.query<Review, number>({
      query: (id) => `/reviews/${id}`,
      transformResponse: (response: ApiResponse<Review>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'Review', id }],
    }),
    updateReview: builder.mutation<void, { id: number; isApproved: boolean; isFeatured: boolean; adminNotes?: string }>({
      query: ({ id, ...body }) => ({ url: `/reviews/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Review', 'FeedbackStats'],
    }),
    deleteReview: builder.mutation<void, number>({
      query: (id) => ({ url: `/reviews/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Review', 'FeedbackStats'],
    }),

    // ==================== FEEDBACK - ERROR REPORTS ====================
    getErrorReports: builder.query<PaginatedResult<ErrorReport>, { page?: number; pageSize?: number; status?: string; category?: string }>({
      query: (params) => ({ url: '/error-reports', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<ErrorReport>>) => response.data!,
      providesTags: ['ErrorReport'],
    }),
    getErrorReport: builder.query<ErrorReport, number>({
      query: (id) => `/error-reports/${id}`,
      transformResponse: (response: ApiResponse<ErrorReport>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'ErrorReport', id }],
    }),
    updateErrorReportStatus: builder.mutation<void, { id: number; status: string; adminNotes?: string }>({
      query: ({ id, ...body }) => ({ url: `/error-reports/${id}/status`, method: 'PUT', body }),
      invalidatesTags: ['ErrorReport', 'FeedbackStats'],
    }),
    deleteErrorReport: builder.mutation<void, number>({
      query: (id) => ({ url: `/error-reports/${id}`, method: 'DELETE' }),
      invalidatesTags: ['ErrorReport', 'FeedbackStats'],
    }),

    // ==================== FEEDBACK - UNIVERSITY CHANGE REQUESTS ====================
    getUniversityChangeRequests: builder.query<PaginatedResult<UniversityChangeRequest>, { page?: number; pageSize?: number; status?: string }>({
      query: (params) => ({ url: '/university-change-requests', params }),
      transformResponse: (response: ApiResponse<PaginatedResult<UniversityChangeRequest>>) => response.data!,
      providesTags: ['UniversityChangeRequest'],
    }),
    getUniversityChangeRequest: builder.query<UniversityChangeRequest, number>({
      query: (id) => `/university-change-requests/${id}`,
      transformResponse: (response: ApiResponse<UniversityChangeRequest>) => response.data!,
      providesTags: (result, error, id) => [{ type: 'UniversityChangeRequest', id }],
    }),
    processUniversityChangeRequest: builder.mutation<void, { id: number; status: 'approved' | 'rejected'; adminNotes?: string }>({
      query: ({ id, ...body }) => ({ url: `/university-change-requests/${id}/process`, method: 'PUT', body }),
      invalidatesTags: ['UniversityChangeRequest', 'FeedbackStats', 'Student'],
    }),
    deleteUniversityChangeRequest: builder.mutation<void, number>({
      query: (id) => ({ url: `/university-change-requests/${id}`, method: 'DELETE' }),
      invalidatesTags: ['UniversityChangeRequest', 'FeedbackStats'],
    }),

    // ==================== FEEDBACK - STATS ====================
    getFeedbackStats: builder.query<FeedbackStats, void>({
      query: () => '/feedback/stats',
      transformResponse: (response: ApiResponse<FeedbackStats>) => response.data!,
      providesTags: ['FeedbackStats'],
    }),
  }),
})

// Export hooks
export const {
  // Dashboard
  useGetDashboardStatsQuery,

  // Users
  useGetUsersQuery,
  useGetUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useUpdateUserStatusMutation,
  useUpdateUserRoleMutation,

  // Students
  useGetStudentsQuery,
  useGetStudentQuery,

  // Universities
  useGetUniversitiesQuery,
  useCreateUniversityMutation,
  useUpdateUniversityMutation,
  useDeleteUniversityMutation,

  // Specialties
  useGetSpecialtiesQuery,
  useGetSpecialtyQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,

  // Modules
  useGetModulesQuery,
  useCreateModuleMutation,
  useUpdateModuleMutation,
  useDeleteModuleMutation,

  // Chapters
  useGetChaptersQuery,
  useCreateChapterMutation,
  useUpdateChapterMutation,
  useDeleteChapterMutation,

  // Lessons
  useGetLessonsQuery,
  useCreateLessonMutation,
  useUpdateLessonMutation,
  useDeleteLessonMutation,

  // Exams
  useGetExamsQuery,
  useGetExamQuery,
  useCreateExamMutation,
  useUpdateExamMutation,
  useDeleteExamMutation,

  // Questions
  useGetQuestionsByExamQuery,
  useGetQuestionQuery,
  useCreateQuestionMutation,
  useUpdateQuestionMutation,
  useDeleteQuestionMutation,

  // Answers
  useGetAnswersByQuestionQuery,
  useGetAnswerQuery,
  useCreateAnswerMutation,
  useUpdateAnswerMutation,
  useDeleteAnswerMutation,
  useUpdateAnswerSourceMutation,

  // Certification Days
  useGetCertificationDaysQuery,
  useCreateCertificationDayMutation,
  useUpdateCertificationDayMutation,
  useDeleteCertificationDayMutation,

  // Certification Specialties
  useGetCertificationSpecialtiesQuery,
  useCreateCertificationSpecialtyMutation,
  useUpdateCertificationSpecialtyMutation,
  useDeleteCertificationSpecialtyMutation,

  // Certification Series
  useGetCertificationSeriesQuery,
  useCreateCertificationSeriesMutation,
  useUpdateCertificationSeriesMutation,
  useDeleteCertificationSeriesMutation,

  // Flashcard Decks
  useGetFlashcardDecksQuery,
  useCreateFlashcardDeckMutation,
  useUpdateFlashcardDeckMutation,
  useDeleteFlashcardDeckMutation,

  // Flashcards
  useGetFlashcardsQuery,
  useCreateFlashcardMutation,
  useUpdateFlashcardMutation,
  useDeleteFlashcardMutation,

  // Notifications
  useGetNotificationsQuery,
  useBroadcastNotificationMutation,
  useSendNotificationMutation,
  useDeleteNotificationMutation,

  // Analytics
  useGetAnalyticsOverviewQuery,
  useGetEngagementStatsQuery,
  useGetActiveUsersTrendQuery,
  useGetLearningStatsQuery,
  useGetExamScoresTrendQuery,
  useGetProgressBySpecialtyQuery,
  useGetRevenueStatsQuery,
  useGetRevenueTrendQuery,
  useGetSubscriptionsByPlanQuery,

  // Subscription Plans
  useGetSubscriptionPlansQuery,
  useGetSubscriptionPlanQuery,
  useCreateSubscriptionPlanMutation,
  useUpdateSubscriptionPlanMutation,
  useDeleteSubscriptionPlanMutation,

  // Subscriptions
  useGetSubscriptionsQuery,
  useGetSubscriptionQuery,
  useUpdateSubscriptionStatusMutation,

  // Payments
  useGetPaymentsQuery,
  useGetPaymentQuery,
  useRefundPaymentMutation,

  // Coupons
  useGetCouponsQuery,
  useGetCouponQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useGetCouponUsageQuery,

  // Gamification - Stars
  useGetStarTransactionsQuery,
  useGrantStarsMutation,
  useGetGamificationStatsQuery,
  useGetStarTrendQuery,
  useGetStarsBySourceQuery,

  // Gamification - Badges
  useGetBadgesQuery,
  useGetBadgeQuery,
  useCreateBadgeMutation,
  useUpdateBadgeMutation,
  useDeleteBadgeMutation,
  useGetUserBadgesQuery,

  // Gamification - Leaderboard
  useGetLeaderboardQuery,

  // Study Planner - User Plans (Read-Only)
  useGetStudyPlansQuery,
  useGetStudyPlanQuery,
  useGetStudyTasksQuery,

  // Mind Maps (Read-Only)
  useGetMindMapsQuery,
  useGetMindMapQuery,

  // Notebooks (Read-Only)
  useGetNotesQuery,
  useGetNoteQuery,

  // Healer AI (Token Usage)
  useGetHealerStatsQuery,
  useGetHealerUserStatsQuery,
  useGetHealerSessionsQuery,

  // Settings
  useGetSystemSettingsQuery,
  useUpdateSystemSettingsMutation,
  useGetEmailSettingsQuery,
  useUpdateEmailSettingsMutation,
  useGetPaymentSettingsQuery,
  useUpdatePaymentSettingsMutation,

  // Feedback - Reviews
  useGetReviewsQuery,
  useGetReviewQuery,
  useUpdateReviewMutation,
  useDeleteReviewMutation,

  // Feedback - Error Reports
  useGetErrorReportsQuery,
  useGetErrorReportQuery,
  useUpdateErrorReportStatusMutation,
  useDeleteErrorReportMutation,

  // Feedback - University Change Requests
  useGetUniversityChangeRequestsQuery,
  useGetUniversityChangeRequestQuery,
  useProcessUniversityChangeRequestMutation,
  useDeleteUniversityChangeRequestMutation,

  // Feedback - Stats
  useGetFeedbackStatsQuery,
} = adminApi
