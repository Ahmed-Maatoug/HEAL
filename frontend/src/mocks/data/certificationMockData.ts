// Mock Certification Data - All 16 Specialties with 48 Series (3 per specialty)
// Based on certif_classification.txt

import {
  allMockQuestions,
  type MockQuestion,
} from "./questionsMockData";

export interface MockCertificationDay {
  id: number;
  name: string;
  nameFr: string;
  description?: string;
  sequence: number;
  createdAt: string;
  updatedAt: string;
}

export interface MockCertificationSpecialty {
  id: number;
  dayId: number;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  sequence: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MockCertificationSeries {
  id: number;
  certificationSpecialtyId: number;
  examId: number;
  name: string;
  slug: string;
  description?: string;
  estimatedTimeMinutes: number;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  questionCount: number;
  sequence: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MockExam {
  id: number;
  title: string;
  description?: string;
  examType: string;
  timeLimitMinutes?: number;
  maxScore: number;
  passingScore: number;
  status: string;
}

export interface MockCertificationDayWithSpecialties extends MockCertificationDay {
  specialties: MockCertificationSpecialtyWithSeries[];
}

export interface MockCertificationSpecialtyWithSeries extends MockCertificationSpecialty {
  series: MockCertificationSeries[];
}

export interface MockCertificationSeriesWithQuestions extends MockCertificationSeries {
  exam: MockExam;
  questions: MockQuestion[];
}

const now = new Date().toISOString();

// Helper to create URL-friendly slug
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ============================================
// CERTIFICATION DAYS
// ============================================

export const mockCertificationDays: MockCertificationDay[] = [
  {
    id: 1,
    name: "Day 1",
    nameFr: "Jour 1",
    description: "Première journée de certification - Spécialités médicales",
    sequence: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 2,
    name: "Day 2",
    nameFr: "Jour 2",
    description: "Deuxième journée de certification - Spécialités chirurgicales et complémentaires",
    sequence: 2,
    createdAt: now,
    updatedAt: now,
  },
];

// ============================================
// CERTIFICATION SPECIALTIES (16 total)
// ============================================

export const mockCertificationSpecialties: MockCertificationSpecialty[] = [
  // === DAY 1 === (8 specialties)
  {
    id: 1,
    dayId: 1,
    name: "Cardiologie – CCV",
    slug: "cardiologie-ccv",
    description: "Pathologies cardiovasculaires, ECG, insuffisance cardiaque, valvulopathies",
    sequence: 1,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 2,
    dayId: 1,
    name: "Chirurgie Générale",
    slug: "chirurgie-generale",
    description: "Urgences chirurgicales, pathologies digestives, hernies",
    sequence: 2,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 3,
    dayId: 1,
    name: "Gastro-entérologie",
    slug: "gastro-enterologie",
    description: "Pathologies digestives, hépatologie, cancérologie digestive",
    sequence: 3,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 4,
    dayId: 1,
    name: "Gynécologie – Obstétrique",
    slug: "gynecologie-obstetrique",
    description: "Pathologies gynécologiques, grossesse, accouchement",
    sequence: 4,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 5,
    dayId: 1,
    name: "Neurologie",
    slug: "neurologie",
    description: "AVC, épilepsie, maladies neurodégénératives, céphalées",
    sequence: 5,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 6,
    dayId: 1,
    name: "ORL et Ophtalmologie",
    slug: "orl-ophtalmologie",
    description: "Pathologies ORL, ophtalmologie, urgences",
    sequence: 6,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 7,
    dayId: 1,
    name: "Pneumologie",
    slug: "pneumologie",
    description: "BPCO, asthme, cancer bronchique, embolie pulmonaire",
    sequence: 7,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 8,
    dayId: 1,
    name: "Psychiatrie",
    slug: "psychiatrie",
    description: "Troubles anxieux, dépression, schizophrénie, urgences psychiatriques",
    sequence: 8,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },

  // === DAY 2 === (8 specialties)
  {
    id: 9,
    dayId: 2,
    name: "Endocrinologie",
    slug: "endocrinologie",
    description: "Diabète, thyroïde, surrénales, métabolisme",
    sequence: 1,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 10,
    dayId: 2,
    name: "Hématologie",
    slug: "hematologie",
    description: "Anémies, leucémies, lymphomes, hémostase",
    sequence: 2,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 11,
    dayId: 2,
    name: "Maladies Infectieuses",
    slug: "maladies-infectieuses",
    description: "Infections bactériennes, virales, parasitaires, IST",
    sequence: 3,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 12,
    dayId: 2,
    name: "Néphrologie",
    slug: "nephrologie",
    description: "Insuffisance rénale, glomérulopathies, dialyse",
    sequence: 4,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 13,
    dayId: 2,
    name: "Orthopédie – Rhumatologie",
    slug: "orthopedie-rhumatologie",
    description: "Pathologies articulaires, fractures, rhumatismes inflammatoires",
    sequence: 5,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 14,
    dayId: 2,
    name: "Pédiatrie",
    slug: "pediatrie",
    description: "Pathologies pédiatriques, vaccination, développement de l'enfant",
    sequence: 6,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 15,
    dayId: 2,
    name: "Réanimation – Urgences",
    slug: "reanimation-urgences",
    description: "États de choc, réanimation, urgences vitales",
    sequence: 7,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 16,
    dayId: 2,
    name: "Urologie",
    slug: "urologie",
    description: "Pathologies urologiques, lithiases, tumeurs",
    sequence: 8,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
];

// ============================================
// CERTIFICATION SERIES (3 per specialty = 48 total)
// Facile, Moyen, Difficile for each specialty
// ============================================

function generateSeriesForSpecialty(
  specialty: MockCertificationSpecialty
): MockCertificationSeries[] {
  const baseId = specialty.id * 10;
  const difficulties: Array<{ level: "EASY" | "MEDIUM" | "HARD"; labelFr: string }> = [
    { level: "EASY", labelFr: "Facile" },
    { level: "MEDIUM", labelFr: "Moyen" },
    { level: "HARD", labelFr: "Difficile" },
  ];

  return difficulties.map((diff, index) => ({
    id: baseId + index + 1,
    certificationSpecialtyId: specialty.id,
    examId: baseId + index + 1,
    name: `Série ${index + 1} - ${diff.labelFr}`,
    slug: `serie-${index + 1}-${toSlug(specialty.name)}`,
    description: `QCM de ${specialty.name} - Niveau ${diff.labelFr}`,
    estimatedTimeMinutes: 15,
    difficulty: diff.level,
    questionCount: 5,
    sequence: index + 1,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }));
}

export const mockCertificationSeries: MockCertificationSeries[] =
  mockCertificationSpecialties.flatMap(generateSeriesForSpecialty);

// ============================================
// MOCK EXAMS (one per series = 48 total)
// ============================================

export const mockExams: MockExam[] = mockCertificationSeries.map((series) => ({
  id: series.examId,
  title: `Examen ${series.name}`,
  description: series.description,
  examType: "CERTIFICATION",
  timeLimitMinutes: series.estimatedTimeMinutes,
  maxScore: series.questionCount,
  passingScore: Math.ceil(series.questionCount * 0.6),
  status: "ACTIVE",
}));

// ============================================
// HELPER FUNCTIONS
// ============================================

// Get questions for a specific series (returns 5 from pool)
function getQuestionsForSeries(seriesId: number): MockQuestion[] {
  // Rotate questions based on seriesId for variety
  const startIndex = (seriesId % 8) * 5;
  const endIndex = startIndex + 5;

  // Wrap around if needed
  if (endIndex <= allMockQuestions.length) {
    return allMockQuestions.slice(startIndex, endIndex);
  }

  // Wrap around
  const part1 = allMockQuestions.slice(startIndex);
  const part2 = allMockQuestions.slice(0, 5 - part1.length);
  return [...part1, ...part2];
}

// Get days with nested specialties
export function getCertificationDaysWithSpecialties(): MockCertificationDayWithSpecialties[] {
  return mockCertificationDays.map((day) => ({
    ...day,
    specialties: mockCertificationSpecialties
      .filter((s) => s.dayId === day.id)
      .map((specialty) => ({
        ...specialty,
        series: mockCertificationSeries.filter(
          (series) => series.certificationSpecialtyId === specialty.id
        ),
      })),
  }));
}

// Get specialty by slug with series
export function getCertificationSpecialtyWithSeries(
  slug: string
): MockCertificationSpecialtyWithSeries | null {
  const specialty = mockCertificationSpecialties.find((s) => s.slug === slug);
  if (!specialty) return null;

  return {
    ...specialty,
    series: mockCertificationSeries.filter(
      (series) => series.certificationSpecialtyId === specialty.id
    ),
  };
}

// Get series with questions
export function getCertificationSeriesWithQuestions(
  seriesId: number
): MockCertificationSeriesWithQuestions | null {
  const series = mockCertificationSeries.find((s) => s.id === seriesId);
  if (!series) return null;

  const exam = mockExams.find((e) => e.id === series.examId);
  if (!exam) return null;

  return {
    ...series,
    exam,
    questions: getQuestionsForSeries(seriesId),
  };
}

// Get all specialties
export function getAllCertificationSpecialties(): MockCertificationSpecialty[] {
  return mockCertificationSpecialties;
}

// Get all series
export function getAllCertificationSeries(): MockCertificationSeries[] {
  return mockCertificationSeries;
}

// Get series by specialty slug
export function getSeriesBySpecialtySlug(slug: string): MockCertificationSeries[] {
  const specialty = mockCertificationSpecialties.find((s) => s.slug === slug);
  if (!specialty) return [];
  return mockCertificationSeries.filter(
    (series) => series.certificationSpecialtyId === specialty.id
  );
}

// Get specialty by ID
export function getCertificationSpecialtyById(id: number): MockCertificationSpecialty | null {
  return mockCertificationSpecialties.find((s) => s.id === id) || null;
}

// Get series by ID
export function getCertificationSeriesById(id: number): MockCertificationSeries | null {
  return mockCertificationSeries.find((s) => s.id === id) || null;
}
