// Mock Questions Data - 5 questions per specialty (40 total)
// Realistic French medical content for ECN/Certification preparation

export interface MockAnswer {
  id: number;
  questionId: number;
  answerText: string;
  isCorrect: boolean;
  sequence: number;
  explanation?: string;
}

export interface MockQuestion {
  id: number;
  examId: number;
  questionText: string;
  questionType: "SINGLE_CHOICE" | "MULTIPLE_CHOICE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  sequence: number;
  answers: MockAnswer[];
}

// ============================================
// JOUR 1 SPECIALTIES
// ============================================

// CARDIOLOGIE (Specialty ID: 1)
export const cardiologyQuestions: MockQuestion[] = [
  {
    id: 101,
    examId: 1,
    questionText:
      "Un patient de 65 ans, hypertendu et diabétique, consulte pour une douleur thoracique rétrosternale constrictive irradiant vers le bras gauche depuis 2 heures. L'ECG montre un sus-décalage du segment ST en V1-V4. Quel est le diagnostic le plus probable ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 1011,
        questionId: 101,
        answerText: "Angor stable",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 1012,
        questionId: 101,
        answerText: "Infarctus du myocarde antérieur avec sus-décalage ST (STEMI)",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Le sus-décalage ST en V1-V4 avec douleur thoracique typique depuis 2h indique un STEMI antérieur. Une revascularisation urgente est nécessaire.",
      },
      {
        id: 1013,
        questionId: 101,
        answerText: "Péricardite aiguë",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 1014,
        questionId: 101,
        answerText: "Embolie pulmonaire",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 102,
    examId: 1,
    questionText:
      "Concernant l'insuffisance cardiaque à fraction d'éjection réduite (ICFEr), quels sont les traitements de première intention recommandés ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 1021,
        questionId: 102,
        answerText: "Inhibiteurs de l'enzyme de conversion (IEC) ou ARA2/Sacubitril",
        isCorrect: true,
        sequence: 1,
        explanation: "Les IEC/ARA2 ou le Sacubitril-Valsartan sont le pilier du traitement.",
      },
      {
        id: 1022,
        questionId: 102,
        answerText: "Bêta-bloquants (Bisoprolol, Carvédilol, Métoprolol)",
        isCorrect: true,
        sequence: 2,
        explanation: "Les bêta-bloquants réduisent la mortalité dans l'ICFEr.",
      },
      {
        id: 1023,
        questionId: 102,
        answerText: "Inhibiteurs calciques (Amlodipine)",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 1024,
        questionId: 102,
        answerText: "Antagonistes des récepteurs aux minéralocorticoïdes (Spironolactone)",
        isCorrect: true,
        sequence: 4,
        explanation: "La Spironolactone réduit la mortalité si FEVG ≤35%.",
      },
      {
        id: 1025,
        questionId: 102,
        answerText: "Inhibiteurs de SGLT2 (Dapagliflozine, Empagliflozine)",
        isCorrect: true,
        sequence: 5,
        explanation: "Les iSGLT2 sont maintenant recommandés dans l'ICFEr.",
      },
    ],
  },
  {
    id: 103,
    examId: 1,
    questionText:
      "Un souffle systolique 3/6 au foyer aortique irradiant aux carotides est découvert chez un patient de 78 ans. L'échocardiographie montre une surface aortique à 0.7 cm² et un gradient moyen de 50 mmHg. Quel est votre diagnostic ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 1031,
        questionId: 103,
        answerText: "Rétrécissement aortique serré",
        isCorrect: true,
        sequence: 1,
        explanation:
          "Surface <1cm², gradient >40mmHg = RAo serré. Indication de remplacement valvulaire si symptomatique.",
      },
      {
        id: 1032,
        questionId: 103,
        answerText: "Insuffisance aortique modérée",
        isCorrect: false,
        sequence: 2,
      },
      {
        id: 1033,
        questionId: 103,
        answerText: "Rétrécissement mitral",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 1034,
        questionId: 103,
        answerText: "Cardiomyopathie hypertrophique obstructive",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 104,
    examId: 1,
    questionText:
      "Quels sont les critères ECG de la fibrillation atriale ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 1041,
        questionId: 104,
        answerText: "Absence d'ondes P identifiables",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 1042,
        questionId: 104,
        answerText: "Trémulation de la ligne de base (ondes f)",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 1043,
        questionId: 104,
        answerText: "Intervalles RR irréguliers",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 1044,
        questionId: 104,
        answerText: "QRS larges > 120ms",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 105,
    examId: 1,
    questionText:
      "Chez un patient en fibrillation atriale avec un score CHA2DS2-VASc de 4, quelle est la prise en charge anticoagulante recommandée ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 1051,
        questionId: 105,
        answerText: "Aspirine seule",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 1052,
        questionId: 105,
        answerText: "Pas d'anticoagulation",
        isCorrect: false,
        sequence: 2,
      },
      {
        id: 1053,
        questionId: 105,
        answerText: "Anticoagulant oral direct (AOD) ou AVK",
        isCorrect: true,
        sequence: 3,
        explanation:
          "Score ≥2 = anticoagulation recommandée. Les AOD sont préférés aux AVK sauf valve mécanique ou RM modéré/serré.",
      },
      {
        id: 1054,
        questionId: 105,
        answerText: "Clopidogrel + Aspirine",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// CHIRURGIE GENERALE (Specialty ID: 2)
export const surgeryQuestions: MockQuestion[] = [
  {
    id: 201,
    examId: 2,
    questionText:
      "Un patient de 45 ans présente une douleur de la fosse iliaque droite depuis 24h, avec fièvre à 38.5°C, défense localisée et hyperleucocytose à 15000/mm³. Quel est le diagnostic le plus probable ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 2011,
        questionId: 201,
        answerText: "Appendicite aiguë",
        isCorrect: true,
        sequence: 1,
        explanation:
          "Tableau clinique typique d'appendicite : douleur FID, fièvre, défense, hyperleucocytose. Indication chirurgicale.",
      },
      {
        id: 2012,
        questionId: 201,
        answerText: "Colique néphrétique droite",
        isCorrect: false,
        sequence: 2,
      },
      {
        id: 2013,
        questionId: 201,
        answerText: "Diverticulite sigmoïdienne",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 2014,
        questionId: 201,
        answerText: "Adénite mésentérique",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 202,
    examId: 2,
    questionText:
      "Quelles sont les indications d'une cholécystectomie ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 2021,
        questionId: 202,
        answerText: "Cholécystite aiguë lithiasique",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 2022,
        questionId: 202,
        answerText: "Colique hépatique récidivante",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 2023,
        questionId: 202,
        answerText: "Lithiase vésiculaire asymptomatique découverte fortuitement",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 2024,
        questionId: 202,
        answerText: "Vésicule porcelaine (calcification pariétale)",
        isCorrect: true,
        sequence: 4,
        explanation: "Risque de cancer vésiculaire associé.",
      },
      {
        id: 2025,
        questionId: 202,
        answerText: "Polype vésiculaire > 10mm",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 203,
    examId: 2,
    questionText:
      "Un patient présente une hernie inguinale droite non compliquée. Quelle est la prise en charge recommandée ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 2031,
        questionId: 203,
        answerText: "Surveillance simple",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 2032,
        questionId: 203,
        answerText: "Port d'une ceinture de contention",
        isCorrect: false,
        sequence: 2,
      },
      {
        id: 2033,
        questionId: 203,
        answerText: "Cure chirurgicale programmée avec mise en place de prothèse",
        isCorrect: true,
        sequence: 3,
        explanation:
          "Le traitement curatif est chirurgical. La technique avec prothèse (Lichtenstein) est le gold standard.",
      },
      {
        id: 2034,
        questionId: 203,
        answerText: "Chirurgie en urgence",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 204,
    examId: 2,
    questionText:
      "Quels sont les signes cliniques évocateurs d'une occlusion intestinale aiguë ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 2041,
        questionId: 204,
        answerText: "Arrêt des matières et des gaz",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 2042,
        questionId: 204,
        answerText: "Vomissements",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 2043,
        questionId: 204,
        answerText: "Météorisme abdominal",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 2044,
        questionId: 204,
        answerText: "Douleurs abdominales",
        isCorrect: true,
        sequence: 4,
      },
      {
        id: 2045,
        questionId: 204,
        answerText: "Diarrhée profuse",
        isCorrect: false,
        sequence: 5,
      },
    ],
  },
  {
    id: 205,
    examId: 2,
    questionText:
      "Un patient de 60 ans présente une hémorragie digestive haute avec hématémèse. Après stabilisation hémodynamique, quel examen réalisez-vous en première intention ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 2051,
        questionId: 205,
        answerText: "Scanner abdominal injecté",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 2052,
        questionId: 205,
        answerText: "Endoscopie œso-gastro-duodénale (EOGD)",
        isCorrect: true,
        sequence: 2,
        explanation:
          "L'EOGD est l'examen de référence : diagnostique et thérapeutique (hémostase endoscopique).",
      },
      {
        id: 2053,
        questionId: 205,
        answerText: "Artériographie cœliaque",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 2054,
        questionId: 205,
        answerText: "Scintigraphie aux GR marqués",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// GASTRO-ENTEROLOGIE (Specialty ID: 3)
export const gastroQuestions: MockQuestion[] = [
  {
    id: 301,
    examId: 3,
    questionText:
      "Un patient de 50 ans présente une dysphagie progressive aux solides puis aux liquides depuis 3 mois avec amaigrissement de 8 kg. Quel est le diagnostic à évoquer en priorité ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 3011,
        questionId: 301,
        answerText: "Reflux gastro-œsophagien",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 3012,
        questionId: 301,
        answerText: "Cancer de l'œsophage",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Dysphagie progressive + AEG = cancer de l'œsophage jusqu'à preuve du contraire. EOGD + biopsies indispensables.",
      },
      {
        id: 3013,
        questionId: 301,
        answerText: "Achalasie",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 3014,
        questionId: 301,
        answerText: "Anneau de Schatzki",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 302,
    examId: 3,
    questionText:
      "Quels sont les facteurs de risque de cancer colorectal ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 3021,
        questionId: 302,
        answerText: "Antécédent personnel de polype adénomateux",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 3022,
        questionId: 302,
        answerText: "MICI (RCH, Crohn)",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 3023,
        questionId: 302,
        answerText: "Syndrome de Lynch (HNPCC)",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 3024,
        questionId: 302,
        answerText: "Alimentation riche en fibres",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 3025,
        questionId: 302,
        answerText: "Antécédent familial de CCR au 1er degré",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 303,
    examId: 3,
    questionText:
      "Quel est le traitement de première intention de l'infection à Helicobacter pylori ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 3031,
        questionId: 303,
        answerText: "IPP + Amoxicilline pendant 14 jours",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 3032,
        questionId: 303,
        answerText: "Quadrithérapie bismuthée ou concomitante pendant 14 jours",
        isCorrect: true,
        sequence: 2,
        explanation:
          "En raison des résistances, la quadrithérapie est maintenant le traitement de 1ère ligne.",
      },
      {
        id: 3033,
        questionId: 303,
        answerText: "IPP seul pendant 4 semaines",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 3034,
        questionId: 303,
        answerText: "Trithérapie classique 7 jours",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 304,
    examId: 3,
    questionText:
      "Quels sont les critères diagnostiques de la maladie cœliaque ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "HARD",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 3041,
        questionId: 304,
        answerText: "Anticorps anti-transglutaminase IgA positifs",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 3042,
        questionId: 304,
        answerText: "Atrophie villositaire à la biopsie duodénale",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 3043,
        questionId: 304,
        answerText: "Amélioration sous régime sans gluten",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 3044,
        questionId: 304,
        answerText: "Hypergammaglobulinémie",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 305,
    examId: 3,
    questionText:
      "Chez un patient cirrhotique, quel signe clinique traduit l'existence d'une hypertension portale ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 3051,
        questionId: 305,
        answerText: "Ictère",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 3052,
        questionId: 305,
        answerText: "Splénomégalie",
        isCorrect: true,
        sequence: 2,
        explanation: "La splénomégalie est un signe cardinal d'hypertension portale.",
      },
      {
        id: 3053,
        questionId: 305,
        answerText: "Hépatomégalie",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 3054,
        questionId: 305,
        answerText: "Angiome stellaire",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// NEUROLOGIE (Specialty ID: 4)
export const neurologyQuestions: MockQuestion[] = [
  {
    id: 401,
    examId: 4,
    questionText:
      "Un patient de 70 ans présente brutalement une hémiparésie droite avec aphasie. La symptomatologie évolue depuis 1h30. Quelle est votre conduite à tenir immédiate ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 4011,
        questionId: 401,
        answerText: "IRM cérébrale puis décision thérapeutique",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 4012,
        questionId: 401,
        answerText: "Scanner cérébral en urgence puis thrombolyse si pas de contre-indication",
        isCorrect: true,
        sequence: 2,
        explanation:
          "AVC ischémique probable. Scanner pour éliminer hémorragie, puis thrombolyse IV si < 4h30 sans CI.",
      },
      {
        id: 4013,
        questionId: 401,
        answerText: "Aspirine 300mg puis hospitalisation",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 4014,
        questionId: 401,
        answerText: "Ponction lombaire en urgence",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 402,
    examId: 4,
    questionText:
      "Quels sont les signes évocateurs d'une sclérose en plaques ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 4021,
        questionId: 402,
        answerText: "Névrite optique rétrobulbaire",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 4022,
        questionId: 402,
        answerText: "Dissémination spatiale et temporelle des symptômes",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 4023,
        questionId: 402,
        answerText: "Signe de Lhermitte",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 4024,
        questionId: 402,
        answerText: "Atteinte symétrique ascendante des membres",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 4025,
        questionId: 402,
        answerText: "Bandes oligoclonales dans le LCR",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 403,
    examId: 4,
    questionText:
      "Un patient de 55 ans présente des céphalées brutales en coup de tonnerre. Quelle est l'étiologie à éliminer en priorité ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 4031,
        questionId: 403,
        answerText: "Migraine avec aura",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 4032,
        questionId: 403,
        answerText: "Hémorragie sous-arachnoïdienne",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Céphalée en coup de tonnerre = HSA jusqu'à preuve du contraire. Scanner sans injection puis PL si scanner normal.",
      },
      {
        id: 4033,
        questionId: 403,
        answerText: "Céphalée de tension",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 4034,
        questionId: 403,
        answerText: "Algie vasculaire de la face",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 404,
    examId: 4,
    questionText:
      "Quels sont les critères cliniques d'une crise d'épilepsie généralisée tonico-clonique ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 4041,
        questionId: 404,
        answerText: "Phase tonique suivie d'une phase clonique",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 4042,
        questionId: 404,
        answerText: "Perte de connaissance initiale",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 4043,
        questionId: 404,
        answerText: "Confusion post-critique",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 4044,
        questionId: 404,
        answerText: "Conservation de la conscience pendant la crise",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 405,
    examId: 4,
    questionText:
      "Quel est le traitement de fond de première intention de la maladie de Parkinson avec retentissement fonctionnel modéré chez un patient de 65 ans ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 4051,
        questionId: 405,
        answerText: "Anticholinergiques",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 4052,
        questionId: 405,
        answerText: "L-Dopa + inhibiteur de la dopa-décarboxylase",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Après 65-70 ans, la L-Dopa est le traitement de première intention. Avant cet âge, les agonistes dopaminergiques sont privilégiés.",
      },
      {
        id: 4053,
        questionId: 405,
        answerText: "Amantadine seule",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 4054,
        questionId: 405,
        answerText: "Inhibiteurs de la MAO-B seuls",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// ============================================
// JOUR 2 SPECIALTIES
// ============================================

// PNEUMOLOGIE (Specialty ID: 5)
export const pneumologyQuestions: MockQuestion[] = [
  {
    id: 501,
    examId: 5,
    questionText:
      "Un patient de 60 ans, tabagique actif 40 PA, présente une toux chronique avec hémoptysie et amaigrissement. La radiographie thoracique montre une opacité hilaire droite. Quel est le diagnostic à évoquer en priorité ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 5011,
        questionId: 501,
        answerText: "Pneumonie bactérienne",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 5012,
        questionId: 501,
        answerText: "Cancer bronchique",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Tabagisme + hémoptysie + AEG + opacité hilaire = cancer bronchique jusqu'à preuve du contraire. Scanner + fibroscopie avec biopsies.",
      },
      {
        id: 5013,
        questionId: 501,
        answerText: "Tuberculose pulmonaire",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 5014,
        questionId: 501,
        answerText: "Sarcoïdose",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 502,
    examId: 5,
    questionText:
      "Quels sont les critères de gravité d'une exacerbation de BPCO ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 5021,
        questionId: 502,
        answerText: "Fréquence respiratoire > 25/min",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 5022,
        questionId: 502,
        answerText: "SpO2 < 90% sous air ambiant",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 5023,
        questionId: 502,
        answerText: "Troubles de la conscience",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 5024,
        questionId: 502,
        answerText: "Expectoration muqueuse abondante",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 5025,
        questionId: 502,
        answerText: "Signes d'insuffisance cardiaque droite aiguë",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 503,
    examId: 5,
    questionText:
      "Quel est l'examen de référence pour confirmer le diagnostic d'embolie pulmonaire ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 5031,
        questionId: 503,
        answerText: "D-dimères",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 5032,
        questionId: 503,
        answerText: "Angioscanner thoracique",
        isCorrect: true,
        sequence: 2,
        explanation:
          "L'angioscanner thoracique est l'examen de référence (Se > 95%). Les D-dimères servent à exclure le diagnostic si probabilité faible/intermédiaire.",
      },
      {
        id: 5033,
        questionId: 503,
        answerText: "Scintigraphie pulmonaire",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 5034,
        questionId: 503,
        answerText: "Radiographie thoracique",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 504,
    examId: 5,
    questionText:
      "Quelles sont les indications de l'oxygénothérapie longue durée (OLD) dans la BPCO ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "HARD",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 5041,
        questionId: 504,
        answerText: "PaO2 ≤ 55 mmHg à l'état stable",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 5042,
        questionId: 504,
        answerText: "PaO2 entre 55-60 mmHg avec polyglobulie ou HTAP ou signes d'ICD",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 5043,
        questionId: 504,
        answerText: "VEMS < 30% de la théorique",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 5044,
        questionId: 504,
        answerText: "Désaturation nocturne isolée",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 505,
    examId: 5,
    questionText:
      "Quel est le traitement de première intention d'un pneumothorax spontané primaire complet bien toléré ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 5051,
        questionId: 505,
        answerText: "Surveillance simple",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 5052,
        questionId: 505,
        answerText: "Exsufflation à l'aiguille",
        isCorrect: true,
        sequence: 2,
        explanation:
          "L'exsufflation est le traitement de 1ère intention du PSP complet bien toléré. Drainage si échec ou mal toléré.",
      },
      {
        id: 5053,
        questionId: 505,
        answerText: "Drainage thoracique d'emblée",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 5054,
        questionId: 505,
        answerText: "Chirurgie vidéo-assistée",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// PEDIATRIE (Specialty ID: 6)
export const pediatricsQuestions: MockQuestion[] = [
  {
    id: 601,
    examId: 6,
    questionText:
      "Un nourrisson de 6 mois présente une fièvre à 39°C, une rhinorrhée et une toux depuis 2 jours. L'examen retrouve des sibilants bilatéraux et des signes de lutte respiratoire. Quel est le diagnostic le plus probable ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 6011,
        questionId: 601,
        answerText: "Pneumonie bactérienne",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 6012,
        questionId: 601,
        answerText: "Bronchiolite aiguë",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Tableau typique de bronchiolite : nourrisson < 1 an, contexte viral, sibilants, signes de lutte. Le VRS est le principal agent.",
      },
      {
        id: 6013,
        questionId: 601,
        answerText: "Asthme du nourrisson",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 6014,
        questionId: 601,
        answerText: "Coqueluche",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 602,
    examId: 6,
    questionText:
      "Quels sont les critères d'hospitalisation d'une bronchiolite du nourrisson ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 6021,
        questionId: 602,
        answerText: "Âge < 6 semaines",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 6022,
        questionId: 602,
        answerText: "SpO2 < 92% sous air ambiant",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 6023,
        questionId: 602,
        answerText: "Difficultés alimentaires (prise < 50%)",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 6024,
        questionId: 602,
        answerText: "Fièvre isolée",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 6025,
        questionId: 602,
        answerText: "Prématurité < 34 SA",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 603,
    examId: 6,
    questionText:
      "Un enfant de 4 ans présente une éruption vésiculeuse prurigineuse débutant au tronc puis s'étendant à tout le corps, avec des lésions d'âges différents. Quel est le diagnostic ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 6031,
        questionId: 603,
        answerText: "Rougeole",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 6032,
        questionId: 603,
        answerText: "Varicelle",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Lésions d'âges différents (macules, vésicules, croûtes) = varicelle. Éviction scolaire jusqu'à croûtage complet.",
      },
      {
        id: 6033,
        questionId: 603,
        answerText: "Scarlatine",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 6034,
        questionId: 603,
        answerText: "Rubéole",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 604,
    examId: 6,
    questionText:
      "Quels vaccins sont obligatoires à 2 mois de vie en France ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 6041,
        questionId: 604,
        answerText: "Diphtérie-Tétanos-Poliomyélite",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 6042,
        questionId: 604,
        answerText: "Coqueluche",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 6043,
        questionId: 604,
        answerText: "Haemophilus influenzae b",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 6044,
        questionId: 604,
        answerText: "ROR",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 6045,
        questionId: 604,
        answerText: "Pneumocoque",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 605,
    examId: 6,
    questionText:
      "Quel est le principal signe d'alerte de déshydratation sévère chez le nourrisson ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 6051,
        questionId: 605,
        answerText: "Diarrhée liquide",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 6052,
        questionId: 605,
        answerText: "Perte de poids > 10% du poids corporel",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Perte de poids > 10% = déshydratation sévère. Réhydratation IV urgente nécessaire.",
      },
      {
        id: 6053,
        questionId: 605,
        answerText: "Fièvre à 38.5°C",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 6054,
        questionId: 605,
        answerText: "Vomissements",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// NEPHROLOGIE (Specialty ID: 7)
export const nephrologyQuestions: MockQuestion[] = [
  {
    id: 701,
    examId: 7,
    questionText:
      "Un patient de 50 ans présente une créatininémie à 450 µmol/L découverte fortuitement. Quel est le premier examen à réaliser pour évaluer la chronicité de l'insuffisance rénale ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 7011,
        questionId: 701,
        answerText: "PBR",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 7012,
        questionId: 701,
        answerText: "Échographie rénale",
        isCorrect: true,
        sequence: 2,
        explanation:
          "L'échographie permet de mesurer la taille des reins. Des reins < 9 cm = atrophie = chronicité. Aussi recherche d'obstacle.",
      },
      {
        id: 7013,
        questionId: 701,
        answerText: "Protéinurie des 24h",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 7014,
        questionId: 701,
        answerText: "ECBU",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 702,
    examId: 7,
    questionText:
      "Quelles sont les indications d'épuration extra-rénale en urgence ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "HARD",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 7021,
        questionId: 702,
        answerText: "Hyperkaliémie menaçante (> 6.5 mmol/L avec signes ECG)",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 7022,
        questionId: 702,
        answerText: "OAP réfractaire aux diurétiques",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 7023,
        questionId: 702,
        answerText: "Acidose métabolique sévère (pH < 7.15)",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 7024,
        questionId: 702,
        answerText: "Créatininémie > 500 µmol/L",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 7025,
        questionId: 702,
        answerText: "Encéphalopathie urémique",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 703,
    examId: 7,
    questionText:
      "Un patient présente un syndrome néphrotique avec protéinurie à 8 g/24h. Quelle est la complication à prévenir en priorité ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 7031,
        questionId: 703,
        answerText: "Infection",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 7032,
        questionId: 703,
        answerText: "Thrombose veineuse",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Le syndrome néphrotique est thrombogène (perte d'antithrombine III). Anticoagulation préventive si albumine < 20 g/L.",
      },
      {
        id: 7033,
        questionId: 703,
        answerText: "Dénutrition",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 7034,
        questionId: 703,
        answerText: "Hypocalcémie",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 704,
    examId: 7,
    questionText:
      "Quels sont les signes évocateurs d'une glomérulonéphrite rapidement progressive ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "HARD",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 7041,
        questionId: 704,
        answerText: "Dégradation rapide de la fonction rénale en quelques jours/semaines",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 7042,
        questionId: 704,
        answerText: "Hématurie avec cylindres hématiques",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 7043,
        questionId: 704,
        answerText: "Protéinurie",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 7044,
        questionId: 704,
        answerText: "Reins de taille normale ou augmentée",
        isCorrect: true,
        sequence: 4,
      },
      {
        id: 7045,
        questionId: 704,
        answerText: "Leucocyturie stérile isolée",
        isCorrect: false,
        sequence: 5,
      },
    ],
  },
  {
    id: 705,
    examId: 7,
    questionText:
      "Quel est le traitement de première intention de la colique néphrétique simple ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 7051,
        questionId: 705,
        answerText: "Morphine IV",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 7052,
        questionId: 705,
        answerText: "AINS (Kétoprofène IV)",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Les AINS IV sont le traitement de 1ère intention (effet antalgique + anti-inflammatoire sur l'uretère).",
      },
      {
        id: 7053,
        questionId: 705,
        answerText: "Paracétamol IV seul",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 7054,
        questionId: 705,
        answerText: "Alpha-bloquants",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// ENDOCRINOLOGIE (Specialty ID: 8)
export const endocrinologyQuestions: MockQuestion[] = [
  {
    id: 801,
    examId: 8,
    questionText:
      "Un patient diabétique de type 2 sous metformine présente une HbA1c à 8.5%. Quelle est la prochaine étape thérapeutique recommandée ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 1,
    answers: [
      {
        id: 8011,
        questionId: 801,
        answerText: "Augmenter la dose de metformine",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 8012,
        questionId: 801,
        answerText: "Ajouter un iSGLT2 ou un agoniste GLP-1",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Bithérapie recommandée si HbA1c > cible. Les iSGLT2 et aGLP-1 ont des bénéfices cardio-rénaux prouvés.",
      },
      {
        id: 8013,
        questionId: 801,
        answerText: "Passer directement à l'insuline",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 8014,
        questionId: 801,
        answerText: "Ajouter un sulfamide hypoglycémiant",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 802,
    examId: 8,
    questionText:
      "Quels sont les signes cliniques d'une hyperthyroïdie ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 2,
    answers: [
      {
        id: 8021,
        questionId: 802,
        answerText: "Tachycardie",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 8022,
        questionId: 802,
        answerText: "Amaigrissement malgré un appétit conservé",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 8023,
        questionId: 802,
        answerText: "Thermophobie et hypersudation",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 8024,
        questionId: 802,
        answerText: "Constipation",
        isCorrect: false,
        sequence: 4,
      },
      {
        id: 8025,
        questionId: 802,
        answerText: "Tremblement fin des extrémités",
        isCorrect: true,
        sequence: 5,
      },
    ],
  },
  {
    id: 803,
    examId: 8,
    questionText:
      "Quel est le diagnostic biologique d'une insuffisance surrénalienne primaire ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 3,
    answers: [
      {
        id: 8031,
        questionId: 803,
        answerText: "Cortisol bas + ACTH bas",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 8032,
        questionId: 803,
        answerText: "Cortisol bas + ACTH élevé",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Dans l'insuffisance surrénalienne primaire, le cortisol est bas et l'ACTH est élevé (levée du rétrocontrôle).",
      },
      {
        id: 8033,
        questionId: 803,
        answerText: "Cortisol normal + ACTH élevé",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 8034,
        questionId: 803,
        answerText: "Cortisol élevé + ACTH bas",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
  {
    id: 804,
    examId: 8,
    questionText:
      "Quelles sont les complications chroniques du diabète ? (Plusieurs réponses possibles)",
    questionType: "MULTIPLE_CHOICE",
    difficulty: "EASY",
    points: 1,
    sequence: 4,
    answers: [
      {
        id: 8041,
        questionId: 804,
        answerText: "Rétinopathie diabétique",
        isCorrect: true,
        sequence: 1,
      },
      {
        id: 8042,
        questionId: 804,
        answerText: "Néphropathie diabétique",
        isCorrect: true,
        sequence: 2,
      },
      {
        id: 8043,
        questionId: 804,
        answerText: "Neuropathie périphérique",
        isCorrect: true,
        sequence: 3,
      },
      {
        id: 8044,
        questionId: 804,
        answerText: "Macroangiopathie (coronaropathie, AOMI)",
        isCorrect: true,
        sequence: 4,
      },
      {
        id: 8045,
        questionId: 804,
        answerText: "Hypoglycémie sévère",
        isCorrect: false,
        sequence: 5,
      },
    ],
  },
  {
    id: 805,
    examId: 8,
    questionText:
      "Quelle est la cible de TSH pour le traitement substitutif de l'hypothyroïdie chez l'adulte jeune ?",
    questionType: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    points: 1,
    sequence: 5,
    answers: [
      {
        id: 8051,
        questionId: 805,
        answerText: "TSH < 0.1 mUI/L",
        isCorrect: false,
        sequence: 1,
      },
      {
        id: 8052,
        questionId: 805,
        answerText: "TSH entre 0.5-2.5 mUI/L",
        isCorrect: true,
        sequence: 2,
        explanation:
          "Cible de TSH dans la moitié inférieure de la normale (0.5-2.5) chez l'adulte jeune. Cible plus haute chez le sujet âgé.",
      },
      {
        id: 8053,
        questionId: 805,
        answerText: "TSH entre 4-10 mUI/L",
        isCorrect: false,
        sequence: 3,
      },
      {
        id: 8054,
        questionId: 805,
        answerText: "TSH > 10 mUI/L",
        isCorrect: false,
        sequence: 4,
      },
    ],
  },
];

// Export all questions as grouped object for lookup
export const questionsBySpecialty: Record<string, MockQuestion[]> = {
  cardiologie: cardiologyQuestions,
  "chirurgie-generale": surgeryQuestions,
  "gastro-enterologie": gastroQuestions,
  neurologie: neurologyQuestions,
  pneumologie: pneumologyQuestions,
  pediatrie: pediatricsQuestions,
  nephrologie: nephrologyQuestions,
  endocrinologie: endocrinologyQuestions,
};

// Export all questions as flat array (40 questions total)
export const allMockQuestions: MockQuestion[] = [
  ...cardiologyQuestions,
  ...surgeryQuestions,
  ...gastroQuestions,
  ...neurologyQuestions,
  ...pneumologyQuestions,
  ...pediatricsQuestions,
  ...nephrologyQuestions,
  ...endocrinologyQuestions,
];

// Get questions by specialty slug
export function getQuestionsBySpecialty(slug: string): MockQuestion[] {
  return questionsBySpecialty[slug] || [];
}

// Get all questions flat
export function getAllQuestions(): MockQuestion[] {
  return allMockQuestions;
}
