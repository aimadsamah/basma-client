export interface StaticProgram {
  slug: string;
  title: string;
  category: string;
  ageRange: string;
  description: string;
  schedule: string;
  monthlyFee: number;
  highlights: string[];
}

export const PROGRAMS: StaticProgram[] = [
  {
    slug: "quran-memorization",
    title: "Mémorisation du Coran & Tajwid",
    category: "Éducation Religieuse",
    ageRange: "6 – 18 ans",
    description:
      "Apprentissage progressif du Saint Coran avec maîtrise des règles de Tajwid et suivi individuel.",
    schedule: "Samedi & Mardi • 14h00 - 16h00",
    monthlyFee: 2500,
    highlights: [
      "Groupes par niveau et tranche d'âge",
      "Révision hebdomadaire personnalisée",
      "Certificat de validation par palier",
    ],
  },
  {
    slug: "academic-support",
    title: "Soutien Scolaire (Maths & Langues)",
    category: "Accompagnement Scolaire",
    ageRange: "Primaire • CEM • Lycée",
    description:
      "Renforcement des bases en mathématiques, français et anglais pour améliorer les résultats trimestriels.",
    schedule: "Vendredi & Samedi • 09h00 - 12h00",
    monthlyFee: 3500,
    highlights: [
      "Classes réduites (max 12 élèves)",
      "Préparation intensive aux examens (BEM / BAC)",
      "Bilans mensuels envoyés aux parents",
    ],
  },
  {
    slug: "languages-club",
    title: "Club Langues & Communication",
    category: "Langues Vivantes",
    ageRange: "8 – 20 ans",
    description:
      "Ateliers interactifs d'expression orale et écrite en anglais et en français pour gagner en aisance.",
    schedule: "Mercredi • 14h00 - 16h30",
    monthlyFee: 3000,
    highlights: [
      "Pratique orale 100 % active",
      "Jeux de rôle, débats et présentations",
      "Évaluation de niveau gratuite à l'entrée",
    ],
  },
];
