// ============================================
// Extended Mock Data with Sub-Objectives
// ============================================

import type {
  ExtendedExam,
  University,
  SubObjective,
} from "../types/planner-form";

// ============================================
// University Mappings
// ============================================

export const UNIVERSITIES: University[] = [
  { id: "tunis", name: "F.M. Tunis", shortName: "Tunis" },
  { id: "sfax", name: "F.M. Sfax", shortName: "Sfax" },
  { id: "sousse", name: "F.M. Sousse", shortName: "Sousse" },
  { id: "monastir", name: "F.M. Monastir", shortName: "Monastir" },
];

export const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];

// ============================================
// Helper: Generate Sub-Objectives for a Course
// ============================================

function generateSubObjectives(
  courseId: string,
  count: number
): SubObjective[] {
  const subObjectives: SubObjective[] = [];
  const baseMinutes = [10, 12, 15, 18, 20, 25];

  for (let i = 1; i <= count; i++) {
    subObjectives.push({
      id: `${courseId}-sub-${i}`,
      name: `Sub-objective ${i}`,
      estimatedMinutes: baseMinutes[i % baseMinutes.length],
    });
  }

  return subObjectives;
}

// ============================================
// Extended EXAMS with Sub-Objectives
// ============================================

export const EXTENDED_EXAMS: ExtendedExam[] = [
  {
    id: "j1",
    name: "DAY 1",
    certifications: [
      {
        id: "cardiologie-ccv",
        name: "Cardiologie-CCV",
        color: "#EF4444",
        courses: [
          {
            id: "ischemie-aigue-membres",
            name: "Ischémie Aiguë Des Membres",
            objectivesCount: 15,
            subObjectives: generateSubObjectives("ischemie-aigue-membres", 4),
          },
          {
            id: "syndromes-coronariens-aigus",
            name: "Syndromes Coronariens Aigus",
            objectivesCount: 25,
            subObjectives: generateSubObjectives(
              "syndromes-coronariens-aigus",
              5
            ),
          },
          {
            id: "endocardites-infectieuses",
            name: "Endocardites Infectieuses",
            objectivesCount: 18,
            subObjectives: generateSubObjectives(
              "endocardites-infectieuses",
              4
            ),
          },
          {
            id: "douleurs-thoraciques-aigues",
            name: "Douleurs Thoraciques Aigües",
            objectivesCount: 20,
            subObjectives: generateSubObjectives(
              "douleurs-thoraciques-aigues",
              5
            ),
          },
          {
            id: "maladies-veineuses-thrombo",
            name: "Maladies Veineuses Thrombo-Emboliques",
            objectivesCount: 22,
            subObjectives: generateSubObjectives(
              "maladies-veineuses-thrombo",
              5
            ),
          },
          {
            id: "hypertension-arterielle",
            name: "Hypertension Artérielle",
            objectivesCount: 28,
            subObjectives: generateSubObjectives("hypertension-arterielle", 6),
          },
        ],
      },
      {
        id: "chirurgie-generale",
        name: "Chirurgie Générale",
        color: "#F97316",
        courses: [
          {
            id: "occlusions-intestinales",
            name: "Occlusions Intestinales Aiguës",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("occlusions-intestinales", 5),
          },
          {
            id: "hemorragies-digestives",
            name: "Hémorragies Digestives",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("hemorragies-digestives", 4),
          },
          {
            id: "hydatidoses",
            name: "Hydatidoses Hépatiques & Pulmonaires",
            objectivesCount: 15,
            subObjectives: generateSubObjectives("hydatidoses", 4),
          },
          {
            id: "peritonites-aigues",
            name: "Péritonites Aiguës",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("peritonites-aigues", 4),
          },
          {
            id: "cancers-colorectaux",
            name: "Cancers Colorectaux",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("cancers-colorectaux", 5),
          },
          {
            id: "appendicite-aigue",
            name: "Appendicite Aiguë",
            objectivesCount: 12,
            subObjectives: generateSubObjectives("appendicite-aigue", 3),
          },
        ],
      },
      {
        id: "gastrologie-enterologie",
        name: "Gastrologie-Entérologie",
        color: "#F59E0B",
        courses: [
          {
            id: "hepatites-virales",
            name: "Hépatites Virales",
            objectivesCount: 24,
            subObjectives: generateSubObjectives("hepatites-virales", 5),
          },
          {
            id: "diarrhees-chroniques",
            name: "Diarrhées Chroniques",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("diarrhees-chroniques", 4),
          },
          {
            id: "icteres",
            name: "Ictères",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("icteres", 4),
          },
          {
            id: "ulcere-gastrique",
            name: "Ulcère Gastrique & Duodénal",
            objectivesCount: 15,
            subObjectives: generateSubObjectives("ulcere-gastrique", 4),
          },
        ],
      },
      {
        id: "gynecologie-obstetrique",
        name: "Gynécologie-Obstétrique",
        color: "#EC4899",
        courses: [
          {
            id: "cancer-col-uterus",
            name: "Cancer du col de l'utérus",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("cancer-col-uterus", 5),
          },
          {
            id: "metrorragies",
            name: "Métrorragies",
            objectivesCount: 14,
            subObjectives: generateSubObjectives("metrorragies", 3),
          },
          {
            id: "cancer-sein",
            name: "Cancer Du Sein",
            objectivesCount: 25,
            subObjectives: generateSubObjectives("cancer-sein", 5),
          },
          {
            id: "contraception",
            name: "Contraception",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("contraception", 4),
          },
          {
            id: "preeclampsies-eclampsies",
            name: "Prééclampsies & Éclampsies",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("preeclampsies-eclampsies", 5),
          },
          {
            id: "grossesse-extra-uterine",
            name: "Grossesse Extra-utérine",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("grossesse-extra-uterine", 4),
          },
        ],
      },
      {
        id: "neurologie",
        name: "Neurologie",
        color: "#8B5CF6",
        courses: [
          {
            id: "avc",
            name: "Accident Vasculaire Cérébral",
            objectivesCount: 30,
            subObjectives: generateSubObjectives("avc", 6),
          },
          {
            id: "cephalees",
            name: "Céphalées",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("cephalees", 4),
          },
          {
            id: "epilepsies",
            name: "Épilepsies",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("epilepsies", 5),
          },
        ],
      },
      {
        id: "orl-ophtalmologie",
        name: "ORL, Ophtalmologie",
        color: "#06B6D4",
        courses: [
          {
            id: "cancer-cavum",
            name: "Cancer Du Cavum",
            objectivesCount: 15,
            subObjectives: generateSubObjectives("cancer-cavum", 4),
          },
          {
            id: "oeil-rouge",
            name: "Œil Rouge",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("oeil-rouge", 4),
          },
          {
            id: "dysphagies",
            name: "Dysphagies",
            objectivesCount: 14,
            subObjectives: generateSubObjectives("dysphagies", 3),
          },
          {
            id: "infections-voies-sup",
            name: "Infections Des Voies Aériennes Supérieures",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("infections-voies-sup", 5),
          },
        ],
      },
      {
        id: "pneumologie",
        name: "Pneumologie",
        color: "#3B82F6",
        courses: [
          {
            id: "infections-respiratoires-basses",
            name: "Infections Respiratoires Basses",
            objectivesCount: 22,
            subObjectives: generateSubObjectives(
              "infections-respiratoires-basses",
              5
            ),
          },
          {
            id: "tuberculose-pulmonaire",
            name: "Tuberculose Pulmonaire Commune",
            objectivesCount: 28,
            subObjectives: generateSubObjectives("tuberculose-pulmonaire", 6),
          },
          {
            id: "bpco",
            name: "Broncho-Pneumopathie Chronique Obliterante",
            objectivesCount: 24,
            subObjectives: generateSubObjectives("bpco", 5),
          },
          {
            id: "cancers-broncho-pulmonaires",
            name: "Cancers Broncho-Pulmonaires",
            objectivesCount: 22,
            subObjectives: generateSubObjectives(
              "cancers-broncho-pulmonaires",
              5
            ),
          },
          {
            id: "asthme",
            name: "Asthme",
            objectivesCount: 26,
            subObjectives: generateSubObjectives("asthme", 5),
          },
        ],
      },
      {
        id: "psychiatrie",
        name: "Psychiatrie",
        color: "#A855F7",
        courses: [
          {
            id: "etats-confusionnels",
            name: "États Confusionnels",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("etats-confusionnels", 4),
          },
          {
            id: "troubles-anxieux",
            name: "Troubles Anxieux",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("troubles-anxieux", 5),
          },
          {
            id: "troubles-humeur",
            name: "Troubles De L'humeur",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("troubles-humeur", 5),
          },
          {
            id: "schizophrenie",
            name: "Schizophrénie",
            objectivesCount: 25,
            subObjectives: generateSubObjectives("schizophrenie", 5),
          },
        ],
      },
    ],
  },
  {
    id: "j2",
    name: "DAY 2",
    certifications: [
      {
        id: "endocrinologie",
        name: "Endocrinologie",
        color: "#F59E0B",
        courses: [
          {
            id: "hyperthyroidies",
            name: "Hyperthyroïdies",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("hyperthyroidies", 5),
          },
          {
            id: "hypothyroidies",
            name: "Hypothyroïdies de l'enfant et de l'adulte",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("hypothyroidies", 4),
          },
          {
            id: "diabete-sucre",
            name: "Diabète Sucré",
            objectivesCount: 35,
            subObjectives: generateSubObjectives("diabete-sucre", 7),
          },
          {
            id: "dyslipidemies",
            name: "Dyslipidémies",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("dyslipidemies", 4),
          },
          {
            id: "hypercalcemies",
            name: "Hypercalcémies",
            objectivesCount: 14,
            subObjectives: generateSubObjectives("hypercalcemies", 3),
          },
          {
            id: "insuffisance-surrenalienne",
            name: "Insuffisance Surrénalienne Aiguë",
            objectivesCount: 18,
            subObjectives: generateSubObjectives(
              "insuffisance-surrenalienne",
              4
            ),
          },
        ],
      },
      {
        id: "hematologie",
        name: "Hématologie",
        color: "#DC2626",
        courses: [
          {
            id: "purpuras",
            name: "Purpuras",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("purpuras", 4),
          },
          {
            id: "splenomegalies",
            name: "Splénomégalies",
            objectivesCount: 14,
            subObjectives: generateSubObjectives("splenomegalies", 3),
          },
          {
            id: "transfusion-sanguine",
            name: "Transfusion Sanguine",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("transfusion-sanguine", 5),
          },
          {
            id: "anemies",
            name: "Anémies",
            objectivesCount: 28,
            subObjectives: generateSubObjectives("anemies", 6),
          },
          {
            id: "adenopathies-superficielles",
            name: "Adénopathies Superficielles",
            objectivesCount: 15,
            subObjectives: generateSubObjectives(
              "adenopathies-superficielles",
              4
            ),
          },
        ],
      },
      {
        id: "infectieux",
        name: "Infectieux",
        color: "#10B981",
        courses: [
          {
            id: "meningites",
            name: "Méningites Bactériennes & Virales",
            objectivesCount: 25,
            subObjectives: generateSubObjectives("meningites", 5),
          },
          {
            id: "ist",
            name: "Infections Sexuellement Transmissibles",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("ist", 5),
          },
        ],
      },
      {
        id: "nephrologie",
        name: "Néphrologie",
        color: "#6366F1",
        courses: [
          {
            id: "troubles-hydratation",
            name: "Troubles de l'hydratation, dyskaliémies",
            objectivesCount: 24,
            subObjectives: generateSubObjectives("troubles-hydratation", 5),
          },
          {
            id: "troubles-acido-basiques",
            name: "Troubles Acido-Basiques",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("troubles-acido-basiques", 5),
          },
          {
            id: "hematuries",
            name: "Hématuries",
            objectivesCount: 14,
            subObjectives: generateSubObjectives("hematuries", 3),
          },
          {
            id: "ira",
            name: "Insuffisance Rénale Aiguë",
            objectivesCount: 26,
            subObjectives: generateSubObjectives("ira", 5),
          },
          {
            id: "oedemes",
            name: "Œdèmes",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("oedemes", 4),
          },
        ],
      },
      {
        id: "ortho-rhumato",
        name: "Ortho, Rhumato",
        color: "#84CC16",
        courses: [
          {
            id: "polyarthrite-rhumatoide",
            name: "Polyarthrite Rhumatoïde",
            objectivesCount: 24,
            subObjectives: generateSubObjectives("polyarthrite-rhumatoide", 5),
          },
          {
            id: "arthrite-septique",
            name: "Arthrite Septique",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("arthrite-septique", 4),
          },
          {
            id: "fractures-ouvertes-jambe",
            name: "Fractures Ouvertes De La Jambe",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("fractures-ouvertes-jambe", 4),
          },
        ],
      },
      {
        id: "pediatrie",
        name: "Pédiatrie",
        color: "#F472B6",
        courses: [
          {
            id: "vaccinations",
            name: "Vaccinations",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("vaccinations", 5),
          },
          {
            id: "bronchiolite",
            name: "Bronchiolite",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("bronchiolite", 4),
          },
          {
            id: "deshydratations-enfant",
            name: "Déshydratations Aiguës De L'enfant",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("deshydratations-enfant", 5),
          },
        ],
      },
      {
        id: "reanimation",
        name: "Réanimation",
        color: "#EF4444",
        courses: [
          {
            id: "coma",
            name: "Coma",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("coma", 5),
          },
          {
            id: "pec-douleur-aigue",
            name: "P.E.C Douleur Aiguë",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("pec-douleur-aigue", 4),
          },
          {
            id: "brulures-cutanees",
            name: "Brûlures Cutanées",
            objectivesCount: 16,
            subObjectives: generateSubObjectives("brulures-cutanees", 4),
          },
          {
            id: "choc-hemorragique",
            name: "État De Choc Hémorragique",
            objectivesCount: 24,
            subObjectives: generateSubObjectives("choc-hemorragique", 5),
          },
          {
            id: "traumatisme-cranien",
            name: "Traumatisme Crânien",
            objectivesCount: 26,
            subObjectives: generateSubObjectives("traumatisme-cranien", 5),
          },
          {
            id: "choc-cardiogenique",
            name: "État De Choc Cardiogénique",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("choc-cardiogenique", 5),
          },
          {
            id: "intoxications-aigues",
            name: "Intoxications Aiguës",
            objectivesCount: 28,
            subObjectives: generateSubObjectives("intoxications-aigues", 6),
          },
          {
            id: "etats-septiques-graves",
            name: "États Septiques Graves",
            objectivesCount: 24,
            subObjectives: generateSubObjectives("etats-septiques-graves", 5),
          },
          {
            id: "arret-cardiorespiratoire",
            name: "Arrêt Cardiorespiratoire",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("arret-cardiorespiratoire", 5),
          },
          {
            id: "polytraumatismes",
            name: "Polytraumatismes",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("polytraumatismes", 5),
          },
        ],
      },
      {
        id: "urologie",
        name: "Urologie",
        color: "#0EA5E9",
        courses: [
          {
            id: "infections-urinaires",
            name: "Infections Urinaires",
            objectivesCount: 20,
            subObjectives: generateSubObjectives("infections-urinaires", 5),
          },
          {
            id: "lithiases-urinaires",
            name: "Lithiases Urinaires",
            objectivesCount: 18,
            subObjectives: generateSubObjectives("lithiases-urinaires", 4),
          },
          {
            id: "tumeur-prostate",
            name: "Tumeur De La Prostate",
            objectivesCount: 22,
            subObjectives: generateSubObjectives("tumeur-prostate", 5),
          },
        ],
      },
    ],
  },
];

// ============================================
// QBank Mock Data (Specialties & Subjects)
// ============================================

export const QBANK_SPECIALTIES = [
  { id: "1", name: "Cardiologie-CCV", count: 120 },
  { id: "2", name: "Chirurgie Générale", count: 85 },
  { id: "3", name: "Endocrinologie", count: 94 },
  { id: "4", name: "Gastrologie-Entérologie", count: 110 },
  { id: "5", name: "Gynécologie-Obstétrique", count: 156 },
  { id: "6", name: "Hématologie", count: 78 },
  { id: "7", name: "Infectieux", count: 132 },
  { id: "8", name: "Neurologie", count: 98 },
  { id: "9", name: "Néphrologie", count: 65 },
  { id: "10", name: "ORL", count: 54 },
  { id: "11", name: "Ophtalmologie", count: 45 },
  { id: "12", name: "Ortho", count: 88 },
  { id: "13", name: "Rhumato", count: 62 },
  { id: "14", name: "Pneumologie", count: 105 },
  { id: "15", name: "Psychiatrie", count: 76 },
  { id: "16", name: "Pédiatrie", count: 145 },
  { id: "17", name: "Réanimation", count: 42 },
  { id: "18", name: "Urologie", count: 58 },
];

export const QBANK_SUBJECTS = [
  { name: "Ischémie Aiguë Des Membres", count: 45 },
  { name: "Syndromes Coronariens Aigus", count: 82 },
  { name: "Endocardites Infectieuses", count: 34 },
  { name: "Douleurs Thoraciques Aigües", count: 56 },
  { name: "Maladies Veineuses Thrombo-Emboliques", count: 67 },
  { name: "Hypertension Artérielle", count: 89 },
  { name: "Occlusions Intestinales Aiguës", count: 43 },
  { name: "Hémorragies Digestives", count: 51 },
  { name: "Hydatidoses Hépatiques & Pulmonaires", count: 28 },
  { name: "Péritonites Aiguës", count: 39 },
  { name: "Cancers Colorectaux", count: 64 },
  { name: "Appendicite Aiguë", count: 42 },
  { name: "Hépatites Virales", count: 55 },
  { name: "Diarrhées Chroniques", count: 37 },
  { name: "Ictères", count: 48 },
  { name: "Ulcère Gastrique & Duodénal", count: 52 },
  { name: "Cancer du col de l'utérus", count: 41 },
  { name: "Métrorragies", count: 33 },
  { name: "Cancer Du Sein", count: 76 },
  { name: "Contraception", count: 49 },
  { name: "Prééclampsies & Éclampsies", count: 31 },
  { name: "Grossesse Extra-utérine", count: 38 },
  { name: "Accident Vasculaire Cérébral", count: 85 },
  { name: "Céphalées", count: 47 },
  { name: "Épilepsies", count: 59 },
  { name: "Cancer Du Cavum", count: 24 },
  { name: "Œil Rouge", count: 29 },
  { name: "Dysphagies", count: 22 },
  { name: "Infections Des Voies Aériennes Supérieures", count: 61 },
  { name: "Infections Respiratoires Basses", count: 72 },
  { name: "Tuberculose Pulmonaire Commune", count: 58 },
  { name: "Broncho-Pneumopathie Chronique Obliterante", count: 65 },
  { name: "Cancers Broncho-Pulmonaires", count: 71 },
  { name: "Asthme", count: 84 },
  { name: "États Confusionnels", count: 26 },
  { name: "Troubles Anxieux", count: 53 },
  { name: "Troubles De L'humeur", count: 68 },
  { name: "Schizophrénie", count: 44 },
];

export const QBANK_MODES = [
  { id: "unused", label: "Non fait", count: 1245, color: "default" },
  { id: "incorrect", label: "Faux", count: 320, color: "error" },
  { id: "incomplete", label: "Incomplet", count: 15, color: "warning" },
  { id: "marked", label: "Marqué", count: 850, color: "success" },
] as const;

// ============================================
// Mock Exams Data
// ============================================

export const MOCK_EXAMS = {
  practice: [
    { id: "practice-1", name: "Practice Exam 1", questionCount: 100 },
    { id: "practice-2", name: "Practice Exam 2", questionCount: 100 },
    { id: "practice-3", name: "Practice Exam 3", questionCount: 100 },
  ],
  simulation: [
    { id: "sim-1", name: "Full Simulation - Day 1", questionCount: 200 },
    { id: "sim-2", name: "Full Simulation - Day 2", questionCount: 200 },
    { id: "sim-3", name: "Combined Simulation", questionCount: 400 },
  ],
};

// ============================================
// Helper Functions
// ============================================

/**
 * Get certifications filtered by selected days
 */
export function getCertificationsByDays(days: string[]) {
  return EXTENDED_EXAMS.filter((exam) => days.includes(exam.id)).flatMap(
    (exam) => exam.certifications
  );
}

/**
 * Get courses/objectives filtered by selected certifications
 */
export function getCoursesByCertifications(certificationIds: string[]) {
  const courses: Array<{
    course: (typeof EXTENDED_EXAMS)[0]["certifications"][0]["courses"][0];
    certificationId: string;
    certificationName: string;
    certificationColor: string;
  }> = [];

  for (const exam of EXTENDED_EXAMS) {
    for (const cert of exam.certifications) {
      if (certificationIds.includes(cert.id)) {
        for (const course of cert.courses) {
          courses.push({
            course,
            certificationId: cert.id,
            certificationName: cert.name,
            certificationColor: cert.color,
          });
        }
      }
    }
  }

  return courses;
}

/**
 * Get sub-objectives filtered by selected courses/objectives
 */
export function getSubObjectivesByCourses(courseIds: string[]) {
  const subObjectives: Array<{
    subObjective: SubObjective;
    courseId: string;
    courseName: string;
  }> = [];

  for (const exam of EXTENDED_EXAMS) {
    for (const cert of exam.certifications) {
      for (const course of cert.courses) {
        if (courseIds.includes(course.id)) {
          for (const sub of course.subObjectives) {
            subObjectives.push({
              subObjective: sub,
              courseId: course.id,
              courseName: course.name,
            });
          }
        }
      }
    }
  }

  return subObjectives;
}

/**
 * Calculate smart estimation based on selected sub-objectives
 */
export function calculateSmartEstimation(subObjectiveIds: string[]): number {
  let totalMinutes = 0;

  for (const exam of EXTENDED_EXAMS) {
    for (const cert of exam.certifications) {
      for (const course of cert.courses) {
        for (const sub of course.subObjectives) {
          if (subObjectiveIds.includes(sub.id)) {
            totalMinutes += sub.estimatedMinutes;
          }
        }
      }
    }
  }

  return totalMinutes;
}
