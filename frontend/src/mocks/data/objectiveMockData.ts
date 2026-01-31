// Mock Objective/Series Data - All 16 Specialties with 71 Objectives
// Based on certif_classification.txt

import {
  allMockQuestions,
  type MockQuestion,
  type MockAnswer,
} from "./questionsMockData";

export interface MockSpecialty {
  id: number;
  title: string;
  code: string;
  description?: string;
  resourceCount?: number;
}

export interface MockModule {
  id: number;
  specialtyId: number;
  title: string;
  resourceCount: number;
}

export interface MockExam {
  id: number;
  title: string;
  moduleId: number;
  specialtyId: number;
  duration: number;
  questionCount: number;
  timeLimitMinutes?: number;
}

export interface MockQuestionCountBySpecialty {
  specialtyId: number;
  totalQuestions: number;
}

// ============================================
// SPECIALTIES (16 total - 8 per day)
// ============================================

export const mockSpecialties: MockSpecialty[] = [
  // === DAY 1 === (8 specialties)
  {
    id: 101,
    title: "Cardiologie – CCV",
    code: "CARDIO_CCV_ECN",
    description: "(J1)",
    resourceCount: 6,
  },
  {
    id: 102,
    title: "Chirurgie Générale",
    code: "CHIR_GEN_ECN",
    description: "(J1)",
    resourceCount: 6,
  },
  {
    id: 103,
    title: "Gastro-entérologie",
    code: "GASTRO_ECN",
    description: "(J1)",
    resourceCount: 4,
  },
  {
    id: 104,
    title: "Gynécologie – Obstétrique",
    code: "GYNECO_ECN",
    description: "(J1)",
    resourceCount: 6,
  },
  {
    id: 105,
    title: "Neurologie",
    code: "NEURO_ECN",
    description: "(J1)",
    resourceCount: 3,
  },
  {
    id: 106,
    title: "ORL et Ophtalmologie",
    code: "ORL_OPHTA_ECN",
    description: "(J1)",
    resourceCount: 4,
  },
  {
    id: 107,
    title: "Pneumologie",
    code: "PNEUMO_ECN",
    description: "(J1)",
    resourceCount: 5,
  },
  {
    id: 108,
    title: "Psychiatrie",
    code: "PSY_ECN",
    description: "(J1)",
    resourceCount: 4,
  },

  // === DAY 2 === (8 specialties)
  {
    id: 201,
    title: "Endocrinologie",
    code: "ENDO_ECN",
    description: "(J2)",
    resourceCount: 6,
  },
  {
    id: 202,
    title: "Hématologie",
    code: "HEMATO_ECN",
    description: "(J2)",
    resourceCount: 5,
  },
  {
    id: 203,
    title: "Maladies Infectieuses",
    code: "INFECT_ECN",
    description: "(J2)",
    resourceCount: 3,
  },
  {
    id: 204,
    title: "Néphrologie",
    code: "NEPHRO_ECN",
    description: "(J2)",
    resourceCount: 5,
  },
  {
    id: 205,
    title: "Orthopédie – Rhumatologie",
    code: "ORTHO_RHUMA_ECN",
    description: "(J2)",
    resourceCount: 3,
  },
  {
    id: 206,
    title: "Pédiatrie",
    code: "PEDIA_ECN",
    description: "(J2)",
    resourceCount: 3,
  },
  {
    id: 207,
    title: "Réanimation – Urgences",
    code: "REA_URG_ECN",
    description: "(J2)",
    resourceCount: 10,
  },
  {
    id: 208,
    title: "Urologie",
    code: "URO_ECN",
    description: "(J2)",
    resourceCount: 3,
  },
];

// ============================================
// MODULES/OBJECTIVES (76 total)
// ============================================

export const mockModules: MockModule[] = [
  // === DAY 1 OBJECTIVES (38 total) ===

  // Cardiologie – CCV (6 objectives)
  { id: 1001, specialtyId: 101, title: "Ischémie aiguë des membres", resourceCount: 28 },
  { id: 1002, specialtyId: 101, title: "Syndromes coronariens aigus", resourceCount: 28 },
  { id: 1003, specialtyId: 101, title: "Endocardites infectieuses", resourceCount: 28 },
  { id: 1004, specialtyId: 101, title: "Douleurs thoraciques aiguës", resourceCount: 28 },
  { id: 1005, specialtyId: 101, title: "Maladies veineuses thrombo-emboliques", resourceCount: 28 },
  { id: 1006, specialtyId: 101, title: "Hypertension artérielle", resourceCount: 28 },

  // Chirurgie Générale (6 objectives)
  { id: 1007, specialtyId: 102, title: "Occlusions intestinales aiguës", resourceCount: 28 },
  { id: 1008, specialtyId: 102, title: "Hémorragies digestives", resourceCount: 28 },
  { id: 1009, specialtyId: 102, title: "Hydatidoses hépatiques et pulmonaires", resourceCount: 28 },
  { id: 1010, specialtyId: 102, title: "Péritonites aiguës", resourceCount: 28 },
  { id: 1011, specialtyId: 102, title: "Cancers colorectaux", resourceCount: 28 },
  { id: 1012, specialtyId: 102, title: "Appendicite aiguë", resourceCount: 28 },

  // Gastro-entérologie (4 objectives)
  { id: 1013, specialtyId: 103, title: "Hépatites virales", resourceCount: 28 },
  { id: 1014, specialtyId: 103, title: "Diarrhées chroniques", resourceCount: 28 },
  { id: 1015, specialtyId: 103, title: "Ictères", resourceCount: 28 },
  { id: 1016, specialtyId: 103, title: "Ulcère gastrique et duodénal", resourceCount: 28 },

  // Gynécologie – Obstétrique (6 objectives)
  { id: 1017, specialtyId: 104, title: "Cancer du col de l'utérus", resourceCount: 28 },
  { id: 1018, specialtyId: 104, title: "Métrorragies", resourceCount: 28 },
  { id: 1019, specialtyId: 104, title: "Cancer du sein", resourceCount: 28 },
  { id: 1020, specialtyId: 104, title: "Contraception", resourceCount: 28 },
  { id: 1021, specialtyId: 104, title: "Prééclampsies et éclampsies", resourceCount: 28 },
  { id: 1022, specialtyId: 104, title: "Grossesse extra-utérine", resourceCount: 28 },

  // Neurologie (3 objectives)
  { id: 1023, specialtyId: 105, title: "Accident vasculaire cérébral", resourceCount: 28 },
  { id: 1024, specialtyId: 105, title: "Céphalées", resourceCount: 28 },
  { id: 1025, specialtyId: 105, title: "Épilepsies", resourceCount: 28 },

  // ORL et Ophtalmologie (4 objectives)
  { id: 1026, specialtyId: 106, title: "Cancer du cavum", resourceCount: 28 },
  { id: 1027, specialtyId: 106, title: "Œil rouge", resourceCount: 28 },
  { id: 1028, specialtyId: 106, title: "Dysphagies", resourceCount: 28 },
  { id: 1029, specialtyId: 106, title: "Infections des voies aériennes supérieures", resourceCount: 28 },

  // Pneumologie (5 objectives)
  { id: 1030, specialtyId: 107, title: "Infections respiratoires basses", resourceCount: 28 },
  { id: 1031, specialtyId: 107, title: "Tuberculose pulmonaire commune", resourceCount: 28 },
  { id: 1032, specialtyId: 107, title: "Broncho-pneumopathie chronique obstructive (BPCO)", resourceCount: 28 },
  { id: 1033, specialtyId: 107, title: "Cancers broncho-pulmonaires", resourceCount: 28 },
  { id: 1034, specialtyId: 107, title: "Asthme", resourceCount: 28 },

  // Psychiatrie (4 objectives)
  { id: 1035, specialtyId: 108, title: "États confusionnels", resourceCount: 28 },
  { id: 1036, specialtyId: 108, title: "Troubles anxieux", resourceCount: 28 },
  { id: 1037, specialtyId: 108, title: "Troubles de l'humeur", resourceCount: 28 },
  { id: 1038, specialtyId: 108, title: "Schizophrénie", resourceCount: 28 },

  // === DAY 2 OBJECTIVES (38 total) ===

  // Endocrinologie (6 objectives)
  { id: 2001, specialtyId: 201, title: "Hyperthyroïdies", resourceCount: 28 },
  { id: 2002, specialtyId: 201, title: "Hypothyroïdies de l'enfant et de l'adulte", resourceCount: 28 },
  { id: 2003, specialtyId: 201, title: "Diabète sucré", resourceCount: 28 },
  { id: 2004, specialtyId: 201, title: "Dyslipidémies", resourceCount: 28 },
  { id: 2005, specialtyId: 201, title: "Hypercalcémies", resourceCount: 28 },
  { id: 2006, specialtyId: 201, title: "Insuffisance surrénalienne aiguë", resourceCount: 28 },

  // Hématologie (5 objectives)
  { id: 2007, specialtyId: 202, title: "Purpuras", resourceCount: 28 },
  { id: 2008, specialtyId: 202, title: "Splénomégalies", resourceCount: 28 },
  { id: 2009, specialtyId: 202, title: "Transfusion sanguine", resourceCount: 28 },
  { id: 2010, specialtyId: 202, title: "Anémies", resourceCount: 28 },
  { id: 2011, specialtyId: 202, title: "Adénopathies superficielles", resourceCount: 28 },

  // Maladies Infectieuses (3 objectives)
  { id: 2012, specialtyId: 203, title: "Méningites bactériennes", resourceCount: 28 },
  { id: 2013, specialtyId: 203, title: "Méningites virales", resourceCount: 28 },
  { id: 2014, specialtyId: 203, title: "Infections sexuellement transmissibles (IST)", resourceCount: 28 },

  // Néphrologie (5 objectives)
  { id: 2015, specialtyId: 204, title: "Troubles de l'hydratation et dyskaliémies", resourceCount: 28 },
  { id: 2016, specialtyId: 204, title: "Troubles acido-basiques", resourceCount: 28 },
  { id: 2017, specialtyId: 204, title: "Hématuries", resourceCount: 28 },
  { id: 2018, specialtyId: 204, title: "Insuffisance rénale aiguë", resourceCount: 28 },
  { id: 2019, specialtyId: 204, title: "Œdèmes", resourceCount: 28 },

  // Orthopédie – Rhumatologie (3 objectives)
  { id: 2020, specialtyId: 205, title: "Polyarthrite rhumatoïde", resourceCount: 28 },
  { id: 2021, specialtyId: 205, title: "Arthrite septique", resourceCount: 28 },
  { id: 2022, specialtyId: 205, title: "Fractures ouvertes de la jambe", resourceCount: 28 },

  // Pédiatrie (3 objectives)
  { id: 2023, specialtyId: 206, title: "Vaccinations", resourceCount: 28 },
  { id: 2024, specialtyId: 206, title: "Bronchiolite", resourceCount: 28 },
  { id: 2025, specialtyId: 206, title: "Déshydratation aiguë de l'enfant", resourceCount: 28 },

  // Réanimation – Urgences (10 objectives)
  { id: 2026, specialtyId: 207, title: "Coma", resourceCount: 28 },
  { id: 2027, specialtyId: 207, title: "Prise en charge de la douleur aiguë", resourceCount: 28 },
  { id: 2028, specialtyId: 207, title: "Brûlures cutanées", resourceCount: 28 },
  { id: 2029, specialtyId: 207, title: "État de choc hémorragique", resourceCount: 28 },
  { id: 2030, specialtyId: 207, title: "Traumatisme crânien", resourceCount: 28 },
  { id: 2031, specialtyId: 207, title: "État de choc cardiogénique", resourceCount: 28 },
  { id: 2032, specialtyId: 207, title: "Intoxications aiguës", resourceCount: 28 },
  { id: 2033, specialtyId: 207, title: "États septiques graves", resourceCount: 28 },
  { id: 2034, specialtyId: 207, title: "Arrêt cardio-respiratoire", resourceCount: 28 },
  { id: 2035, specialtyId: 207, title: "Polytraumatismes", resourceCount: 28 },

  // Urologie (3 objectives)
  { id: 2036, specialtyId: 208, title: "Infections urinaires", resourceCount: 28 },
  { id: 2037, specialtyId: 208, title: "Lithiases urinaires", resourceCount: 28 },
  { id: 2038, specialtyId: 208, title: "Tumeur de la prostate", resourceCount: 28 },
];

// ============================================
// EXAMS (28 per module = 76 × 28 = 2,128 exams)
// Faculty/Year matrix: 4 faculties × 7 years
// ============================================

const FACULTIES = ["F.M.Tunis", "F.M.Sousse", "F.M.Monastir", "F.M.Sfax"];
const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"];

function generateExamsForModule(
  moduleId: number,
  specialtyId: number,
  baseExamId: number
): MockExam[] {
  const exams: MockExam[] = [];
  let examId = baseExamId;

  // Generate ALL 28 combinations (4 faculties × 7 years)
  FACULTIES.forEach((faculty) => {
    YEARS.forEach((year) => {
      exams.push({
        id: examId++,
        title: `${faculty} ${year}`,
        moduleId,
        specialtyId,
        duration: 45,
        questionCount: 5,
        timeLimitMinutes: 45,
      });
    });
  });

  return exams;
}

// Generate all exams programmatically
export const mockExams: MockExam[] = mockModules.flatMap((module) =>
  generateExamsForModule(module.id, module.specialtyId, module.id * 100)
);

// ============================================
// QUESTION COUNTS BY SPECIALTY
// ============================================

export const mockQuestionCountsBySpecialty: MockQuestionCountBySpecialty[] =
  mockSpecialties.map((specialty) => ({
    specialtyId: specialty.id,
    totalQuestions: 5, // Each specialty has 5 questions available
  }));

// ============================================
// HELPER FUNCTIONS
// ============================================

// Helper to create URL-friendly slug
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Get all specialties
export function getAllSpecialties(): MockSpecialty[] {
  return mockSpecialties;
}

// Get specialty by slug
export function getSpecialtyBySlug(slug: string): MockSpecialty | null {
  return (
    mockSpecialties.find((s) => toSlug(s.title) === slug) || null
  );
}

// Get modules by specialty
export function getModulesBySpecialty(specialtyId: number): MockModule[] {
  return mockModules.filter((m) => m.specialtyId === specialtyId);
}

// Get exams by module
export function getExamsByModule(moduleId: number): MockExam[] {
  return mockExams.filter((e) => e.moduleId === moduleId);
}

// Get exams by specialty
export function getExamsBySpecialty(specialtyId: number): MockExam[] {
  return mockExams.filter((e) => e.specialtyId === specialtyId);
}

// Get all exams
export function getAllExams(): MockExam[] {
  return mockExams;
}

// Get exam by ID
export function getExamById(examId: number): MockExam | null {
  return mockExams.find((e) => e.id === examId) || null;
}

// Get questions by exam - returns subset of allMockQuestions
export function getQuestionsByExam(examId: number): MockQuestion[] {
  // Return first 5 questions from pool (for mock purposes)
  return allMockQuestions.slice(0, 5);
}

// Get answers by question IDs
export function getAnswersByQuestionIds(questionIds: number[]): MockAnswer[] {
  const answers: MockAnswer[] = [];
  questionIds.forEach((qId) => {
    const question = allMockQuestions.find((q) => q.id === qId);
    if (question) {
      answers.push(...question.answers);
    }
  });
  return answers;
}

// Get question counts by specialty (aggregated)
export function getQuestionCountsBySpecialty(): MockQuestionCountBySpecialty[] {
  return mockQuestionCountsBySpecialty;
}

// Get module by slug
export function getModuleBySlug(
  specialtyId: number,
  moduleSlug: string
): MockModule | null {
  const modules = getModulesBySpecialty(specialtyId);
  return modules.find((m) => toSlug(m.title) === moduleSlug) || null;
}
