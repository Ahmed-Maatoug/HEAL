import type { NavItem } from "@/types/course2";
import type { CourseMetadata } from "@/data/samples";
import { getSampleCourse } from "@/data/samples";

export interface CourseContent {
  metadata: CourseMetadata;
  navigation: NavItem[];
  found: boolean;
  contentComponent: string;
}

/**
 * Load course content by certification and objective slugs
 * Returns generic content for any slug combination
 */
export function loadCourseContent(
  certifSlug: string,
  objectiveSlug: string
): CourseContent {
  // Get sample course (always returns a course, generic if not specific)
  const sample = getSampleCourse(certifSlug, objectiveSlug);

  if (sample) {
    return {
      metadata: sample.metadata,
      navigation: sample.navigation,
      contentComponent: sample.contentComponent,
      found: true,
    };
  }

  // This should never happen since getSampleCourse always returns a generic course
  return {
    metadata: {
      courseId: "not-found",
      title: "Contenu non disponible",
      subtitle: "",
      subject: "",
      validationNumber: "",
      source: "",
      certifSlug,
      objectiveSlug,
    },
    navigation: [],
    contentComponent: "GenericContent",
    found: false,
  };
}

/**
 * Get all available course slugs (for static generation if needed)
 */
export function getAllCourseSlugs(): Array<{
  certifSlug: string;
  objectiveSlug: string;
}> {
  // Currently only the sample course
  return [{ certifSlug: "neurologie", objectiveSlug: "avc-ischemiques" }];
}
