/**
 * Certification Colors - Consistent color scheme for all medical certifications
 * These colors are used across the app for specialty/certification identification
 */

export interface CertificationInfo {
  name: string;
  nameFr: string;
  color: string;
  colorLight: string;
  day: 1 | 2;
}

// DAY 1 Certifications
export const DAY1_CERTIFICATIONS: CertificationInfo[] = [
  {
    name: "Cardiology",
    nameFr: "Cardiologie-CCV",
    color: "#ef4444", // Red
    colorLight: "#fca5a5",
    day: 1,
  },
  {
    name: "General Surgery",
    nameFr: "Chirurgie Générale",
    color: "#f59e0b", // Amber
    colorLight: "#fcd34d",
    day: 1,
  },
  {
    name: "Gastroenterology",
    nameFr: "Gastrologie-Entérologie",
    color: "#22c55e", // Green
    colorLight: "#86efac",
    day: 1,
  },
  {
    name: "Gynecology-Obstetrics",
    nameFr: "Gynécologie-Obstétrique",
    color: "#ec4899", // Pink
    colorLight: "#f9a8d4",
    day: 1,
  },
  {
    name: "Neurology",
    nameFr: "Neurologie",
    color: "#8b5cf6", // Violet
    colorLight: "#c4b5fd",
    day: 1,
  },
  {
    name: "ENT & Ophthalmology",
    nameFr: "ORL, Ophtalmologie",
    color: "#06b6d4", // Cyan
    colorLight: "#67e8f9",
    day: 1,
  },
  {
    name: "Pulmonology",
    nameFr: "Pneumologie",
    color: "#3b82f6", // Blue
    colorLight: "#93c5fd",
    day: 1,
  },
  {
    name: "Psychiatry",
    nameFr: "Psychiatrie",
    color: "#a855f7", // Purple
    colorLight: "#d8b4fe",
    day: 1,
  },
];

// DAY 2 Certifications
export const DAY2_CERTIFICATIONS: CertificationInfo[] = [
  {
    name: "Endocrinology",
    nameFr: "Endocrinologie",
    color: "#14b8a6", // Teal
    colorLight: "#5eead4",
    day: 2,
  },
  {
    name: "Hematology",
    nameFr: "Hématologie",
    color: "#dc2626", // Red-600
    colorLight: "#fca5a5",
    day: 2,
  },
  {
    name: "Infectious Diseases",
    nameFr: "Infectieux",
    color: "#84cc16", // Lime
    colorLight: "#bef264",
    day: 2,
  },
  {
    name: "Nephrology",
    nameFr: "Néphrologie",
    color: "#0ea5e9", // Sky
    colorLight: "#7dd3fc",
    day: 2,
  },
  {
    name: "Orthopedics & Rheumatology",
    nameFr: "Ortho, Rhumato",
    color: "#f97316", // Orange
    colorLight: "#fdba74",
    day: 2,
  },
  {
    name: "Pediatrics",
    nameFr: "Pédiatrie",
    color: "#10b981", // Emerald
    colorLight: "#6ee7b7",
    day: 2,
  },
  {
    name: "Critical Care",
    nameFr: "Réanimation",
    color: "#6366f1", // Indigo
    colorLight: "#a5b4fc",
    day: 2,
  },
  {
    name: "Urology",
    nameFr: "Urologie",
    color: "#eab308", // Yellow
    colorLight: "#fde047",
    day: 2,
  },
];

// All certifications combined
export const ALL_CERTIFICATIONS: CertificationInfo[] = [
  ...DAY1_CERTIFICATIONS,
  ...DAY2_CERTIFICATIONS,
];

// Helper function to get color by French name
export function getCertificationColor(nameFr: string): string {
  // First check the color map (includes classification file name variants)
  if (CERTIFICATION_COLOR_MAP[nameFr]) {
    return CERTIFICATION_COLOR_MAP[nameFr];
  }
  // Fallback to searching ALL_CERTIFICATIONS
  const cert = ALL_CERTIFICATIONS.find(
    (c) => c.nameFr.toLowerCase() === nameFr.toLowerCase()
  );
  return cert?.color || "#6b7280"; // Default gray if not found
}

// Helper function to get certification info by name (supports both English and French)
export function getCertificationInfo(
  name: string
): CertificationInfo | undefined {
  return ALL_CERTIFICATIONS.find(
    (c) =>
      c.name.toLowerCase() === name.toLowerCase() ||
      c.nameFr.toLowerCase() === name.toLowerCase()
  );
}

// Color map for quick lookup by French name
export const CERTIFICATION_COLOR_MAP: Record<string, string> = {
  // Day 1 - Original names
  "Cardiologie-CCV": "#ef4444",
  "Chirurgie Générale": "#f59e0b",
  "Gastrologie-Entérologie": "#22c55e",
  "Gynécologie-Obstétrique": "#ec4899",
  Neurologie: "#8b5cf6",
  "ORL, Ophtalmologie": "#06b6d4",
  ORL: "#06b6d4",
  Ophtalmologie: "#06b6d4",
  Pneumologie: "#3b82f6",
  Psychiatrie: "#a855f7",

  // Day 1 - Classification file name variants
  "Cardiologie – CCV": "#ef4444",
  "Gastro-entérologie": "#22c55e",
  "Gynécologie – Obstétrique": "#ec4899",
  "ORL et Ophtalmologie": "#06b6d4",

  // Day 2 - Original names
  Endocrinologie: "#14b8a6",
  Hématologie: "#dc2626",
  Infectieux: "#84cc16",
  Néphrologie: "#0ea5e9",
  "Ortho, Rhumato": "#f97316",
  Ortho: "#f97316",
  Rhumato: "#f97316",
  Pédiatrie: "#10b981",
  Réanimation: "#6366f1",
  Urologie: "#eab308",

  // Day 2 - Classification file name variants
  "Maladies Infectieuses": "#84cc16",
  "Orthopédie – Rhumatologie": "#f97316",
  "Réanimation – Urgences": "#6366f1",
};

// Specialty code mapping for API consistency
export const SPECIALTY_CODE_MAP: Record<string, string> = {
  CARDIO: "Cardiologie-CCV",
  CHIRGEN: "Chirurgie Générale",
  GASTRO: "Gastrologie-Entérologie",
  GYNOBS: "Gynécologie-Obstétrique",
  NEURO: "Neurologie",
  ORLOPHT: "ORL, Ophtalmologie",
  PNEUMO: "Pneumologie",
  PSY: "Psychiatrie",
  ENDO: "Endocrinologie",
  HEMATO: "Hématologie",
  INFECT: "Infectieux",
  NEPHRO: "Néphrologie",
  ORTHORHUMATO: "Ortho, Rhumato",
  PED: "Pédiatrie",
  REA: "Réanimation",
  URO: "Urologie",
};

// Specialty code to color mapping - use this for looking up colors by specialty code
export const SPECIALTY_CODE_COLORS: Record<string, string> = {
  CARDIO: CERTIFICATION_COLOR_MAP["Cardiologie-CCV"],
  PNEUMO: CERTIFICATION_COLOR_MAP["Pneumologie"],
  NEURO: CERTIFICATION_COLOR_MAP["Neurologie"],
  GASTRO: CERTIFICATION_COLOR_MAP["Gastrologie-Entérologie"],
  NEPHRO: CERTIFICATION_COLOR_MAP["Néphrologie"],
  CHIRGEN: CERTIFICATION_COLOR_MAP["Chirurgie Générale"],
  GYNOBS: CERTIFICATION_COLOR_MAP["Gynécologie-Obstétrique"],
  ORLOPHT: CERTIFICATION_COLOR_MAP["ORL, Ophtalmologie"],
  PSY: CERTIFICATION_COLOR_MAP["Psychiatrie"],
  ENDO: CERTIFICATION_COLOR_MAP["Endocrinologie"],
  HEMATO: CERTIFICATION_COLOR_MAP["Hématologie"],
  INFECT: CERTIFICATION_COLOR_MAP["Infectieux"],
  ORTHORHUMATO: CERTIFICATION_COLOR_MAP["Ortho, Rhumato"],
  PED: CERTIFICATION_COLOR_MAP["Pédiatrie"],
  REA: CERTIFICATION_COLOR_MAP["Réanimation"],
  URO: CERTIFICATION_COLOR_MAP["Urologie"],
};

// Helper function to get color by specialty code
export function getSpecialtyCodeColor(code: string): string {
  return SPECIALTY_CODE_COLORS[code] || "#6b7280";
}
