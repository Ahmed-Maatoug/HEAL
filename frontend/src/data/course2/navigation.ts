import type { NavItem } from "@/types/course2";

export const courseMetadata = {
  courseId: "avc-2025",
  title: "Les Accidents Vasculaires Cerebraux",
  subtitle: "Etiopathogenie, Physiopathologie, Diagnostic, Traitement",
  subject: "Sujet 1 / Sujet 12",
  validationNumber: "2005202501",
  source: "Cours Commun EE-TCEM Mai2025",
};

export const courseNavigation: NavItem[] = [
  { id: "objectifs", title: "Objectifs", level: 0 },
  { id: "introduction", title: "Introduction", level: 0 },
  {
    id: "avc-ischemique",
    title: "I. AVC Ischemiques",
    level: 0,
    children: [
      {
        id: "obj1-vascularisation-arterielle",
        title: "Objectif 1: Vascularisation arterielle de l'encephale",
        level: 1,
        children: [
          { id: "systeme-carotidien", title: "1. Systeme carotidien (anterieur)", level: 2 },
          { id: "systeme-vertebro-basilaire", title: "2. Systeme vertebro-basilaire (posterieur)", level: 2 },
          { id: "voies-suppleances", title: "3. Voies de suppleances", level: 2 },
          { id: "territoires-vasculaires", title: "4. Principaux territoires vasculaires", level: 2 },
          { id: "vascularisation-tronc-cervelet", title: "5. Vascularisation du tronc cerebral et cervelet", level: 2 },
        ],
      },
      {
        id: "obj2-somatotopie",
        title: "Objectif 2: Somatotopie corticale",
        level: 1,
        children: [
          {
            id: "aires-corticales-motrices",
            title: "I. Aires corticales motrices",
            level: 2,
            children: [
              { id: "aire-somato-motrice", title: "1. Aire somato-motrice de la motricite volontaire", level: 2 },
              { id: "autres-aires-motrices", title: "2. Autres Aires motrices", level: 2 },
            ],
          },
          { id: "aires-corticales-somesthesiques", title: "II. Aires corticales somesthesiques", level: 2 },
          { id: "aires-corticales-langage", title: "III. Aires corticales du langage", level: 2 },
        ],
      },
      {
        id: "obj3-regulation-dsc",
        title: "Objectif 3: Regulation du debit sanguin cerebral",
        level: 1,
      },
      {
        id: "obj4-physiopathologie-ischemique",
        title: "Objectif 4: Physiopathologie de l'AVC ischemique",
        level: 1,
      },
      {
        id: "obj5-facteurs-risque-ischemique",
        title: "Objectif 5: Facteurs de risque (AVC ischemique)",
        level: 1,
        children: [
          { id: "fdr-non-modifiables-isch", title: "a. Facteurs non modifiables", level: 2 },
          { id: "fdr-modifiables-isch", title: "b. Facteurs modifiables", level: 2 },
        ],
      },
      {
        id: "obj6-diagnostic-topographique-ischemique",
        title: "Objectif 6: Diagnostic topographique (AVC ischemique)",
        level: 1,
        children: [
          { id: "avc-constitues", title: "1. AVC ischemiques constitues", level: 2 },
          { id: "ait", title: "2. Accident ischemique transitoire (AIT)", level: 2 },
        ],
      },
      {
        id: "obj8-etiologies-ischemique",
        title: "Objectif 8: Etiologies (AVC ischemique)",
        level: 1,
        children: [
          { id: "diagnostic-etiologique-isch", title: "A. Diagnostic etiologique", level: 2 },
          { id: "etiologies-isch", title: "B. Etiologies", level: 2 },
          { id: "etiologies-age-isch", title: "C. Etiologies selon l'age", level: 2 },
        ],
      },
      {
        id: "obj9-pec-aigue-ischemique",
        title: "Objectif 9: Prise en charge a la phase aigue (AVC ischemique)",
        level: 1,
        children: [
          { id: "imagerie-cerebrale", title: "A. Imagerie cerebrale", level: 2 },
          { id: "unv", title: "B. Unites neurovasculaires", level: 2 },
          { id: "pec-therapeutique-initiale", title: "C. Prise en charge therapeutique initiale", level: 2 },
        ],
      },
      {
        id: "obj10-prevention-ischemique",
        title: "Objectif 10: Prevention (AVC ischemique)",
        level: 1,
        children: [
          { id: "prevention-primaire-isch", title: "A. Prevention primaire", level: 2 },
          { id: "prevention-secondaire-isch", title: "B. Prevention secondaire", level: 2 },
          { id: "suivi-patient-isch", title: "C. Suivi du patient", level: 2 },
        ],
      },
    ],
  },
  {
    id: "avc-hemorragique",
    title: "II. AVC Hemorragiques",
    level: 0,
    children: [
      {
        id: "obj5-facteurs-risque-hemorragique",
        title: "Objectif 5: Facteurs de risque (AVC hemorragique)",
        level: 1,
        children: [
          { id: "fdr-non-modifiables-hem", title: "1. Facteurs non modifiables", level: 2 },
          { id: "fdr-modifiables-hem", title: "2. Facteurs modifiables", level: 2 },
        ],
      },
      {
        id: "obj6-diagnostic-topographique-hemorragique",
        title: "Objectif 6: Diagnostic topographique (AVC hemorragique)",
        level: 1,
        children: [
          { id: "hematomes-profonds", title: "1. Hematomes profonds", level: 2 },
          { id: "hematomes-lobaires", title: "2. Hematomes lobaires", level: 2 },
          { id: "hematomes-sous-tentoriels", title: "3. Hematomes sous-tentoriels", level: 2 },
        ],
      },
      {
        id: "obj8-etiologies-hemorragique",
        title: "Objectif 8: Etiologies (AVC hemorragique)",
        level: 1,
        children: [
          { id: "diagnostic-etiologique-hem", title: "A. Diagnostic etiologique", level: 2 },
          { id: "etiologies-hem", title: "B. Etiologies", level: 2 },
          { id: "etiologies-age-hem", title: "C. Etiologies selon l'age", level: 2 },
        ],
      },
      {
        id: "obj9-pec-aigue-hemorragique",
        title: "Objectif 9: Prise en charge a la phase aigue (AVC hemorragique)",
        level: 1,
      },
      {
        id: "obj10-prevention-hemorragique",
        title: "Objectif 10: Prevention (AVC hemorragique)",
        level: 1,
      },
    ],
  },
  {
    id: "thrombose-veineuse",
    title: "III. Thromboses Veineuses Cerebrales",
    level: 0,
    children: [
      {
        id: "obj1-vascularisation-veineuse",
        title: "Objectif 1: Vascularisation veineuse de l'encephale",
        level: 1,
      },
      {
        id: "obj7-diagnostic-tvc",
        title: "Objectif 7: Diagnostic topographique (TVC)",
        level: 1,
        children: [
          { id: "symptomatologie-tvc", title: "A. Symptomatologie", level: 2 },
          { id: "syndromes-topographiques", title: "B. Syndromes topographiques", level: 2 },
          { id: "diagnostic-tvc", title: "C. Diagnostic", level: 2 },
        ],
      },
    ],
  },
];

// Helper function to flatten navigation for scroll-spy
export function flattenNavigation(items: NavItem[]): NavItem[] {
  const result: NavItem[] = [];
  for (const item of items) {
    result.push(item);
    if (item.children) {
      result.push(...flattenNavigation(item.children));
    }
  }
  return result;
}

// Get all section IDs for scroll-spy
export function getAllSectionIds(): string[] {
  return flattenNavigation(courseNavigation).map((item) => item.id);
}
