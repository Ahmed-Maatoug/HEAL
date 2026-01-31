import type { Article } from "@/features/medical-library/types/article";

/**
 * Sample Medical Article: Tuberculose Pulmonaire Commune
 * This is a simplified version for demo purposes
 */
export const sampleMedicalArticle: Article = {
  id: "tbc-pulmonaire-72",
  title: "72 - Tuberculose Pulmonaire Commune",
  subtitle: "Aspects Cliniques et Prise en Charge",
  category: "Pneumologie / Infectiologie",
  lastUpdated: "2024-01-15",
  validationNumber: "VAL-2024-001",
  metadata: {
    authors: ["Dr. Jean Dupont", "Dr. Marie Laurent"],
    reviewedBy: ["Pr. Pierre Martin"],
    version: "2.1",
  },
  sections: [
    {
      id: "introduction",
      title: "Introduction",
      content: [
        {
          id: "intro-h1",
          type: "heading1",
          content: "INTRODUCTION",
        },
        {
          id: "intro-p1",
          type: "paragraph",
          content:
            "La tuberculose (TBC) est une maladie infectieuse, contagieuse, d'origine bactérienne due à une mycobactérie : Mycobacterium tuberculosis ou bacille de Koch (BK).",
        },
        {
          id: "intro-p2",
          type: "paragraph",
          content:
            "La TBC constitue un problème de santé publique par la morbidité qu'elle peut entraîner. Il s'agit d'une maladie à déclaration obligatoire. L'atteinte pulmonaire est la plus fréquente des localisations viscérales de la TBC (70-80%).",
        },
      ],
    },
    {
      id: "epidemiologie",
      title: "Épidémiologie",
      content: [
        {
          id: "epi-h1",
          type: "heading1",
          content: "ÉPIDÉMIOLOGIE",
        },
      ],
      subsections: [
        {
          id: "epi-mondiale",
          title: "Dans le Monde",
          content: [
            {
              id: "epi-monde-h2",
              type: "heading2",
              content: "Dans le Monde",
            },
            {
              id: "epi-monde-p1",
              type: "paragraph",
              content:
                "La TBC est une maladie endémique, contagieuse, de répartition mondiale. Dans le monde en 2023, on estime que 10,8 millions de personnes ont développé une tuberculose maladie.",
            },
            {
              id: "epi-monde-note",
              type: "info",
              title: "Statistiques Mondiales 2023",
              content:
                "Le taux d'incidence mondial de la tuberculose aurait augmenté de 4,6% entre 2020 et 2023, passant de 129 à 134 cas pour 100 000 habitants par an.",
            },
          ],
        },
        {
          id: "epi-tunisie",
          title: "En Tunisie",
          content: [
            {
              id: "epi-tun-h2",
              type: "heading2",
              content: "En Tunisie",
            },
            {
              id: "epi-tun-p1",
              type: "paragraph",
              content:
                "La Tunisie est un pays à endémicité intermédiaire avec une incidence enregistrée en 2023 de 26,3/100 000 habitants. L'incidence de la tuberculose pulmonaire était de 9,6/100 000.",
            },
          ],
        },
        {
          id: "epi-risk",
          title: "Groupes à Risque",
          content: [
            {
              id: "epi-risk-h2",
              type: "heading2",
              content: "Groupes à Risque",
            },
            {
              id: "epi-risk-p1",
              type: "paragraph",
              content:
                "Le risque de développer une tuberculose est beaucoup plus élevé chez certaines personnes dénommées « groupes à risque » :",
            },
            {
              id: "epi-risk-list",
              type: "list",
              items: [
                {
                  id: "risk-1",
                  content:
                    "Sujets contacts: entourage familial, personnes habitants sous le même toit",
                },
                {
                  id: "risk-2",
                  content:
                    "Personnes récemment infectées (dans un délai de 2 ans après l'infection)",
                },
                {
                  id: "risk-3",
                  content:
                    "Sujets d'âge extrêmes: nourrisson, sujets âgés",
                },
                { id: "risk-4", content: "Femmes enceintes" },
                { id: "risk-5", content: "Personnes vivant avec le VIH" },
                {
                  id: "risk-6",
                  content:
                    "Personnes immunodéprimées (anti-TNF, corticostéroïdes, chimiothérapie)",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "clinique",
      title: "Étude Clinique",
      content: [
        {
          id: "clin-h1",
          type: "heading1",
          content: "ÉTUDE CLINIQUE",
        },
      ],
      subsections: [
        {
          id: "clin-decouverte",
          title: "Circonstances de Découverte",
          content: [
            {
              id: "clin-dec-h2",
              type: "heading2",
              content: "Circonstances de Découverte",
            },
          ],
          subsections: [
            {
              id: "clin-signes-gen",
              title: "Signes Généraux",
              content: [
                {
                  id: "clin-gen-h3",
                  type: "heading3",
                  content: "Signes Généraux",
                },
                {
                  id: "clin-gen-p1",
                  type: "paragraph",
                  content:
                    "Asthénie, fièvre vespéro-nocturne, perte de poids, anorexie et amaigrissement qui est rapide et important.",
                },
              ],
            },
            {
              id: "clin-signes-resp",
              title: "Signes Respiratoires",
              content: [
                {
                  id: "clin-resp-h3",
                  type: "heading3",
                  content: "Signes Respiratoires",
                },
                {
                  id: "clin-resp-list",
                  type: "list",
                  items: [
                    {
                      id: "resp-1",
                      content:
                        "La toux est fréquente, sèche au début, puis ramenant une expectoration",
                    },
                    {
                      id: "resp-2",
                      content:
                        "Les hémoptysies: moins fréquentes, mais conduisant rapidement à consulter",
                    },
                    {
                      id: "resp-3",
                      content:
                        "La dyspnée et les douleurs thoraciques dans les formes très étendues",
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "clin-imagerie",
          title: "Imagerie Thoracique",
          content: [
            {
              id: "clin-img-h2",
              type: "heading2",
              content: "Imagerie Thoracique",
            },
            {
              id: "clin-img-warning",
              type: "warning",
              title: "Important",
              content:
                "Toute symptomatologie respiratoire persistante doit faire pratiquer une radiographie du thorax. Les anomalies rencontrées au cours de la TP sont polymorphes, souvent évocatrices mais non spécifiques.",
            },
            {
              id: "clin-img-table",
              type: "table",
              caption: "Aspects Radiologiques de la Tuberculose Pulmonaire",
              headers: ["Aspect", "Description", "Localisation"],
              rows: [
                {
                  cells: [
                    { content: "Nodules" },
                    {
                      content:
                        "Opacités de 3-10 mm, arrondies ou ovalaires",
                    },
                    { content: "Lobes supérieurs" },
                  ],
                },
                {
                  cells: [
                    { content: "Infiltrats" },
                    {
                      content:
                        "Plages d'opacités inhomogènes, mal limitées",
                    },
                    { content: "Segments apicaux" },
                  ],
                },
                {
                  cells: [
                    { content: "Cavernes" },
                    {
                      content:
                        "Opacités excavées centrées par une clarté gazeuse",
                    },
                    { content: "Variables" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "traitement",
      title: "Traitement",
      content: [
        {
          id: "trait-h1",
          type: "heading1",
          content: "TRAITEMENT",
        },
      ],
      subsections: [
        {
          id: "trait-buts",
          title: "Buts du Traitement",
          content: [
            {
              id: "trait-buts-h2",
              type: "heading2",
              content: "Buts du Traitement",
            },
            {
              id: "trait-buts-list",
              type: "numbered-list",
              items: [
                {
                  id: "but-1",
                  content: "Obtenir l'amendement des signes cliniques",
                },
                { id: "but-2", content: "Guérir le patient" },
                {
                  id: "but-3",
                  content: "Empêcher la contamination de l'entourage",
                },
                {
                  id: "but-4",
                  content:
                    "Empêcher la sélection de bacilles résistants aux anti-tuberculeux",
                },
                { id: "but-5", content: "Prévenir les récidives" },
              ],
            },
          ],
        },
        {
          id: "trait-moyens",
          title: "Moyens Thérapeutiques",
          content: [
            {
              id: "trait-moy-h2",
              type: "heading2",
              content: "Moyens Thérapeutiques",
            },
            {
              id: "trait-moy-p1",
              type: "paragraph",
              content:
                "Selon le PNLT, 4 anti-tuberculeux essentiels sont utilisés dans le traitement de la tuberculose: isoniazide, rifampicine, pyrazinamide, éthambutol.",
            },
            {
              id: "trait-moy-note",
              type: "note",
              title: "Médicaments de Première Intention",
              content:
                "L'isoniazide et la rifampicine sont considérés comme majeurs car ils possèdent les 4 propriétés suivantes: pouvoir bactéricide, concentrations plasmatiques supérieures aux CMI, bonne diffusion, relative rareté de la résistance.",
            },
          ],
        },
      ],
    },
    {
      id: "conclusion",
      title: "Conclusion",
      content: [
        {
          id: "concl-h1",
          type: "heading1",
          content: "CONCLUSION",
        },
        {
          id: "concl-p1",
          type: "paragraph",
          content:
            "La TPC est une maladie infectieuse contagieuse, endémique, aux aspects cliniques et radiologiques polymorphes. Son diagnostic positif est bactériologique. Son pronostic est habituellement favorable sous traitement bien conduit. Le traitement est basé sur les antituberculeux dont la réussite nécessite la compliance au traitement.",
        },
      ],
    },
  ],
};
