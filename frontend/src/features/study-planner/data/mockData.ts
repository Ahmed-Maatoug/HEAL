import { format, addDays, subDays } from "date-fns";
import type {
  MedicalSubject,
  MedicalSystem,
  Exam,
  Task,
  StudyPlan,
  WeeklySchedule,
  DayOfWeek,
} from "../types";

// ============================================
// Exams, Certifications & Courses
// ============================================

export const EXAMS: Exam[] = [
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
          },
          {
            id: "syndromes-coronariens-aigus",
            name: "Syndromes Coronariens Aigus",
            objectivesCount: 25,
          },
          {
            id: "endocardites-infectieuses",
            name: "Endocardites Infectieuses",
            objectivesCount: 18,
          },
          {
            id: "douleurs-thoraciques-aigues",
            name: "Douleurs Thoraciques Aigües",
            objectivesCount: 20,
          },
          {
            id: "maladies-veineuses-thrombo",
            name: "Maladies Veineuses Thrombo-Emboliques",
            objectivesCount: 22,
          },
          {
            id: "hypertension-arterielle",
            name: "Hypertension Artérielle",
            objectivesCount: 28,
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
          },
          {
            id: "hemorragies-digestives",
            name: "Hémorragies Digestives",
            objectivesCount: 18,
          },
          {
            id: "hydatidoses",
            name: "Hydatidoses Hépatiques & Pulmonaires",
            objectivesCount: 15,
          },
          {
            id: "peritonites-aigues",
            name: "Péritonites Aiguës",
            objectivesCount: 16,
          },
          {
            id: "cancers-colorectaux",
            name: "Cancers Colorectaux",
            objectivesCount: 22,
          },
          {
            id: "appendicite-aigue",
            name: "Appendicite Aiguë",
            objectivesCount: 12,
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
          },
          {
            id: "diarrhees-chroniques",
            name: "Diarrhées Chroniques",
            objectivesCount: 16,
          },
          { id: "icteres", name: "Ictères", objectivesCount: 18 },
          {
            id: "ulcere-gastrique",
            name: "Ulcère Gastrique & Duodénal",
            objectivesCount: 15,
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
          },
          { id: "metrorragies", name: "Métrorragies", objectivesCount: 14 },
          { id: "cancer-sein", name: "Cancer Du Sein", objectivesCount: 25 },
          { id: "contraception", name: "Contraception", objectivesCount: 18 },
          {
            id: "preeclampsies-eclampsies",
            name: "Prééclampsies & Éclampsies",
            objectivesCount: 22,
          },
          {
            id: "grossesse-extra-uterine",
            name: "Grossesse Extra-utérine",
            objectivesCount: 16,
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
          },
          { id: "cephalees", name: "Céphalées", objectivesCount: 18 },
          { id: "epilepsies", name: "Épilepsies", objectivesCount: 22 },
        ],
      },
      {
        id: "orl-ophtalmologie",
        name: "ORL, Ophtalmologie",
        color: "#06B6D4",
        courses: [
          { id: "cancer-cavum", name: "Cancer Du Cavum", objectivesCount: 15 },
          { id: "oeil-rouge", name: "Œil Rouge", objectivesCount: 18 },
          { id: "dysphagies", name: "Dysphagies", objectivesCount: 14 },
          {
            id: "infections-voies-sup",
            name: "Infections Des Voies Aériennes Supérieures",
            objectivesCount: 20,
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
          },
          {
            id: "tuberculose-pulmonaire",
            name: "Tuberculose Pulmonaire Commune",
            objectivesCount: 28,
          },
          {
            id: "bpco",
            name: "Broncho-Pneumopathie Chronique Obliterante",
            objectivesCount: 24,
          },
          {
            id: "cancers-broncho-pulmonaires",
            name: "Cancers Broncho-Pulmonaires",
            objectivesCount: 22,
          },
          { id: "asthme", name: "Asthme", objectivesCount: 26 },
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
          },
          {
            id: "troubles-anxieux",
            name: "Troubles Anxieux",
            objectivesCount: 20,
          },
          {
            id: "troubles-humeur",
            name: "Troubles De L'humeur",
            objectivesCount: 22,
          },
          { id: "schizophrenie", name: "Schizophrénie", objectivesCount: 25 },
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
          },
          {
            id: "hypothyroidies",
            name: "Hypothyroïdies de l'enfant et de l'adulte",
            objectivesCount: 18,
          },
          { id: "diabete-sucre", name: "Diabète Sucré", objectivesCount: 35 },
          { id: "dyslipidemies", name: "Dyslipidémies", objectivesCount: 16 },
          { id: "hypercalcemies", name: "Hypercalcémies", objectivesCount: 14 },
          {
            id: "insuffisance-surrenalienne",
            name: "Insuffisance Surrénalienne Aiguë",
            objectivesCount: 18,
          },
        ],
      },
      {
        id: "hematologie",
        name: "Hématologie",
        color: "#DC2626",
        courses: [
          { id: "purpuras", name: "Purpuras", objectivesCount: 16 },
          { id: "splenomegalies", name: "Splénomégalies", objectivesCount: 14 },
          {
            id: "transfusion-sanguine",
            name: "Transfusion Sanguine",
            objectivesCount: 20,
          },
          { id: "anemies", name: "Anémies", objectivesCount: 28 },
          {
            id: "adenopathies-superficielles",
            name: "Adénopathies Superficielles",
            objectivesCount: 15,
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
          },
          {
            id: "ist",
            name: "Infections Sexuellement Transmissibles",
            objectivesCount: 22,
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
          },
          {
            id: "troubles-acido-basiques",
            name: "Troubles Acido-Basiques",
            objectivesCount: 20,
          },
          { id: "hematuries", name: "Hématuries", objectivesCount: 14 },
          { id: "ira", name: "Insuffisance Rénale Aiguë", objectivesCount: 26 },
          { id: "oedemes", name: "Œdèmes", objectivesCount: 16 },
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
          },
          {
            id: "arthrite-septique",
            name: "Arthrite Septique",
            objectivesCount: 18,
          },
          {
            id: "fractures-ouvertes-jambe",
            name: "Fractures Ouvertes De La Jambe",
            objectivesCount: 16,
          },
        ],
      },
      {
        id: "pediatrie",
        name: "Pédiatrie",
        color: "#F472B6",
        courses: [
          { id: "vaccinations", name: "Vaccinations", objectivesCount: 22 },
          { id: "bronchiolite", name: "Bronchiolite", objectivesCount: 18 },
          {
            id: "deshydratations-enfant",
            name: "Déshydratations Aiguës De L'enfant",
            objectivesCount: 20,
          },
        ],
      },
      {
        id: "reanimation",
        name: "Réanimation",
        color: "#EF4444",
        courses: [
          { id: "coma", name: "Coma", objectivesCount: 22 },
          {
            id: "pec-douleur-aigue",
            name: "P.E.C Douleur Aiguë",
            objectivesCount: 18,
          },
          {
            id: "brulures-cutanees",
            name: "Brûlures Cutanées",
            objectivesCount: 16,
          },
          {
            id: "choc-hemorragique",
            name: "État De Choc Hémorragique",
            objectivesCount: 24,
          },
          {
            id: "traumatisme-cranien",
            name: "Traumatisme Crânien",
            objectivesCount: 26,
          },
          {
            id: "choc-cardiogenique",
            name: "État De Choc Cardiogénique",
            objectivesCount: 22,
          },
          {
            id: "intoxications-aigues",
            name: "Intoxications Aiguës",
            objectivesCount: 28,
          },
          {
            id: "etats-septiques-graves",
            name: "États Septiques Graves",
            objectivesCount: 24,
          },
          {
            id: "arret-cardiorespiratoire",
            name: "Arrêt Cardiorespiratoire",
            objectivesCount: 20,
          },
          {
            id: "polytraumatismes",
            name: "Polytraumatismes",
            objectivesCount: 22,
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
          },
          {
            id: "lithiases-urinaires",
            name: "Lithiases Urinaires",
            objectivesCount: 18,
          },
          {
            id: "tumeur-prostate",
            name: "Tumeur De La Prostate",
            objectivesCount: 22,
          },
        ],
      },
    ],
  },
];

// ============================================
// Medical Subjects
// ============================================

export const MEDICAL_SUBJECTS: MedicalSubject[] = [
  {
    id: "anatomy",
    name: "Anatomy",
    questionCount: 450,
    flashcardCount: 320,
    color: "#3B82F6",
  },
  {
    id: "behavioral",
    name: "Behavioral Science",
    questionCount: 280,
    flashcardCount: 180,
    color: "#8B5CF6",
  },
  {
    id: "biochemistry",
    name: "Biochemistry",
    questionCount: 380,
    flashcardCount: 290,
    color: "#EC4899",
  },
  {
    id: "biostatistics",
    name: "Biostatistics & Epidemiology",
    questionCount: 220,
    flashcardCount: 140,
    color: "#F59E0B",
  },
  {
    id: "cell-biology",
    name: "Cell Biology",
    questionCount: 190,
    flashcardCount: 150,
    color: "#10B981",
  },
  {
    id: "genetics",
    name: "Genetics",
    questionCount: 310,
    flashcardCount: 240,
    color: "#6366F1",
  },
  {
    id: "immunology",
    name: "Immunology",
    questionCount: 340,
    flashcardCount: 260,
    color: "#EF4444",
  },
  {
    id: "microbiology",
    name: "Microbiology",
    questionCount: 520,
    flashcardCount: 380,
    color: "#14B8A6",
  },
  {
    id: "pathology",
    name: "Pathology",
    questionCount: 680,
    flashcardCount: 520,
    color: "#F97316",
  },
  {
    id: "pharmacology",
    name: "Pharmacology",
    questionCount: 580,
    flashcardCount: 420,
    color: "#84CC16",
  },
  {
    id: "physiology",
    name: "Physiology",
    questionCount: 490,
    flashcardCount: 350,
    color: "#06B6D4",
  },
];

export const MEDICAL_SYSTEMS: MedicalSystem[] = [
  {
    id: "cardiovascular",
    name: "Cardiovascular",
    questionCount: 380,
    flashcardCount: 280,
  },
  {
    id: "endocrine",
    name: "Endocrine",
    questionCount: 290,
    flashcardCount: 210,
  },
  {
    id: "gastrointestinal",
    name: "Gastrointestinal",
    questionCount: 320,
    flashcardCount: 240,
  },
  {
    id: "hematology",
    name: "Hematology & Oncology",
    questionCount: 350,
    flashcardCount: 260,
  },
  {
    id: "musculoskeletal",
    name: "Musculoskeletal",
    questionCount: 280,
    flashcardCount: 200,
  },
  {
    id: "nervous",
    name: "Nervous System",
    questionCount: 420,
    flashcardCount: 320,
  },
  { id: "renal", name: "Renal", questionCount: 260, flashcardCount: 190 },
  {
    id: "reproductive",
    name: "Reproductive",
    questionCount: 310,
    flashcardCount: 230,
  },
  {
    id: "respiratory",
    name: "Respiratory",
    questionCount: 340,
    flashcardCount: 250,
  },
  {
    id: "skin",
    name: "Skin & Connective Tissue",
    questionCount: 180,
    flashcardCount: 130,
  },
];

// ============================================
// Default Weekly Schedule
// ============================================

export const DEFAULT_WEEKLY_SCHEDULE: WeeklySchedule = {
  sunday: {
    day: "sunday",
    isAvailable: false,
    hoursAvailable: 0,
    isCatchUpDay: true,
    isOffDay: false,
  },
  monday: {
    day: "monday",
    isAvailable: true,
    hoursAvailable: 4,
    isCatchUpDay: false,
    isOffDay: false,
  },
  tuesday: {
    day: "tuesday",
    isAvailable: true,
    hoursAvailable: 4,
    isCatchUpDay: false,
    isOffDay: false,
  },
  wednesday: {
    day: "wednesday",
    isAvailable: true,
    hoursAvailable: 4,
    isCatchUpDay: false,
    isOffDay: false,
  },
  thursday: {
    day: "thursday",
    isAvailable: true,
    hoursAvailable: 4,
    isCatchUpDay: false,
    isOffDay: false,
  },
  friday: {
    day: "friday",
    isAvailable: true,
    hoursAvailable: 4,
    isCatchUpDay: false,
    isOffDay: false,
  },
  saturday: {
    day: "saturday",
    isAvailable: true,
    hoursAvailable: 6,
    isCatchUpDay: false,
    isOffDay: false,
  },
};

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  sunday: "Sun",
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
};

export const DAY_FULL_LABELS: Record<DayOfWeek, string> = {
  sunday: "Sunday",
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
};

// ============================================
// Task Color Mapping
// ============================================

export const TASK_COLORS = {
  questions: {
    bg: "bg-purple-50",
    border: "border-purple-200",
    text: "text-purple-700",
    accent: "bg-purple-500",
    badge: "bg-purple-100 text-purple-800",
  },
  flashcards: {
    bg: "bg-orange-50",
    border: "border-orange-200",
    text: "text-orange-700",
    accent: "bg-orange-500",
    badge: "bg-orange-100 text-orange-800",
  },
  video: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    accent: "bg-blue-500",
    badge: "bg-blue-100 text-blue-800",
  },
  "focus-time": {
    bg: "bg-cyan-50",
    border: "border-cyan-200",
    text: "text-cyan-700",
    accent: "bg-cyan-500",
    badge: "bg-cyan-100 text-cyan-800",
  },
  custom: {
    bg: "bg-gray-50",
    border: "border-gray-200",
    text: "text-gray-700",
    accent: "bg-gray-500",
    badge: "bg-gray-100 text-gray-800",
  },
  completed: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    accent: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-800",
  },
  overdue: {
    bg: "bg-red-50",
    border: "border-red-300",
    text: "text-red-700",
    accent: "bg-red-500",
    badge: "bg-red-100 text-red-800",
  },
} as const;

// ============================================
// Generate Mock Tasks
// ============================================

const today = new Date();

export const generateMockTasks = (): Task[] => {
  const tasks: Task[] = [];
  let taskId = 1;

  // Generate past week tasks (7 days back)
  for (let dayOffset = -7; dayOffset < 0; dayOffset++) {
    const date = addDays(today, dayOffset);
    const dateStr = format(date, "yyyy-MM-dd");
    const dayOfWeek = date.getDay();

    // Skip Sundays (off day)
    if (dayOfWeek === 0) continue;

    // Random number of tasks per day (2-4 tasks)
    const tasksPerDay = 2 + Math.floor(Math.random() * 3);

    // Available task types and configurations
    const taskConfigs = [
      {
        type: "questions" as const,
        titles: [
          "USMLE Practice Questions",
          "Pathology Question Bank",
          "Pharmacology Review Questions",
          "Systems-based Questions",
        ],
        metadata: {
          mode: "tutor" as const,
          questionCount: 40 + Math.floor(Math.random() * 60),
          subjects: ["pathology", "pharmacology", "physiology"],
          systems: ["cardiovascular", "respiratory"],
          completedCount: undefined,
          correctCount: undefined,
        },
      },
      {
        type: "flashcards" as const,
        titles: [
          "Flashcard Review Session",
          "Biochemistry Flashcards",
          "Anatomy Flashcards",
          "Quick Review Cards",
        ],
        metadata: {
          cardCount: 50 + Math.floor(Math.random() * 100),
          subjects: ["biochemistry", "anatomy"],
          reviewedCount: undefined,
          masteredCount: undefined,
        },
      },
      {
        type: "video" as const,
        titles: [
          "Lecture Video Review",
          "Pathoma Videos",
          "Sketchy Medical Videos",
          "Board Review Videos",
        ],
        metadata: {
          videoId: "video-" + Math.random().toString(36).substr(2, 9),
          videoTitle: "Medical Education Video",
          durationMinutes: 30 + Math.floor(Math.random() * 60),
          watchedMinutes: undefined,
        },
      },
      {
        type: "focus-time" as const,
        titles: [
          "Deep Study Session",
          "Focused Reading Time",
          "Concept Review",
          "Notes Review",
        ],
        metadata: {
          topic: "Medical Concepts Review",
          notes: "Focus on key concepts in physiology and pharmacology",
        },
      },
    ];

    // Random durations (1-4 hours)
    const durations = [60, 120, 180, 240];
    // Random start times
    const startTimes = [
      "08:00",
      "09:00",
      "10:00",
      "11:00",
      "13:00",
      "14:00",
      "15:00",
      "17:00",
    ];

    for (let i = 0; i < tasksPerDay; i++) {
      // Random task configuration
      const configIndex = Math.floor(Math.random() * taskConfigs.length);
      const config = taskConfigs[configIndex];
      const duration = durations[Math.floor(Math.random() * durations.length)];
      const time = startTimes[Math.floor(Math.random() * startTimes.length)];
      const status = Math.random() > 0.3 ? "completed" : "skipped";
      const title =
        config.titles[Math.floor(Math.random() * config.titles.length)];

      const baseTask = {
        id: `task-past-${taskId++}`,
        date: dateStr,
        time: time,
        status: status,
        title: title,
        estimatedMinutes: duration,
        actualMinutes:
          status === "completed"
            ? duration + Math.floor(Math.random() * 30) - 15
            : undefined,
        createdAt: format(subDays(date, 14), "yyyy-MM-dd'T'HH:mm:ss"),
        updatedAt: format(date, "yyyy-MM-dd'T'HH:mm:ss"),
        order: i + 1,
      };

      // Type-safe task creation based on config type
      if (config.type === "questions") {
        tasks.push({
          ...baseTask,
          type: "questions",
          metadata: config.metadata,
        } as Task);
      } else if (config.type === "flashcards") {
        tasks.push({
          ...baseTask,
          type: "flashcards",
          metadata: config.metadata,
        } as Task);
      } else if (config.type === "video") {
        tasks.push({
          ...baseTask,
          type: "video",
          metadata: config.metadata,
        } as Task);
      } else if (config.type === "focus-time") {
        tasks.push({
          ...baseTask,
          type: "focus-time",
          metadata: config.metadata,
        } as Task);
      }
    }
  }

  // Generate tasks for current week and next 2 weeks
  for (let dayOffset = 0; dayOffset <= 14; dayOffset++) {
    const date = addDays(today, dayOffset);
    const dateStr = format(date, "yyyy-MM-dd");
    const dayOfWeek = date.getDay();

    // Skip Sundays (off day)
    if (dayOfWeek === 0) continue;

    // Questions task
    tasks.push({
      id: `task-${taskId++}`,
      date: dateStr,
      time: "09:00",
      type: "questions",
      status: dayOffset === 0 ? "in-progress" : "scheduled",
      title: "USMLE Practice Questions",
      estimatedMinutes: 180 + Math.floor(Math.random() * 60),
      actualMinutes: undefined,
      createdAt: format(subDays(date, 7), "yyyy-MM-dd'T'HH:mm:ss"),
      updatedAt: format(date, "yyyy-MM-dd'T'HH:mm:ss"),
      order: 1,
      metadata: {
        mode: "tutor" as const,
        questionCount: 40 + Math.floor(Math.random() * 20),
        subjects: ["pathology", "pharmacology", "physiology"],
        systems: ["cardiovascular", "respiratory"],
        completedCount: undefined,
        correctCount: undefined,
      },
    });

    // Flashcard task (not every day)
    if (dayOfWeek !== 6 || Math.random() > 0.3) {
      tasks.push({
        id: `task-${taskId++}`,
        date: dateStr,
        time: "14:00",
        type: "flashcards",
        status: "scheduled",
        title: "Flashcard Review",
        estimatedMinutes: 45 + Math.floor(Math.random() * 30),
        actualMinutes: undefined,
        createdAt: format(subDays(date, 7), "yyyy-MM-dd'T'HH:mm:ss"),
        updatedAt: format(date, "yyyy-MM-dd'T'HH:mm:ss"),
        order: 2,
        metadata: {
          cardCount: 80 + Math.floor(Math.random() * 40),
          subjects: ["biochemistry", "microbiology"],
          reviewedCount: undefined,
          masteredCount: undefined,
        },
      });
    }
  }

  return tasks;
};

// ============================================
// Mock Study Plan
// ============================================

export const generateMockStudyPlan = (): StudyPlan => {
  return {
    id: "plan-1",
    userId: "user-1",
    planType: "select-study",
    name: "USMLE Step 1 Preparation",
    startDate: format(today, "yyyy-MM-dd"),
    endDate: format(addDays(today, 90), "yyyy-MM-dd"),
    weeklySchedule: DEFAULT_WEEKLY_SCHEDULE,
    pacingSettings: {
      minutesPerQuestion: 2,
      secondsPerFlashcard: 30,
    },
    includeQuestions: true,
    includeFlashcards: true,
    totalEstimatedHours: 366,
    createdAt: format(subDays(today, 7), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(today, "yyyy-MM-dd'T'HH:mm:ss"),
    isActive: true,
  };
};

// ============================================
// Wizard Steps Configuration
// ============================================

export const WIZARD_STEPS = [
  {
    id: 1,
    title: "Plan Type",
    description: "Choose your study approach",
  },
  {
    id: 2,
    title: "Dates",
    description: "Set your exam timeline",
  },
  {
    id: 3,
    title: "Pacing",
    description: "Configure your study pace",
  },
  {
    id: 4,
    title: "Availability",
    description: "Set your weekly schedule",
  },
];

// ============================================
// Sidebar Navigation Items
// ============================================

export const SIDEBAR_ITEMS = [
  { id: "welcome", label: "Welcome", icon: "Home" },
  { id: "study-planner", label: "Study Planner", icon: "Calendar" },
  { id: "create-test", label: "Create Test", icon: "FileQuestion" },
  { id: "previous-tests", label: "Previous Tests", icon: "History" },
  { id: "performance", label: "Performance", icon: "BarChart3" },
  { id: "search", label: "Search", icon: "Search" },
  { id: "notebook", label: "Notebook", icon: "BookOpen" },
] as const;

export type SidebarItemId = (typeof SIDEBAR_ITEMS)[number]["id"];
