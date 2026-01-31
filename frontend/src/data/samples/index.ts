import type { NavItem } from "@/types/course2";
import type { CourseMetadata } from "./neurologie-avc-navigation";
import {
  neurologieAvcMetadata,
  neurologieAvcNavigation,
  getAllSectionIds,
} from "./neurologie-avc-navigation";
import { createGenericNavigation } from "./generic-navigation";

export type { CourseMetadata };

export interface SampleCourse {
  metadata: CourseMetadata;
  navigation: NavItem[];
  contentComponent: string; // Component name to lazy-load
}

// Registry of specific sample courses by slug
export const sampleCourses: Record<string, SampleCourse> = {
  "neurologie/avc-ischemiques": {
    metadata: neurologieAvcMetadata,
    navigation: neurologieAvcNavigation,
    contentComponent: "NeurologieAvcContent",
  },
};

// Convert slug back to readable format
function slugToTitle(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Lookup function by slugs - returns generic content for any combination
export function getSampleCourse(
  certifSlug: string,
  objectiveSlug: string
): SampleCourse | null {
  const key = `${certifSlug}/${objectiveSlug}`;

  // Return specific course if exists
  if (sampleCourses[key]) {
    return sampleCourses[key];
  }

  // Generate generic course for any slug combination
  const certificationName = slugToTitle(certifSlug);
  const objectiveName = slugToTitle(objectiveSlug);

  return {
    metadata: {
      courseId: `${certifSlug}-${objectiveSlug}`,
      title: objectiveName,
      subtitle: `Cours de ${certificationName}`,
      subject: "Objectif de certification",
      validationNumber: "2025",
      source: "Cours Commun EE-TCEM",
      certifSlug,
      objectiveSlug,
    },
    navigation: createGenericNavigation(objectiveName),
    contentComponent: "GenericContent",
  };
}

// Get all section IDs for a course
export function getSectionIds(navigation: NavItem[]): string[] {
  return getAllSectionIds(navigation);
}

// Export individual sample data
export { neurologieAvcMetadata, neurologieAvcNavigation };
export { createGenericNavigation } from "./generic-navigation";
