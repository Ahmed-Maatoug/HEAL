export const CERTIF_COLORS: Record<string, string> = {
  "Cardiologie-CCV": "#f44336", // Red
  "Chirurgie Générale": "#fb8c00", // Orange
  "Gastrologie-Entérologie": "#8d6e63", // Brown
  "Gynécologie-Obstétrique": "#e91e63", // Pink
  Neurologie: "#673ab7", // Deep Purple
  "ORL, Ophtalmologie": "#00bcd4", // Cyan
  Pneumologie: "#4caf50", // Green
  Psychiatrie: "#9c27b0", // Purple
  Endocrinologie: "#ffeb3b", // Yellow (maybe amber for legibility)
  Hématologie: "#b71c1c", // Dark Red
  Infectieux: "#2e7d32", // Dark Green
  Néphrologie: "#2196f3", // Blue
  "Ortho, Rhumato": "#795548", // Dark Brown
  Pédiatrie: "#ff8a65", // Deep Orange
  Réanimation: "#455a64", // Blue Grey
  Urologie: "#3f51b5", // Indigo
};

export const getDayLabel = (description: string = "") => {
  if (description.includes("(J1)")) return "Day 1";
  if (description.includes("(J2)")) return "Day 2";
  return "Other";
};
