export interface TreeNode {
  id: string;
  label: string;
  type: "course" | "chapter" | "section" | "subsection";
  children?: TreeNode[];
  isBookmarked?: boolean;
}

export const sidebarData: TreeNode[] = [
  {
    id: "course-72",
    label: "72 - Tuberculose Pulmonaire Commune",
    type: "course",
    children: [
      {
        id: "objectives",
        label: "Liste des objectifs",
        type: "chapter",
      },
      {
        id: "introduction",
        label: "Introduction",
        type: "chapter",
      },
      {
        id: "epidemiology",
        label: "Epidemiologie (Objectif 1)",
        type: "chapter",
        children: [
          {
            id: "incidence-mortality",
            label: "1. Incidence-Mortalite",
            type: "section",
            children: [
              {
                id: "world-stats",
                label: "Dans le Monde",
                type: "subsection",
              },
              {
                id: "tunisia-stats",
                label: "En Tunisie",
                type: "subsection",
              },
            ],
          },
          {
            id: "age-gender",
            label: "2. Age-Genre",
            type: "section",
          },
          {
            id: "risk-groups",
            label: "3. Groupes a risque (Objectif 5)",
            type: "section",
          },
        ],
      },
      {
        id: "bacteriology",
        label: "Bacteriologie (Objectif 2)",
        type: "chapter",
        children: [
          {
            id: "pathogen",
            label: "1. Agent pathogene",
            type: "section",
            children: [
              {
                id: "habitat",
                label: "Habitat",
                type: "subsection",
              },
              {
                id: "morphology",
                label: "Caracteres morphologiques",
                type: "subsection",
              },
              {
                id: "chemotaxonomy",
                label: "Caracteres chimio-taxonomiques",
                type: "subsection",
              },
              {
                id: "culture",
                label: "Caracteres culturaux",
                type: "subsection",
              },
            ],
          },
          {
            id: "transmission",
            label: "2. Transmission",
            type: "section",
          },
        ],
      },
      {
        id: "pathogenesis",
        label: "Pathogenie (Objectif 3)",
        type: "chapter",
      },
      {
        id: "pathology",
        label: "Anatomie Pathologique (Objectif 4)",
        type: "chapter",
        children: [
          {
            id: "granuloma",
            label: "1. Granulome tuberculoide",
            type: "section",
          },
          {
            id: "caseous-necrosis",
            label: "2. Necrose caseeuse",
            type: "section",
          },
        ],
      },
      {
        id: "clinical-study",
        label: "Etude Clinique (Objectif 6)",
        type: "chapter",
        children: [
          {
            id: "discovery",
            label: "1. Circonstances de decouverte",
            type: "section",
            children: [
              {
                id: "general-signs",
                label: "Signes generaux",
                type: "subsection",
              },
              {
                id: "respiratory-signs",
                label: "Signes respiratoires",
                type: "subsection",
              },
              {
                id: "incidental-discovery",
                label: "Decouverte fortuite",
                type: "subsection",
              },
            ],
          },
          {
            id: "clinical-exam",
            label: "2. Examen clinique",
            type: "section",
          },
          {
            id: "thoracic-imaging",
            label: "3. Imagerie thoracique",
            type: "section",
            children: [
              {
                id: "chest-xray",
                label: "Radiographie thoracique (F+P)",
                type: "subsection",
              },
              {
                id: "ct-scan",
                label: "Tomodensitometrie thoracique",
                type: "subsection",
              },
            ],
          },
          {
            id: "bacteriology-diagnosis",
            label: "4. Bacteriologie (Objectif 7 et 8)",
            type: "section",
            children: [
              {
                id: "samples",
                label: "Prelevements",
                type: "subsection",
              },
              {
                id: "identification-techniques",
                label: "Techniques d'identification",
                type: "subsection",
              },
            ],
          },
          {
            id: "other-exams",
            label: "5. Autres examens complementaires",
            type: "section",
          },
        ],
      },
      {
        id: "clinical-forms",
        label: "Formes Cliniques (Objectif 9)",
        type: "chapter",
        children: [
          {
            id: "radioclinical-forms",
            label: "1. Formes radio-cliniques",
            type: "section",
          },
          {
            id: "terrain-forms",
            label: "2. Formes selon le terrain",
            type: "section",
          },
        ],
      },
      {
        id: "differential-diagnosis",
        label: "Diagnostic Differentiel (Objectif 10)",
        type: "chapter",
        children: [
          {
            id: "radiological-dd",
            label: "1. Diagnostic differentiel radiologique",
            type: "section",
          },
          {
            id: "histological-dd",
            label: "2. Diagnostic differentiel histologique",
            type: "section",
          },
          {
            id: "bacteriological-dd",
            label: "3. Diagnostic differentiel bacteriologique",
            type: "section",
          },
        ],
      },
      {
        id: "treatment",
        label: "Traitement",
        type: "chapter",
        children: [
          {
            id: "curative-treatment",
            label: "A. Traitement Curatif (Objectif 11 et 13)",
            type: "section",
            children: [
              {
                id: "treatment-goals",
                label: "1. Buts du traitement",
                type: "subsection",
              },
              {
                id: "treatment-means",
                label: "2. Moyens",
                type: "subsection",
              },
              {
                id: "treatment-modalities",
                label: "3. Modalites du traitement",
                type: "subsection",
              },
            ],
          },
          {
            id: "preventive-treatment",
            label: "B. Traitement Preventif (Objectif 14)",
            type: "section",
            children: [
              {
                id: "bcg-vaccination",
                label: "1. Vaccination par le BCG",
                type: "subsection",
              },
              {
                id: "screening",
                label: "2. Depistage de la tuberculose",
                type: "subsection",
              },
              {
                id: "ltbi-treatment",
                label: "3. Traitement de l'ITL",
                type: "subsection",
              },
            ],
          },
        ],
      },
      {
        id: "evolution",
        label: "Evolution (Objectif 12)",
        type: "chapter",
        children: [
          {
            id: "cure",
            label: "1. Guerison",
            type: "section",
          },
          {
            id: "treatment-failure",
            label: "2. Echec du traitement",
            type: "section",
          },
          {
            id: "relapse",
            label: "3. Rechute",
            type: "section",
          },
        ],
      },
      {
        id: "conclusion",
        label: "Conclusion",
        type: "chapter",
      },
    ],
  },
];

// Helper function to get all node IDs for expanding
export function getAllNodeIds(nodes: TreeNode[]): string[] {
  const ids: string[] = [];
  const traverse = (items: TreeNode[]) => {
    for (const item of items) {
      ids.push(item.id);
      if (item.children) {
        traverse(item.children);
      }
    }
  };
  traverse(nodes);
  return ids;
}

// Helper to find a node by ID
export function findNodeById(
  nodes: TreeNode[],
  id: string
): TreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

// Helper to get breadcrumb path to a node
export function getBreadcrumbPath(
  nodes: TreeNode[],
  targetId: string,
  path: TreeNode[] = []
): TreeNode[] | null {
  for (const node of nodes) {
    const currentPath = [...path, node];
    if (node.id === targetId) {
      return currentPath;
    }
    if (node.children) {
      const result = getBreadcrumbPath(node.children, targetId, currentPath);
      if (result) return result;
    }
  }
  return null;
}

// Helper to get parent node IDs for a given section ID
export function getParentNodeIds(
  nodes: TreeNode[],
  targetId: string,
  parentIds: string[] = []
): string[] {
  for (const node of nodes) {
    if (node.id === targetId) {
      return parentIds;
    }
    if (node.children) {
      const result = getParentNodeIds(node.children, targetId, [
        ...parentIds,
        node.id,
      ]);
      if (
        result.length > 0 ||
        node.children.some((child) => child.id === targetId)
      ) {
        return result.length > 0 ? result : [...parentIds, node.id];
      }
    }
  }
  return [];
}
