import { baseApi } from "./baseApi";

// GraphQL endpoint (not under /v1)
const GRAPHQL_URL =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "") + "/graphql";

// ============================================
// TYPES
// ============================================

export type MindMapOwnerType = "ADMIN" | "USER";

export interface MindMap {
  id: string;
  dayNumber: number;
  certificationSlug: string;
  objectiveSlug: string;
  title: string;
  titleFr?: string;
  description?: string;
  templateData: MindMapTemplateData;
  ownerType: MindMapOwnerType;
  ownerId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
  userOverlay?: UserMindMapOverlay;
}

export interface UserMindMapOverlay {
  id: string;
  overlayData?: Record<string, unknown>;
  nodePositions?: Record<string, { x: number; y: number }>;
  customNotes?: Record<string, string>;
  lastEditedAt: string;
}

export interface MindMapFavorite {
  id: string;
  mindMap: MindMap;
  createdAt: string;
}

// React Flow compatible types
export interface MindMapPosition {
  x: number;
  y: number;
}

export interface MindMapNodeData {
  label: string;
  labelFr?: string;
  color?: string;
  shape?: "rectangle" | "ellipse" | "diamond";
  icon?: string;
  content?: string;
  userNote?: string;
}

export interface MindMapNode {
  id: string;
  type: string;
  position: MindMapPosition;
  data: MindMapNodeData;
}

export interface MindMapEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: string;
  animated?: boolean;
}

export interface MindMapViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface MindMapTemplateData {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  viewport?: MindMapViewport;
}

// Constellation navigation types
export interface ConstellationObjective {
  slug: string;
  name: string;
  hasMindMap: boolean;
  mindMapId?: string;
}

export interface ConstellationCertification {
  slug: string;
  name: string;
  color: string;
  objectives: ConstellationObjective[];
}

export interface ConstellationDay {
  id: number;
  label: string;
  certifications: ConstellationCertification[];
}

// Input types
export interface GetMindMapByObjectiveInput {
  dayNumber: number;
  certificationSlug: string;
  objectiveSlug: string;
}

export interface SaveMindMapOverlayInput {
  mindMapId: string;
  overlayData?: Record<string, unknown>;
  nodePositions?: Record<string, { x: number; y: number }>;
  customNotes?: Record<string, string>;
}

export interface CreateMindMapInput {
  dayNumber: number;
  certificationSlug: string;
  objectiveSlug: string;
  title: string;
  titleFr?: string;
  templateData: MindMapTemplateData;
}

// ============================================
// GRAPHQL QUERIES
// ============================================

const GET_CONSTELLATION_DATA = `
  query GetConstellationData {
    getConstellationData {
      id
      label
      certifications {
        slug
        name
        color
        objectives {
          slug
          name
          hasMindMap
          mindMapId
        }
      }
    }
  }
`;

const GET_MIND_MAP = `
  query GetMindMap($id: ID!) {
    getMindMap(id: $id) {
      id
      dayNumber
      certificationSlug
      objectiveSlug
      title
      titleFr
      description
      templateData
      ownerType
      ownerId
      isActive
      createdAt
      updatedAt
      isFavorite
      userOverlay {
        id
        overlayData
        nodePositions
        customNotes
        lastEditedAt
      }
    }
  }
`;

const GET_MIND_MAP_BY_OBJECTIVE = `
  query GetMindMapByObjective($input: GetMindMapByObjectiveInput!) {
    getMindMapByObjective(input: $input) {
      id
      dayNumber
      certificationSlug
      objectiveSlug
      title
      titleFr
      description
      templateData
      ownerType
      ownerId
      isActive
      createdAt
      updatedAt
      isFavorite
      userOverlay {
        id
        overlayData
        nodePositions
        customNotes
        lastEditedAt
      }
    }
  }
`;

const GET_MY_MIND_MAPS = `
  query GetMyMindMaps {
    getMyMindMaps {
      id
      dayNumber
      certificationSlug
      objectiveSlug
      title
      titleFr
      description
      templateData
      ownerType
      ownerId
      isActive
      createdAt
      updatedAt
      isFavorite
    }
  }
`;

const GET_FAVORITE_MIND_MAPS = `
  query GetFavoriteMindMaps {
    getFavoriteMindMaps {
      id
      mindMap {
        id
        dayNumber
        certificationSlug
        objectiveSlug
        title
        titleFr
        description
        ownerType
        isActive
        createdAt
        updatedAt
        isFavorite
      }
      createdAt
    }
  }
`;

const CREATE_MIND_MAP = `
  mutation CreateMindMap($input: CreateMindMapInput!) {
    createMindMap(input: $input) {
      id
      dayNumber
      certificationSlug
      objectiveSlug
      title
      titleFr
      templateData
      ownerType
      ownerId
      isActive
      createdAt
      updatedAt
      isFavorite
    }
  }
`;

const UPDATE_MIND_MAP_TEMPLATE = `
  mutation UpdateMindMapTemplate($id: ID!, $templateData: JSON!) {
    updateMindMapTemplate(id: $id, templateData: $templateData) {
      id
      templateData
      updatedAt
    }
  }
`;

const DELETE_MIND_MAP = `
  mutation DeleteMindMap($id: ID!) {
    deleteMindMap(id: $id)
  }
`;

const SAVE_MIND_MAP_OVERLAY = `
  mutation SaveMindMapOverlay($input: SaveMindMapOverlayInput!) {
    saveMindMapOverlay(input: $input) {
      id
      overlayData
      nodePositions
      customNotes
      lastEditedAt
    }
  }
`;

const RESET_MIND_MAP_OVERLAY = `
  mutation ResetMindMapOverlay($mindMapId: ID!) {
    resetMindMapOverlay(mindMapId: $mindMapId)
  }
`;

const TOGGLE_MIND_MAP_FAVORITE = `
  mutation ToggleMindMapFavorite($mindMapId: ID!) {
    toggleMindMapFavorite(mindMapId: $mindMapId)
  }
`;

// ============================================
// API ENDPOINTS
// ============================================

export const mindMapApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get constellation navigation data (cached 10 min - rarely changes)
    getConstellationData: builder.query<ConstellationDay[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_CONSTELLATION_DATA,
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { getConstellationData: ConstellationDay[] };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data?.getConstellationData || [] };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      providesTags: ["Constellation"],
      keepUnusedDataFor: 600, // 10 minutes
    }),

    // Get mind map by ID
    getMindMap: builder.query<MindMap | null, string>({
      async queryFn(id, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_MIND_MAP,
              variables: { id },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { getMindMap: MindMap | null };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          // Parse templateData if it's a string
          const mindMap = response.data?.getMindMap;
          if (mindMap && typeof mindMap.templateData === "string") {
            mindMap.templateData = JSON.parse(mindMap.templateData);
          }

          return { data: mindMap || null };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      providesTags: (result, _error, id) =>
        result ? [{ type: "MindMap" as const, id }] : ["MindMap"],
    }),

    // Get mind map by objective slug coordinates
    getMindMapByObjective: builder.query<MindMap | null, GetMindMapByObjectiveInput>({
      async queryFn(input, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_MIND_MAP_BY_OBJECTIVE,
              variables: { input },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { getMindMapByObjective: MindMap | null };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          // Parse templateData if it's a string
          const mindMap = response.data?.getMindMapByObjective;
          if (mindMap && typeof mindMap.templateData === "string") {
            mindMap.templateData = JSON.parse(mindMap.templateData);
          }

          return { data: mindMap || null };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      providesTags: ["MindMap"],
    }),

    // Get user's personal mind maps
    getMyMindMaps: builder.query<MindMap[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_MY_MIND_MAPS,
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { getMyMindMaps: MindMap[] };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data?.getMyMindMaps || [] };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      providesTags: ["MyMindMaps"],
    }),

    // Get user's favorite mind maps
    getFavoriteMindMaps: builder.query<MindMapFavorite[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_FAVORITE_MIND_MAPS,
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { getFavoriteMindMaps: MindMapFavorite[] };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data?.getFavoriteMindMaps || [] };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      providesTags: ["MindMapFavorites"],
    }),

    // Create a new mind map
    createMindMap: builder.mutation<MindMap, CreateMindMapInput>({
      async queryFn(input, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: CREATE_MIND_MAP,
              variables: { input },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { createMindMap: MindMap };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data!.createMindMap };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      invalidatesTags: ["MyMindMaps", "Constellation"],
    }),

    // Update mind map template data
    updateMindMapTemplate: builder.mutation<
      MindMap,
      { id: string; templateData: MindMapTemplateData }
    >({
      async queryFn({ id, templateData }, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: UPDATE_MIND_MAP_TEMPLATE,
              variables: { id, templateData },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { updateMindMapTemplate: MindMap };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data!.updateMindMapTemplate };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      invalidatesTags: (_result, _error, { id }) => [{ type: "MindMap", id }],
    }),

    // Delete a mind map
    deleteMindMap: builder.mutation<boolean, string>({
      async queryFn(id, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: DELETE_MIND_MAP,
              variables: { id },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { deleteMindMap: boolean };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data?.deleteMindMap || false };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      invalidatesTags: ["MyMindMaps", "Constellation", "MindMapFavorites"],
    }),

    // Save user's overlay on a mind map
    saveMindMapOverlay: builder.mutation<UserMindMapOverlay, SaveMindMapOverlayInput>({
      async queryFn(input, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: SAVE_MIND_MAP_OVERLAY,
              variables: { input },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { saveMindMapOverlay: UserMindMapOverlay };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data!.saveMindMapOverlay };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      invalidatesTags: (_result, _error, { mindMapId }) => [{ type: "MindMap", id: mindMapId }],
    }),

    // Reset user's overlay (restore to template)
    resetMindMapOverlay: builder.mutation<boolean, string>({
      async queryFn(mindMapId, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: RESET_MIND_MAP_OVERLAY,
              variables: { mindMapId },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { resetMindMapOverlay: boolean };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data?.resetMindMapOverlay || false };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      invalidatesTags: (_result, _error, mindMapId) => [{ type: "MindMap", id: mindMapId }],
    }),

    // Toggle mind map favorite status
    toggleMindMapFavorite: builder.mutation<boolean, string>({
      async queryFn(mindMapId, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: TOGGLE_MIND_MAP_FAVORITE,
              variables: { mindMapId },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as {
            data?: { toggleMindMapFavorite: boolean };
            errors?: Array<{ message: string }>;
          };

          if (response.errors?.length) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: response.errors[0].message,
              },
            };
          }

          return { data: response.data?.toggleMindMapFavorite || false };
        } catch (error) {
          return {
            error: {
              status: "FETCH_ERROR",
              error: String(error),
            },
          };
        }
      },
      invalidatesTags: (_result, _error, mindMapId) => [
        { type: "MindMap", id: mindMapId },
        "MindMapFavorites",
      ],
    }),
  }),
});

// Export hooks
export const {
  useGetConstellationDataQuery,
  useGetMindMapQuery,
  useGetMindMapByObjectiveQuery,
  useGetMyMindMapsQuery,
  useGetFavoriteMindMapsQuery,
  useCreateMindMapMutation,
  useUpdateMindMapTemplateMutation,
  useDeleteMindMapMutation,
  useSaveMindMapOverlayMutation,
  useResetMindMapOverlayMutation,
  useToggleMindMapFavoriteMutation,
} = mindMapApi;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Merge template data with user overlay
 * Returns a new MindMapTemplateData with user customizations applied
 */
export function mergeMindMapData(
  template: MindMapTemplateData,
  overlay?: UserMindMapOverlay | null
): MindMapTemplateData {
  if (!overlay) return template;

  const mergedNodes = template.nodes.map((node) => {
    const customPosition = overlay.nodePositions?.[node.id];
    const customNote = overlay.customNotes?.[node.id];

    return {
      ...node,
      position: customPosition || node.position,
      data: {
        ...node.data,
        userNote: customNote || node.data.userNote,
      },
    };
  });

  return {
    ...template,
    nodes: mergedNodes,
  };
}

/**
 * Extract changes from current state vs template
 * Returns the overlay data to save
 */
export function extractOverlayChanges(
  template: MindMapTemplateData,
  current: MindMapTemplateData
): {
  nodePositions: Record<string, { x: number; y: number }>;
  customNotes: Record<string, string>;
} {
  const nodePositions: Record<string, { x: number; y: number }> = {};
  const customNotes: Record<string, string> = {};

  current.nodes.forEach((node) => {
    const templateNode = template.nodes.find((n) => n.id === node.id);
    if (!templateNode) return;

    // Check if position changed
    if (
      node.position.x !== templateNode.position.x ||
      node.position.y !== templateNode.position.y
    ) {
      nodePositions[node.id] = { x: node.position.x, y: node.position.y };
    }

    // Check if user note changed
    if (node.data.userNote && node.data.userNote !== templateNode.data.userNote) {
      customNotes[node.id] = node.data.userNote;
    }
  });

  return { nodePositions, customNotes };
}

// Certification colors for constellation display
export const CERTIFICATION_COLORS: Record<string, string> = {
  "cardiologie-ccv": "#ef4444", // Red
  "pneumologie": "#3b82f6", // Blue
  "nephrologie": "#8b5cf6", // Purple
  "neurologie": "#f59e0b", // Amber
  "gastro-enterologie": "#22c55e", // Green
  "endocrinologie": "#ec4899", // Pink
  "rhumatologie": "#14b8a6", // Teal
  "dermatologie": "#f97316", // Orange
  "pediatrie": "#06b6d4", // Cyan
  "gynecologie-obstetrique": "#d946ef", // Fuchsia
  "urologie": "#84cc16", // Lime
  "hematologie": "#dc2626", // Red-600
  "maladies-infectieuses": "#16a34a", // Green-600
  "ophtalmologie": "#2563eb", // Blue-600
  "orl": "#7c3aed", // Violet
  "psychiatrie": "#0891b2", // Cyan-600
};
