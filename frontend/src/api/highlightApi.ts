import { graphqlFetch } from "@/lib/apollo/client";
import type { HighlightColor } from "@/store/slices/highlightSlice";

export interface Highlight {
  id: string;
  userId?: string;
  certificationSlug: string;
  objectiveSlug: string;
  courseId?: string;
  sectionId: string;
  text: string;
  startOffset: number;
  endOffset: number;
  color: HighlightColor;
  note?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateHighlightInput {
  certificationSlug: string;
  objectiveSlug: string;
  courseId?: string;
  sectionId: string;
  text: string;
  startOffset: number;
  endOffset: number;
  color: HighlightColor;
  note?: string;
}

export interface UpdateHighlightInput {
  color?: HighlightColor;
  note?: string;
}

// GraphQL Queries
const GET_HIGHLIGHTS_BY_COURSE = `
  query GetHighlightsByCourse($certificationSlug: String!, $objectiveSlug: String!) {
    highlightsByCourse(certificationSlug: $certificationSlug, objectiveSlug: $objectiveSlug) {
      id
      certificationSlug
      objectiveSlug
      courseId
      sectionId
      text
      startOffset
      endOffset
      color
      note
      createdAt
      updatedAt
    }
  }
`;

// GraphQL Mutations
const CREATE_HIGHLIGHT = `
  mutation CreateHighlight($input: CreateHighlightInput!) {
    createHighlight(input: $input) {
      id
      certificationSlug
      objectiveSlug
      courseId
      sectionId
      text
      startOffset
      endOffset
      color
      note
      createdAt
      updatedAt
    }
  }
`;

const UPDATE_HIGHLIGHT = `
  mutation UpdateHighlight($id: ID!, $input: UpdateHighlightInput!) {
    updateHighlight(id: $id, input: $input) {
      id
      color
      note
      updatedAt
    }
  }
`;

const DELETE_HIGHLIGHT = `
  mutation DeleteHighlight($id: ID!) {
    deleteHighlight(id: $id)
  }
`;

// API Functions
export const highlightApi = {
  /**
   * Fetch all highlights for a specific course
   */
  async getHighlightsByCourse(
    certificationSlug: string,
    objectiveSlug: string
  ): Promise<Highlight[]> {
    const data = await graphqlFetch<{ highlightsByCourse: Highlight[] }>(
      GET_HIGHLIGHTS_BY_COURSE,
      { certificationSlug, objectiveSlug }
    );

    return data.highlightsByCourse.map((h) => ({
      ...h,
      color: h.color.toLowerCase() as HighlightColor,
    }));
  },

  /**
   * Create a new highlight
   */
  async createHighlight(input: CreateHighlightInput): Promise<Highlight> {
    const data = await graphqlFetch<{ createHighlight: Highlight }>(
      CREATE_HIGHLIGHT,
      { input: { ...input, color: input.color.toUpperCase() } }
    );

    return {
      ...data.createHighlight,
      color: data.createHighlight.color.toLowerCase() as HighlightColor,
    };
  },

  /**
   * Update a highlight's color and/or note
   */
  async updateHighlight(
    id: string,
    input: UpdateHighlightInput
  ): Promise<Highlight> {
    const data = await graphqlFetch<{ updateHighlight: Highlight }>(
      UPDATE_HIGHLIGHT,
      {
        id,
        input: input.color
          ? { ...input, color: input.color.toUpperCase() }
          : input,
      }
    );

    return {
      ...data.updateHighlight,
      color: data.updateHighlight.color.toLowerCase() as HighlightColor,
    };
  },

  /**
   * Delete a highlight
   */
  async deleteHighlight(id: string): Promise<boolean> {
    const data = await graphqlFetch<{ deleteHighlight: boolean }>(
      DELETE_HIGHLIGHT,
      { id }
    );

    return data.deleteHighlight;
  },
};
