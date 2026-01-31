/**
 * Mock Questions for Objective Series Exams
 *
 * These 5 high-quality medical questions are used for ALL objective series exams.
 * Answer IDs are dynamically generated per exam to ensure uniqueness.
 */

export interface ObjectiveSeriesQuestion {
  id: number;
  questionText: string;
  questionType: "MULTIPLE_CHOICE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  sequence: number;
  lessonId: number;
  answers: ObjectiveSeriesAnswer[];
}

export interface ObjectiveSeriesAnswer {
  answerText: string;
  isCorrect: boolean;
  sequence: number;
  explanation?: string;
}

/**
 * 5 Dummy Questions - Medical Content in French
 * Based on actual certification exam patterns
 */
export const objectiveSeriesBaseQuestions: ObjectiveSeriesQuestion[] = [
  {
    id: 1,
    questionText:
      "Un patient de 65 ans, tabagique actif, consulte pour une dyspnée d'effort progressive depuis 6 mois. La spirométrie montre un VEMS à 55% de la théorique et un rapport VEMS/CVF à 0.65. Parmi les propositions suivantes concernant la BPCO, lesquelles sont correctes ?",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 1,
    lessonId: 1,
    answers: [
      {
        answerText:
          "Le sevrage tabagique est le seul traitement permettant de ralentir le déclin du VEMS",
        isCorrect: true,
        sequence: 1,
        explanation:
          "Le sevrage tabagique est l'intervention la plus efficace pour ralentir la progression de la BPCO et améliorer le pronostic.",
      },
      {
        answerText:
          "Les bronchodilatateurs de longue durée d'action sont indiqués à ce stade",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Avec un VEMS à 55%, le patient est en stade GOLD 2 (BPCO modérée), nécessitant des bronchodilatateurs de longue durée d'action.",
      },
      {
        answerText: "L'oxygénothérapie de longue durée est indiquée d'emblée",
        isCorrect: false,
        sequence: 3,
      },
      {
        answerText:
          "La réhabilitation respiratoire est recommandée en cas de dyspnée persistante",
        isCorrect: true,
        sequence: 4,
        explanation:
          "La réhabilitation respiratoire améliore la qualité de vie et la tolérance à l'effort chez les patients symptomatiques.",
      },
      {
        answerText:
          "Une corticothérapie orale au long cours est systématiquement prescrite",
        isCorrect: false,
        sequence: 5,
      },
    ],
  },
  {
    id: 2,
    questionText:
      "Une patiente de 28 ans enceinte de 32 SA présente une HTA à 165/105 mmHg avec protéinurie à 4 g/24h. Elle rapporte des céphalées et une barre épigastrique. Concernant la pré-éclampsie sévère, quelles affirmations sont exactes ?",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "HARD",
    points: 2,
    sequence: 2,
    lessonId: 2,
    answers: [
      {
        answerText: "L'hospitalisation en urgence est obligatoire",
        isCorrect: true,
        sequence: 1,
        explanation:
          "La pré-éclampsie sévère nécessite une hospitalisation immédiate pour surveillance maternelle et fœtale rapprochée.",
      },
      {
        answerText:
          "Le sulfate de magnésium est le traitement prophylactique de l'éclampsie",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Le MgSO4 IV est le traitement de référence pour prévenir les crises convulsives éclamptiques.",
      },
      {
        answerText: "L'extraction fœtale est la seule cure définitive",
        isCorrect: true,
        sequence: 3,
        explanation:
          "La délivrance est le seul traitement curatif de la pré-éclampsie, à adapter selon la maturité fœtale.",
      },
      {
        answerText:
          "Les IEC sont le traitement antihypertenseur de première intention",
        isCorrect: false,
        sequence: 4,
      },
      {
        answerText:
          "Le bilan maternel doit inclure NFS, plaquettes, transaminases et LDH",
        isCorrect: true,
        sequence: 5,
        explanation:
          "Ce bilan permet de dépister un syndrome HELLP et d'évaluer la sévérité de l'atteinte multi-organique.",
      },
    ],
  },
  {
    id: 3,
    questionText:
      "Un homme de 55 ans, diabétique de type 2, présente une plaie du pied droit négligée depuis 1 semaine. L'examen retrouve une plaie de 3 cm avec écoulement purulent, érythème périphérique et fièvre à 38.5°C. Le contact osseux est positif au stylet. Quelles propositions sont correctes ?",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 3,
    lessonId: 3,
    answers: [
      {
        answerText: "Il s'agit probablement d'une ostéite du pied diabétique",
        isCorrect: true,
        sequence: 1,
        explanation:
          "Le contact osseux au stylet (probe-to-bone test) a une forte valeur prédictive positive pour l'ostéite.",
      },
      {
        answerText:
          "Une radiographie du pied est l'examen de première intention",
        isCorrect: true,
        sequence: 2,
        explanation:
          "La radiographie simple, bien que peu sensible précocement, reste l'examen initial recommandé.",
      },
      {
        answerText:
          "L'IRM est l'examen le plus sensible pour confirmer l'ostéite",
        isCorrect: true,
        sequence: 3,
        explanation:
          "L'IRM a une sensibilité >90% et est l'examen de référence pour le diagnostic d'ostéite.",
      },
      {
        answerText: "Une antibiothérapie orale de 7 jours est suffisante",
        isCorrect: false,
        sequence: 4,
      },
      {
        answerText: "L'équilibre glycémique influence la cicatrisation",
        isCorrect: true,
        sequence: 5,
        explanation:
          "Un bon équilibre glycémique (HbA1c <7%) améliore significativement la cicatrisation.",
      },
    ],
  },
  {
    id: 4,
    questionText:
      "Un nourrisson de 8 mois est amené aux urgences pour fièvre à 40°C depuis 24h et convulsions généralisées de 5 minutes. L'examen clinique retrouve une raideur de nuque. La ponction lombaire montre : liquide trouble, 2500 leucocytes/mm³ (95% PNN), protéinorachie 2 g/L, glycorachie 0.8 mmol/L. Concernant cette méningite bactérienne, quelles affirmations sont vraies ?",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "HARD",
    points: 2,
    sequence: 4,
    lessonId: 4,
    answers: [
      {
        answerText:
          "L'antibiothérapie probabiliste doit être débutée en urgence avant tout examen",
        isCorrect: true,
        sequence: 1,
        explanation:
          "L'antibiothérapie doit être administrée dans l'heure suivant le diagnostic clinique, sans attendre les résultats.",
      },
      {
        answerText:
          "La ceftriaxone IV est l'antibiotique de première intention à cet âge",
        isCorrect: true,
        sequence: 2,
        explanation:
          "La C3G (ceftriaxone ou céfotaxime) est le traitement de référence des méningites bactériennes du nourrisson.",
      },
      {
        answerText:
          "La dexaméthasone doit être administrée avant ou avec la première dose d'antibiotique",
        isCorrect: true,
        sequence: 3,
        explanation:
          "La corticothérapie adjuvante réduit les séquelles neurologiques, surtout si administrée précocement.",
      },
      {
        answerText: "Le pneumocoque est l'agent pathogène le plus probable",
        isCorrect: true,
        sequence: 4,
        explanation:
          "Streptococcus pneumoniae est la première cause de méningite bactérienne chez le nourrisson >3 mois.",
      },
      {
        answerText:
          "L'hospitalisation en soins intensifs n'est pas nécessaire",
        isCorrect: false,
        sequence: 5,
      },
    ],
  },
  {
    id: 5,
    questionText:
      "Une femme de 42 ans consulte pour polyurie-polydipsie et asthénie depuis 2 mois. La glycémie à jeun est à 2.8 g/L (15.5 mmol/L) et l'HbA1c à 9.2%. L'IMC est à 32 kg/m². Il n'existe pas d'antécédent familial de diabète. Concernant le diabète de type 2, quelles propositions sont exactes ?",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 5,
    lessonId: 5,
    answers: [
      {
        answerText: "Le diagnostic de diabète est confirmé",
        isCorrect: true,
        sequence: 1,
        explanation:
          "Une glycémie à jeun ≥1.26 g/L (7 mmol/L) à deux reprises ou ≥2 g/L avec symptômes confirme le diagnostic.",
      },
      {
        answerText:
          "La metformine est le traitement de première ligne en l'absence de contre-indication",
        isCorrect: true,
        sequence: 2,
        explanation:
          "La metformine reste le traitement oral de première intention du diabète de type 2, notamment en cas de surpoids.",
      },
      {
        answerText: "Les mesures hygiéno-diététiques sont fondamentales",
        isCorrect: true,
        sequence: 3,
        explanation:
          "La perte de poids (5-10%) et l'activité physique améliorent significativement l'équilibre glycémique.",
      },
      {
        answerText: "L'insulinothérapie est obligatoire d'emblée",
        isCorrect: false,
        sequence: 4,
      },
      {
        answerText:
          "Un dépistage des complications microvasculaires doit être réalisé",
        isCorrect: true,
        sequence: 5,
        explanation:
          "Fond d'œil, créatininémie et recherche de protéinurie doivent être effectués dès le diagnostic.",
      },
    ],
  },
];

/**
 * Generate questions for a specific exam ID
 * Creates unique question IDs by adding examId-based offset
 */
export function getObjectiveSeriesQuestions(examId: number): {
  id: number;
  examId: number;
  questionText: string;
  questionType: "MULTIPLE_CHOICE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  sequence: number;
  lessonId: number;
}[] {
  return objectiveSeriesBaseQuestions.map((q) => ({
    id: examId * 10 + q.id, // Unique question ID per exam
    examId,
    questionText: q.questionText,
    questionType: q.questionType,
    difficulty: q.difficulty,
    points: q.points,
    sequence: q.sequence,
    lessonId: q.lessonId,
  }));
}

/**
 * Generate answers for specific question IDs
 * Creates globally unique answer IDs
 */
export function getObjectiveSeriesAnswers(questionIds: number[]): {
  id: number;
  questionId: number;
  answerText: string;
  isCorrect: boolean;
  sequence: number;
  explanation?: string;
}[] {
  const answers: {
    id: number;
    questionId: number;
    answerText: string;
    isCorrect: boolean;
    sequence: number;
    explanation?: string;
  }[] = [];

  questionIds.forEach((questionId) => {
    // Extract exam ID and base question ID
    const examId = Math.floor(questionId / 10);
    const baseQuestionId = questionId % 10;

    const baseQuestion = objectiveSeriesBaseQuestions.find(
      (q) => q.id === baseQuestionId
    );

    if (baseQuestion) {
      baseQuestion.answers.forEach((answer, index) => {
        answers.push({
          id: questionId * 100 + index + 1, // Globally unique answer ID
          questionId,
          answerText: answer.answerText,
          isCorrect: answer.isCorrect,
          sequence: answer.sequence,
          explanation: answer.explanation,
        });
      });
    }
  });

  return answers;
}

/**
 * Check if an exam ID belongs to objective series
 */
export function isObjectiveSeriesExam(examId: number): boolean {
  return examId >= 100100 && examId <= 999999;
}
