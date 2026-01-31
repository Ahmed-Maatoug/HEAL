/**
 * GraphQL query documents for content operations
 * These queries match the backend GraphQL schema
 */

// ============================================
// SPECIALTIES
// ============================================

export const GET_SPECIALTIES = `
  query GetSpecialties {
    specialties {
      id
      code
      title
      description
      price
      status
      thumbnailUrl
    }
  }
`;

export const GET_SPECIALTY = `
  query GetSpecialty($id: ID!) {
    specialty(id: $id) {
      id
      code
      title
      description
      price
      status
      thumbnailUrl
    }
  }
`;

export const GET_SPECIALTY_BY_CODE = `
  query GetSpecialtyByCode($code: String!) {
    specialtyByCode(code: $code) {
      id
      code
      title
      description
      price
      status
      thumbnailUrl
    }
  }
`;

// ============================================
// MODULES
// ============================================

export const GET_MODULES = `
  query GetModules($specialtyId: ID!) {
    modules(specialtyId: $specialtyId) {
      id
      title
      description
      sequence
      estimatedHours
    }
  }
`;

export const GET_MODULE = `
  query GetModule($id: ID!) {
    module(id: $id) {
      id
      title
      description
      sequence
      estimatedHours
    }
  }
`;

// ============================================
// CHAPTERS
// ============================================

export const GET_CHAPTERS = `
  query GetChapters($moduleId: ID!) {
    chapters(moduleId: $moduleId) {
      id
      title
      description
      sequence
    }
  }
`;

export const GET_CHAPTER = `
  query GetChapter($id: ID!) {
    chapter(id: $id) {
      id
      title
      description
      sequence
    }
  }
`;

// ============================================
// LESSONS
// ============================================

export const GET_LESSONS = `
  query GetLessons($chapterId: ID!) {
    lessons(chapterId: $chapterId) {
      id
      title
      description
      sequence
      mediaType
      resourceUrl
      durationMinutes
    }
  }
`;

export const GET_LESSON = `
  query GetLesson($id: ID!) {
    lesson(id: $id) {
      id
      title
      description
      sequence
      mediaType
      resourceUrl
      durationMinutes
    }
  }
`;

// ============================================
// EXAMS
// ============================================

export const GET_EXAMS = `
  query GetExams($filter: ExamFilter) {
    exams(filter: $filter) {
      id
      title
      description
      examType
      timeLimitMinutes
      maxScore
      passingScore
      status
    }
  }
`;

export const GET_EXAM = `
  query GetExam($id: ID!) {
    exam(id: $id) {
      id
      title
      description
      examType
      timeLimitMinutes
      maxScore
      passingScore
      status
    }
  }
`;

export const GET_QUESTIONS = `
  query GetQuestions($examId: ID!) {
    questions(examId: $examId) {
      id
      questionText
      questionType
      difficulty
      points
      sequence
    }
  }
`;

// ============================================
// CERTIFICATION
// ============================================

export const GET_CERTIFICATION_DAYS = `
  query GetCertificationDays {
    certificationDays {
      id
      name
      nameFr
      sequence
    }
  }
`;

export const GET_CERTIFICATION_SPECIALTIES = `
  query GetCertificationSpecialties($dayId: ID) {
    certificationSpecialties(dayId: $dayId) {
      id
      name
      slug
      description
      iconUrl
      sequence
    }
  }
`;

export const GET_CERTIFICATION_SERIES = `
  query GetCertificationSeries($specialtyId: ID) {
    certificationSeries(specialtyId: $specialtyId) {
      id
      name
      slug
      description
      estimatedTimeMinutes
      difficulty
      sequence
    }
  }
`;
