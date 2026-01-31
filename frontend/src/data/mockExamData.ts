/**
 * Mock Exam Data for Development
 *
 * 56 exams: 4 faculties × 7 years (2020-2026) × 2 days
 * ~10 questions per exam with 4 answers each
 */

import {
  getObjectiveSeriesQuestions,
  getObjectiveSeriesAnswers,
  isObjectiveSeriesExam,
} from "./objectiveSeriesQuestions";

export interface MockExam {
  id: number;
  title: string;
  description: string;
  specialtyId: number;
  duration: number;
  questionCount: number;
  passingScore: number;
  isPublished: boolean;
  timeLimitMinutes: number;
  moduleId: number | null;
  createdAt: string;
}

export interface MockQuestion {
  id: number;
  examId: number;
  questionText: string;
  questionType: "SINGLE_CHOICE" | "MULTIPLE_CHOICE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  sequence: number;
  lessonId?: number;
}

export interface MockAnswer {
  id: number;
  questionId: number;
  answerText: string;
  isCorrect: boolean;
  sequence: number;
  explanation?: string;
}

// Faculties configuration
const FACULTIES = ["Tunis", "Monastir", "Sousse", "Sfax"];
const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"];
const DAYS = [1, 2];

// Medical question templates for variety
const QUESTION_TEMPLATES = [
  // Cardiology
  {
    category: "Cardiologie",
    questions: [
      {
        text: "Quel est le mécanisme d'action principal des inhibiteurs de l'enzyme de conversion (IEC) ?",
        answers: [
          { text: "Blocage de la conversion de l'angiotensine I en angiotensine II", correct: true, explanation: "Les IEC inhibent l'enzyme de conversion, empêchant la formation d'angiotensine II, un puissant vasoconstricteur." },
          { text: "Blocage des récepteurs bêta-adrénergiques", correct: false },
          { text: "Inhibition des canaux calciques", correct: false },
          { text: "Stimulation de la libération de rénine", correct: false },
        ],
      },
      {
        text: "Quelle est la complication la plus fréquente de l'infarctus du myocarde dans les premières heures ?",
        answers: [
          { text: "Arythmies ventriculaires", correct: true, explanation: "Les arythmies ventriculaires, notamment la fibrillation ventriculaire, sont la cause principale de décès dans les premières heures suivant un IDM." },
          { text: "Rupture cardiaque", correct: false },
          { text: "Insuffisance cardiaque chronique", correct: false },
          { text: "Péricardite", correct: false },
        ],
      },
      {
        text: "Quel examen permet de confirmer le diagnostic d'embolie pulmonaire ?",
        answers: [
          { text: "Angioscanner thoracique", correct: true, explanation: "L'angioscanner thoracique est l'examen de référence pour confirmer le diagnostic d'embolie pulmonaire." },
          { text: "Radiographie thoracique", correct: false },
          { text: "ECG seul", correct: false },
          { text: "Gazométrie artérielle", correct: false },
        ],
      },
    ],
  },
  // Nephrology
  {
    category: "Néphrologie",
    questions: [
      {
        text: "Quel est le critère principal pour définir une insuffisance rénale chronique ?",
        answers: [
          { text: "DFG < 60 mL/min/1.73m² pendant plus de 3 mois", correct: true, explanation: "L'IRC est définie par un DFG < 60 mL/min/1.73m² persistant pendant plus de 3 mois, selon les critères KDIGO." },
          { text: "Créatininémie > 100 µmol/L", correct: false },
          { text: "Protéinurie isolée", correct: false },
          { text: "Hypertension artérielle", correct: false },
        ],
      },
      {
        text: "Quelle est l'étiologie la plus fréquente de l'insuffisance rénale chronique en France ?",
        answers: [
          { text: "Néphropathie diabétique", correct: true, explanation: "La néphropathie diabétique est la première cause d'IRC terminale dans les pays occidentaux." },
          { text: "Glomérulonéphrite chronique", correct: false },
          { text: "Polykystose rénale", correct: false },
          { text: "Néphropathie interstitielle", correct: false },
        ],
      },
    ],
  },
  // Pneumology
  {
    category: "Pneumologie",
    questions: [
      {
        text: "Quel est le traitement de première intention de l'asthme persistant léger ?",
        answers: [
          { text: "Corticostéroïdes inhalés à faible dose", correct: true, explanation: "Les CSI à faible dose constituent le traitement de fond de première ligne dans l'asthme persistant léger." },
          { text: "Bêta-2 mimétiques de longue durée d'action seuls", correct: false },
          { text: "Antileucotriènes seuls", correct: false },
          { text: "Corticostéroïdes oraux", correct: false },
        ],
      },
      {
        text: "Quel aspect radiologique est caractéristique de la BPCO sévère ?",
        answers: [
          { text: "Distension thoracique avec aplatissement des coupoles diaphragmatiques", correct: true, explanation: "L'hyperinflation pulmonaire avec aplatissement des coupoles est caractéristique de l'emphysème associé à la BPCO." },
          { text: "Opacités alvéolaires bilatérales", correct: false },
          { text: "Épanchement pleural unilatéral", correct: false },
          { text: "Masse pulmonaire unique", correct: false },
        ],
      },
    ],
  },
  // Gastroenterology
  {
    category: "Gastro-entérologie",
    questions: [
      {
        text: "Quel est le traitement éradicateur de première intention de l'infection à Helicobacter pylori ?",
        answers: [
          { text: "Trithérapie : IPP + amoxicilline + clarithromycine pendant 14 jours", correct: true, explanation: "La trithérapie avec IPP double dose + amoxicilline + clarithromycine pendant 14 jours est le traitement de référence." },
          { text: "Monothérapie par IPP pendant 1 mois", correct: false },
          { text: "Antiacides seuls", correct: false },
          { text: "Bismuth seul", correct: false },
        ],
      },
      {
        text: "Quel marqueur biologique est le plus spécifique de la pancréatite aiguë ?",
        answers: [
          { text: "Lipasémie", correct: true, explanation: "La lipasémie est plus spécifique que l'amylasémie pour le diagnostic de pancréatite aiguë." },
          { text: "Amylasémie", correct: false },
          { text: "CRP", correct: false },
          { text: "Bilirubine totale", correct: false },
        ],
      },
    ],
  },
  // Neurology
  {
    category: "Neurologie",
    questions: [
      {
        text: "Quel est le délai maximal pour la thrombolyse IV dans l'AVC ischémique ?",
        answers: [
          { text: "4h30 après le début des symptômes", correct: true, explanation: "La thrombolyse IV par rtPA peut être administrée jusqu'à 4h30 après le début des symptômes." },
          { text: "6 heures", correct: false },
          { text: "12 heures", correct: false },
          { text: "24 heures", correct: false },
        ],
      },
      {
        text: "Quel signe clinique est pathognomonique de la maladie de Parkinson ?",
        answers: [
          { text: "Tremblement de repos asymétrique", correct: true, explanation: "Le tremblement de repos, asymétrique, disparaissant au mouvement, est caractéristique de la maladie de Parkinson." },
          { text: "Tremblement d'action", correct: false },
          { text: "Rigidité symétrique", correct: false },
          { text: "Akinésie isolée", correct: false },
        ],
      },
    ],
  },
  // Endocrinology
  {
    category: "Endocrinologie",
    questions: [
      {
        text: "Quel est l'objectif d'HbA1c recommandé pour la plupart des patients diabétiques de type 2 ?",
        answers: [
          { text: "< 7%", correct: true, explanation: "Un objectif d'HbA1c < 7% est recommandé pour la plupart des patients DT2, à individualiser selon le profil." },
          { text: "< 5%", correct: false },
          { text: "< 10%", correct: false },
          { text: "< 8.5%", correct: false },
        ],
      },
      {
        text: "Quel est le premier examen à réaliser devant une suspicion d'hyperthyroïdie ?",
        answers: [
          { text: "TSH", correct: true, explanation: "La TSH est l'examen de première intention : elle sera basse en cas d'hyperthyroïdie primaire." },
          { text: "T4 libre seule", correct: false },
          { text: "Scintigraphie thyroïdienne", correct: false },
          { text: "Anticorps anti-TPO", correct: false },
        ],
      },
    ],
  },
  // Infectious diseases
  {
    category: "Maladies infectieuses",
    questions: [
      {
        text: "Quelle est l'antibiothérapie probabiliste de première intention dans la pneumonie aiguë communautaire non grave ?",
        answers: [
          { text: "Amoxicilline 1g × 3/jour", correct: true, explanation: "L'amoxicilline reste le traitement de première intention de la PAC non grave, ciblant le pneumocoque." },
          { text: "Fluoroquinolone d'emblée", correct: false },
          { text: "Céphalosporine de 3ème génération IV", correct: false },
          { text: "Macrolide seul", correct: false },
        ],
      },
      {
        text: "Quel est le délai d'incubation habituel de la grippe ?",
        answers: [
          { text: "1 à 3 jours", correct: true, explanation: "L'incubation de la grippe est courte, généralement de 1 à 3 jours." },
          { text: "7 à 14 jours", correct: false },
          { text: "21 jours", correct: false },
          { text: "48 heures", correct: false },
        ],
      },
    ],
  },
  // Hematology
  {
    category: "Hématologie",
    questions: [
      {
        text: "Quel est le seuil de plaquettes pour définir une thrombopénie ?",
        answers: [
          { text: "< 150 G/L", correct: true, explanation: "Une thrombopénie est définie par des plaquettes < 150 G/L." },
          { text: "< 300 G/L", correct: false },
          { text: "< 50 G/L", correct: false },
          { text: "< 100 G/L", correct: false },
        ],
      },
      {
        text: "Quelle anomalie est caractéristique de l'anémie ferriprive ?",
        answers: [
          { text: "Microcytose hypochrome avec ferritine basse", correct: true, explanation: "L'anémie ferriprive associe microcytose, hypochromie et ferritine effondrée." },
          { text: "Macrocytose isolée", correct: false },
          { text: "Normocytose avec réticulocytes élevés", correct: false },
          { text: "Ferritine élevée", correct: false },
        ],
      },
    ],
  },
  // Rheumatology
  {
    category: "Rhumatologie",
    questions: [
      {
        text: "Quel est le critère biologique principal de la polyarthrite rhumatoïde ?",
        answers: [
          { text: "Facteur rhumatoïde et anticorps anti-CCP positifs", correct: true, explanation: "Le FR et les anti-CCP sont les marqueurs sérologiques de la PR, les anti-CCP étant plus spécifiques." },
          { text: "Anticorps antinucléaires seuls", correct: false },
          { text: "VS normale", correct: false },
          { text: "Uricémie élevée", correct: false },
        ],
      },
      {
        text: "Quelle est la localisation typique de l'arthrose ?",
        answers: [
          { text: "Articulations portantes (genoux, hanches) et interphalangiennes distales", correct: true, explanation: "L'arthrose touche préférentiellement les articulations portantes et les IPD des mains." },
          { text: "Articulations métacarpophalangiennes", correct: false },
          { text: "Poignets de façon bilatérale", correct: false },
          { text: "Chevilles exclusivement", correct: false },
        ],
      },
    ],
  },
  // Dermatology
  {
    category: "Dermatologie",
    questions: [
      {
        text: "Quelle est la lésion élémentaire de l'urticaire ?",
        answers: [
          { text: "Papule œdémateuse prurigineuse fugace", correct: true, explanation: "L'urticaire se manifeste par des papules œdémateuses, prurigineuses et fugaces (< 24h)." },
          { text: "Vésicule", correct: false },
          { text: "Bulle", correct: false },
          { text: "Nodule sous-cutané", correct: false },
        ],
      },
      {
        text: "Quel est le traitement de première intention du psoriasis en plaques modéré ?",
        answers: [
          { text: "Dermocorticoïdes et/ou dérivés de la vitamine D", correct: true, explanation: "Les topiques (dermocorticoïdes, calcipotriol) sont le traitement de première ligne du psoriasis modéré." },
          { text: "Méthotrexate d'emblée", correct: false },
          { text: "Biothérapie", correct: false },
          { text: "Corticothérapie orale", correct: false },
        ],
      },
    ],
  },
];

// Generate all exams
function generateMockExams(): MockExam[] {
  const exams: MockExam[] = [];
  let examId = 1;

  for (const year of YEARS) {
    for (const faculty of FACULTIES) {
      for (const day of DAYS) {
        exams.push({
          id: examId,
          title: `Examen National F.M.${faculty} ${year} - Jour ${day}`,
          description: `Examen national de médecine - Faculté de Médecine de ${faculty} - Session ${year} - Jour ${day}`,
          specialtyId: day, // Use day as specialty ID for grouping
          duration: 180,
          questionCount: 10,
          passingScore: 60,
          isPublished: true,
          timeLimitMinutes: 180,
          moduleId: null,
          createdAt: `${year}-06-${String(day * 10).padStart(2, "0")}T08:00:00Z`,
        });
        examId++;
      }
    }
  }

  return exams;
}

// Generate questions for all exams
function generateMockQuestions(): MockQuestion[] {
  const questions: MockQuestion[] = [];
  let questionId = 1;
  const exams = generateMockExams();

  for (const exam of exams) {
    // Generate 10 questions per exam, cycling through templates
    for (let seq = 1; seq <= 10; seq++) {
      const templateCategoryIndex =
        (exam.id + seq) % QUESTION_TEMPLATES.length;
      const category = QUESTION_TEMPLATES[templateCategoryIndex];
      const questionIndex = (exam.id + seq) % category.questions.length;
      const template = category.questions[questionIndex];

      const difficulties: ("EASY" | "MEDIUM" | "HARD")[] = [
        "EASY",
        "MEDIUM",
        "HARD",
      ];
      const difficulty = difficulties[(exam.id + seq) % 3];

      questions.push({
        id: questionId,
        examId: exam.id,
        questionText: `[${category.category}] ${template.text}`,
        questionType: seq % 4 === 0 ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE",
        difficulty,
        points: difficulty === "HARD" ? 2 : 1,
        sequence: seq,
        lessonId: (exam.id * 10 + seq) % 100 + 1,
      });
      questionId++;
    }
  }

  return questions;
}

// Generate answers for all questions
function generateMockAnswers(): MockAnswer[] {
  const answers: MockAnswer[] = [];
  let answerId = 1;
  const exams = generateMockExams();

  for (const exam of exams) {
    for (let seq = 1; seq <= 10; seq++) {
      const templateCategoryIndex =
        (exam.id + seq) % QUESTION_TEMPLATES.length;
      const category = QUESTION_TEMPLATES[templateCategoryIndex];
      const questionIndex = (exam.id + seq) % category.questions.length;
      const template = category.questions[questionIndex];

      const questionId = (exam.id - 1) * 10 + seq;

      // Add 4 answers per question
      template.answers.forEach((answerTemplate, idx) => {
        answers.push({
          id: answerId,
          questionId,
          answerText: answerTemplate.text,
          isCorrect: answerTemplate.correct,
          sequence: idx + 1,
          explanation: answerTemplate.correct
            ? answerTemplate.explanation
            : undefined,
        });
        answerId++;
      });
    }
  }

  return answers;
}

// Cached data
let cachedExams: MockExam[] | null = null;
let cachedQuestions: MockQuestion[] | null = null;
let cachedAnswers: MockAnswer[] | null = null;

// Public API functions
export function getMockExams(): MockExam[] {
  if (!cachedExams) {
    cachedExams = generateMockExams();
  }
  return cachedExams;
}

export function getMockExamById(id: number): MockExam | undefined {
  return getMockExams().find((e) => e.id === id);
}

export function getMockQuestionsByExamId(examId: number): MockQuestion[] {
  // Check if this is an objective series exam
  if (isObjectiveSeriesExam(examId)) {
    return getObjectiveSeriesQuestions(examId);
  }

  // Original logic for certification exams
  if (!cachedQuestions) {
    cachedQuestions = generateMockQuestions();
  }
  return cachedQuestions.filter((q) => q.examId === examId);
}

export function getMockAnswersByQuestionIds(
  questionIds: number[]
): MockAnswer[] {
  if (questionIds.length === 0) return [];

  // Check if these are objective series questions (ID >= 1001000)
  const isObjectiveSeries = questionIds.some((id) => id >= 1001000);

  if (isObjectiveSeries) {
    return getObjectiveSeriesAnswers(questionIds);
  }

  // Original logic for certification exam answers
  if (!cachedAnswers) {
    cachedAnswers = generateMockAnswers();
  }
  return cachedAnswers.filter((a) => questionIds.includes(a.questionId));
}

export function gradeMockSubmission(
  examId: number,
  answers: Array<{ questionId: number; selectedAnswerIds: number[] }>
): {
  submissionId: number;
  examId: number;
  score: number;
  maxScore: number;
  passed: boolean;
  correctAnswers: number;
  totalQuestions: number;
} {
  const questions = getMockQuestionsByExamId(examId);
  const allAnswers = getMockAnswersByQuestionIds(questions.map((q) => q.id));

  let score = 0;
  let maxScore = 0;
  let correctCount = 0;

  questions.forEach((q) => {
    maxScore += q.points;
    const correctAnswerIds = allAnswers
      .filter((a) => a.questionId === q.id && a.isCorrect)
      .map((a) => a.id);
    const userAnswer = answers.find((a) => a.questionId === q.id);
    const selectedIds = userAnswer?.selectedAnswerIds || [];

    const isCorrect =
      selectedIds.length === correctAnswerIds.length &&
      selectedIds.every((id) => correctAnswerIds.includes(id));

    if (isCorrect) {
      score += q.points;
      correctCount++;
    }
  });

  const exam = getMockExamById(examId);
  const passingScore = exam?.passingScore || 60;
  const passed = (score / maxScore) * 100 >= passingScore;

  return {
    submissionId: Date.now(),
    examId,
    score,
    maxScore,
    passed,
    correctAnswers: correctCount,
    totalQuestions: questions.length,
  };
}

// Debug: log stats
if (typeof window !== "undefined") {
  console.log(`[MockData] Generated ${getMockExams().length} exams`);
}
