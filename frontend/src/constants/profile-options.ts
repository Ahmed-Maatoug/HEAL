/**
 * Profile Options Constants
 * Contains all dropdown options for the profile section
 */

// Faculty options matching backend enum
export const FACULTIES = [
  { value: 'FM_TUNIS', label: 'Faculté de Médecine de Tunis' },
  { value: 'FM_MONASTIR', label: 'Faculté de Médecine de Monastir' },
  { value: 'FM_SOUSSE', label: 'Faculté de Médecine de Sousse' },
  { value: 'FM_SFAX', label: 'Faculté de Médecine de Sfax' },
] as const;

export type FacultyValue = (typeof FACULTIES)[number]['value'];

// Student status options matching backend enum
export const STATUS_OPTIONS = [
  { value: 'OTHER', label: 'Autre' },
  { value: 'RESIDENT', label: 'Résident' },
  { value: 'DOCTOR', label: 'Docteur' },
  { value: 'EXTERN', label: 'Externe' },
  { value: 'GENERALIST', label: 'Généraliste' },
  { value: 'GAP_YEAR', label: 'Année de césure' },
] as const;

export type StatusValue = (typeof STATUS_OPTIONS)[number]['value'];

// Generate promotion options (6-year medical cycle)
const currentYear = new Date().getFullYear();
const generatePromotionOptions = () => {
  const promotions = [];
  // Past promotions (up to 10 years back) and future (5 years ahead)
  for (let startYear = currentYear - 10; startYear <= currentYear + 5; startYear++) {
    const endYear = startYear + 6;
    promotions.push({
      value: `${startYear}-${endYear}`,
      label: `${startYear} - ${endYear}`,
    });
  }
  return promotions;
};

export const PROMOTION_OPTIONS = generatePromotionOptions();

export type PromotionValue = string;

// Medical specialties organized by category (French)
export const MEDICAL_SPECIALTIES = {
  'Médecine et Spécialités Médicales': [
    'Anatomie Pathologique',
    'Anesthésie-Réanimation',
    'Carcinologie Médicale',
    'Cardiologie',
    'Dermatologie',
    'Endocrinologie',
    'Gastro-Entérologie',
    'Génétique',
    'Gériatrie',
    'Hématologie Clinique',
    'Maladies Infectieuses',
    "Médecine d'Urgence",
    'Médecine du Travail',
    'Médecine Interne',
    'Médecine Légale',
    'Médecine Nucléaire',
    'Médecine Physique et Réadaptation Fonctionnelle',
    'Médecine Préventive et Communautaire',
    'Néphrologie',
    'Neurologie',
    'Nutrition et Maladies Nutritionnelles',
    'Pédiatrie',
    'Pneumologie',
    'Psychiatrie',
    'Radiologie',
    'Radiothérapie Carcinologique',
    'Réanimation Médicale',
    'Rhumatologie',
  ],
  'Chirurgie et Spécialités Chirurgicales': [
    'Chirurgie Cardio-vasculaire',
    'Chirurgie Carcinologique',
    'Chirurgie Générale',
    'Chirurgie Maxillo-Faciale',
    'Chirurgie Orthopédique et Traumatologie',
    'Chirurgie Pédiatrique',
    'Chirurgie Plastique Réparatrice et Esthétique',
    'Chirurgie Thoracique',
    'Chirurgie Vasculaire Périphérique',
    'Neurochirurgie',
    'Ophtalmologie',
    'ORL',
    'Urologie',
    'Gynécologie-Obstétrique',
  ],
  'Biologie et Disciplines Fondamentales': [
    'Biochimie',
    'Biologie Médicale',
    'Biophysique et Médecine Nucléaire',
    'Hématologie Biologique',
    'Histologie-Embryologie',
    'Immunologie',
    'Microbiologie',
    'Parasitologie',
    'Pharmacologie',
    'Physiologie',
  ],
} as const;

// Flatten specialties for autocomplete
export const SPECIALTY_OPTIONS = Object.entries(MEDICAL_SPECIALTIES).flatMap(
  ([category, specialties]) =>
    specialties.map((specialty) => ({
      value: specialty,
      label: specialty,
      category,
    }))
);

export type SpecialtyValue = string;

// Provider icons for connected accounts
export const PROVIDER_CONFIG: Record<
  string,
  { name: string; icon: string; color: string }
> = {
  google: {
    name: 'Google',
    icon: 'google',
    color: '#4285F4',
  },
  github: {
    name: 'GitHub',
    icon: 'github',
    color: '#333333',
  },
  email: {
    name: 'Email',
    icon: 'email',
    color: '#6366F1',
  },
};

export type ProviderKey = keyof typeof PROVIDER_CONFIG;
