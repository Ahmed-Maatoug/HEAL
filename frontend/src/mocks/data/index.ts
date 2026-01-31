// Mock Data Layer - Central Exports
// Enable mock mode by setting NEXT_PUBLIC_USE_MOCK_DATA=true in .env.local
// Mock mode is ALWAYS enabled on localhost unless explicitly disabled

// Re-export all certification mock data
export {
  mockCertificationDays,
  mockCertificationSpecialties,
  mockCertificationSeries,
  mockExams as mockCertificationExams,
  getCertificationDaysWithSpecialties,
  getCertificationSpecialtyWithSeries,
  getCertificationSeriesWithQuestions,
  getAllCertificationSpecialties,
  getAllCertificationSeries,
  getSeriesBySpecialtySlug,
  getCertificationSpecialtyById,
  getCertificationSeriesById,
  type MockCertificationDay,
  type MockCertificationSpecialty,
  type MockCertificationSeries,
  type MockCertificationDayWithSpecialties,
  type MockCertificationSpecialtyWithSeries,
  type MockCertificationSeriesWithQuestions,
} from "./certificationMockData";

// Re-export all objective mock data
export {
  mockSpecialties,
  mockModules,
  mockExams as mockObjectiveExams,
  mockQuestionCountsBySpecialty,
  getAllSpecialties,
  getSpecialtyBySlug,
  getModulesBySpecialty,
  getExamsByModule,
  getExamsBySpecialty,
  getAllExams,
  getExamById,
  getQuestionsByExam,
  getAnswersByQuestionIds,
  getQuestionCountsBySpecialty,
  getModuleBySlug,
  type MockSpecialty,
  type MockModule,
  type MockExam,
  type MockQuestionCountBySpecialty,
} from "./objectiveMockData";

// Re-export all questions mock data
export {
  cardiologyQuestions,
  surgeryQuestions,
  gastroQuestions,
  neurologyQuestions,
  pneumologyQuestions,
  pediatricsQuestions,
  nephrologyQuestions,
  endocrinologyQuestions,
  allMockQuestions,
  questionsBySpecialty,
  getQuestionsBySpecialty,
  getAllQuestions,
  type MockQuestion,
  type MockAnswer,
} from "./questionsMockData";

// Helper to check if mock mode is enabled
// ALWAYS enabled on localhost unless explicitly disabled
export function isMockModeEnabled(): boolean {
  // Explicitly disabled
  if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "false") {
    return false;
  }

  // Client-side: check if on localhost
  if (typeof window !== "undefined") {
    const isLocalhost = window.location.hostname === "localhost" ||
                        window.location.hostname === "127.0.0.1";

    if (!window.__mockModeLogged) {
      console.log("[MockData] Mock mode:", isLocalhost ? "ENABLED (localhost)" : "DISABLED");
      window.__mockModeLogged = true;
    }

    return isLocalhost;
  }

  // Server-side
  return process.env.NODE_ENV === "development";
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    __mockModeLogged?: boolean;
  }
}
