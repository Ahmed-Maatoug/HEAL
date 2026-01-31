import type { NavItem } from "@/types/course2";

// Generic navigation structure for all courses
export function createGenericNavigation(objectiveTitle: string): NavItem[] {
  return [
    { id: "objectifs", title: "Objectifs", level: 0 },
    { id: "introduction", title: "Introduction", level: 0 },
    {
      id: "section-principale",
      title: "I. Section Principale",
      level: 0,
      children: [
        {
          id: "sous-section-1",
          title: "1. Sous-section avec Figure",
          level: 1,
        },
        {
          id: "sous-section-2",
          title: "2. Sous-section avec Tableau",
          level: 1,
        },
      ],
    },
    { id: "conclusion", title: "Conclusion", level: 0 },
  ];
}
