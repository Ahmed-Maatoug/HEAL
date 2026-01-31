"use client";

import { use, useEffect } from "react";
import { Box } from "@mui/material";
import { Course2Layout } from "@/components/course2";
import { ContentSection } from "@/components/course2/ContentSection";
import { useFocusMode } from "@/contexts/FocusModeContext";
import { loadCourseContent } from "@/lib/content-loader";
import { NeurologieAvcContent } from "@/data/samples/neurologie-avc-content";
import { GenericContent } from "@/data/samples/generic-content";
import type { CourseMetadata } from "@/components/course2/Course2Layout";
import { ScrollToTop } from "@/components/common";

// Import legacy content sections for backward compatibility
import { ObjectifsContent } from "@/data/course2/content/objectifs";
import { IntroductionContent } from "@/data/course2/content/introduction";
import { AVCIschemiqueContent } from "@/data/course2/content/avc-ischemique";
import { AVCHemorragiqueContent } from "@/data/course2/content/avc-hemorragique";
import { ThromboseVeineuseContent } from "@/data/course2/content/thrombose-veineuse";

// Map of available specific content components
const contentComponents: Record<string, React.ComponentType> = {
  "neurologie/avc-ischemiques": NeurologieAvcContent,
};

// Convert slug back to readable format
function slugToTitle(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonSlug: string }>;
}) {
  const { courseId, lessonSlug } = use(params);
  const { isFullFocusMode, setIsFullFocusMode } = useFocusMode();

  // Reset focus mode when leaving the page
  useEffect(() => {
    return () => {
      setIsFullFocusMode(false);
    };
  }, [setIsFullFocusMode]);

  // Load content using slug-based system (always returns content)
  const courseContent = loadCourseContent(courseId, lessonSlug);

  // Get specific or generic content component
  const key = `${courseId}/${lessonSlug}`;
  const ContentComponent = contentComponents[key];

  // Convert slugs to readable names for generic content
  const certificationName = slugToTitle(courseId);
  const objectiveName = slugToTitle(lessonSlug);

  const layoutMetadata: CourseMetadata = {
    courseId: courseContent.metadata.courseId,
    title: courseContent.metadata.title,
    subtitle: courseContent.metadata.subtitle,
    subject: courseContent.metadata.subject,
    validationNumber: courseContent.metadata.validationNumber,
    source: courseContent.metadata.source,
  };

  // Legacy support: Only show AVC content for cardiology course (id 2) and avc lesson
  if (courseId === "2" && lessonSlug === "avc") {
    return (
      <Course2Layout
        courseParams={{
          certificationSlug: courseId,
          objectiveSlug: lessonSlug,
        }}
      >
        <Box
          sx={{
            maxWidth: isFullFocusMode ? "100%" : 1100,
            mx: "auto",
            width: "100%",
          }}
        >
          {/* Objectifs Section */}
          <ContentSection id="objectifs" title="Objectifs" level={0}>
            <ObjectifsContent />
          </ContentSection>

          {/* Introduction Section */}
          <ContentSection id="introduction" title="Introduction" level={0}>
            <IntroductionContent />
          </ContentSection>

          {/* I. AVC Ischemiques */}
          <ContentSection
            id="avc-ischemique"
            title="I. Les Accidents Vasculaires Cerebraux Ischemiques"
            level={0}
          >
            <AVCIschemiqueContent />
          </ContentSection>

          {/* II. AVC Hemorragiques */}
          <ContentSection
            id="avc-hemorragique"
            title="II. Les Accidents Vasculaires Cerebraux Hemorragiques"
            level={0}
          >
            <AVCHemorragiqueContent />
          </ContentSection>

          {/* III. Thromboses Veineuses Cerebrales */}
          <ContentSection
            id="thrombose-veineuse"
            title="III. Les Thromboses Veineuses Cerebrales"
            level={0}
          >
            <ThromboseVeineuseContent />
          </ContentSection>
        </Box>
        {/* Scroll to Top Button */}
        <ScrollToTop />
      </Course2Layout>
    );
  }

  // Use Course2Layout with navigation and metadata for all slug-based routes
  return (
    <Course2Layout
      navigation={courseContent.navigation}
      metadata={layoutMetadata}
      courseParams={{
        certificationSlug: courseId,
        objectiveSlug: lessonSlug,
      }}
    >
      <Box
        sx={{
          maxWidth: isFullFocusMode ? "100%" : 1100,
          mx: "auto",
          width: "100%",
        }}
      >
        {ContentComponent ? (
          <ContentComponent />
        ) : (
          <GenericContent
            certificationName={certificationName}
            objectiveName={objectiveName}
          />
        )}
      </Box>
      {/* Scroll to Top Button */}
      <ScrollToTop />
    </Course2Layout>
  );
}
