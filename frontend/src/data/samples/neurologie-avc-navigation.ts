import type { NavItem } from "@/types/course2";

export interface CourseMetadata {
  courseId: string;
  title: string;
  subtitle: string;
  subject: string;
  validationNumber: string;
  source: string;
  certifSlug: string;
  objectiveSlug: string;
}

export const neurologieAvcMetadata: CourseMetadata = {
  courseId: "avc-2025",
  title: "Les Accidents Vasculaires Cerebraux",
  subtitle: "Etiopathogenie, Physiopathologie, Diagnostic, Traitement",
  subject: "Sujet 1 / Sujet 12",
  validationNumber: "2005202501",
  source: "Cours Commun EE-TCEM Mai2025",
  certifSlug: "neurologie",
  objectiveSlug: "avc-ischemiques",
};

export const neurologieAvcNavigation: NavItem[] = [
  { id: "objectifs", title: "Objectifs", level: 0 },
  { id: "introduction", title: "Introduction", level: 0 },
  {
    id: "vascularisation-arterielle",
    title: "I. Vascularisation Arterielle",
    level: 0,
    children: [
      {
        id: "systeme-carotidien",
        title: "1. Systeme Carotidien (Anterieur)",
        level: 1,
      },
      {
        id: "systeme-vertebro-basilaire",
        title: "2. Systeme Vertebro-Basilaire (Posterieur)",
        level: 1,
      },
      {
        id: "territoires-vasculaires",
        title: "3. Principaux Territoires Vasculaires",
        level: 1,
      },
    ],
  },
  {
    id: "facteurs-risque",
    title: "II. Facteurs de Risque",
    level: 0,
    children: [
      {
        id: "fdr-non-modifiables",
        title: "1. Facteurs Non Modifiables",
        level: 1,
      },
      {
        id: "fdr-modifiables",
        title: "2. Facteurs Modifiables",
        level: 1,
      },
    ],
  },
  { id: "conclusion", title: "Conclusion", level: 0 },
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
export function getAllSectionIds(navigation: NavItem[]): string[] {
  return flattenNavigation(navigation).map((item) => item.id);
}
