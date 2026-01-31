/**
 * Content Schema Types for Medical Course Viewer
 * Defines the structure for rendering medical educational content
 */

export type ContentBlockType =
  | "heading1"
  | "heading2"
  | "heading3"
  | "heading4"
  | "paragraph"
  | "list"
  | "numbered-list"
  | "table"
  | "figure"
  | "note"
  | "warning"
  | "info"
  | "divider"
  | "html";

export interface BaseContentBlock {
  id: string;
  type: ContentBlockType;
}

export interface HeadingBlock extends BaseContentBlock {
  type: "heading1" | "heading2" | "heading3" | "heading4";
  content: string;
  anchor?: string;
}

export interface ParagraphBlock extends BaseContentBlock {
  type: "paragraph";
  content: string;
  emphasis?: boolean;
}

export interface ListItem {
  id: string;
  content: string;
  children?: ListItem[];
}

export interface ListBlock extends BaseContentBlock {
  type: "list" | "numbered-list";
  items: ListItem[];
  title?: string;
}

export interface TableCell {
  content: string;
  colspan?: number;
  rowspan?: number;
  isHeader?: boolean;
}

export interface TableRow {
  cells: TableCell[];
}

export interface TableBlock extends BaseContentBlock {
  type: "table";
  caption?: string;
  headers: string[];
  rows: TableRow[];
  tableId?: string;
}

export interface FigureBlock extends BaseContentBlock {
  type: "figure";
  src: string;
  alt: string;
  caption?: string;
  figureId?: string;
  width?: number | string;
}

export interface NoteBlock extends BaseContentBlock {
  type: "note" | "warning" | "info";
  title?: string;
  content: string;
}

export interface DividerBlock extends BaseContentBlock {
  type: "divider";
}

export interface HtmlBlock extends BaseContentBlock {
  type: "html";
  content: string;
}

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ListBlock
  | TableBlock
  | FigureBlock
  | NoteBlock
  | DividerBlock
  | HtmlBlock;

export interface CourseSection {
  id: string;
  title: string;
  anchor?: string;
  content: ContentBlock[];
  subsections?: CourseSection[];
}

export interface CourseArticle {
  id: string;
  courseId: string;
  title: string;
  subtitle?: string;
  validationNumber?: string;
  lastUpdated?: string;
  sections: CourseSection[];
  metadata?: {
    author?: string;
    source?: string;
    version?: string;
  };
}

/**
 * Reference types for interactive elements (figures, tables)
 */
export interface MediaReference {
  id: string;
  type: "figure" | "table";
  label: string;
}

/**
 * Parse inline references like [figure:1] or [table:2] from text
 */
export function parseMediaReferences(text: string): MediaReference[] {
  const regex = /\[(figure|table):(\w+)\]/g;
  const references: MediaReference[] = [];
  let match;

  while ((match = regex.exec(text)) !== null) {
    references.push({
      id: match[2],
      type: match[1] as "figure" | "table",
      label: `${match[1].charAt(0).toUpperCase() + match[1].slice(1)} ${match[2]}`,
    });
  }

  return references;
}

/**
 * Check if text contains media references
 */
export function hasMediaReferences(text: string): boolean {
  return /\[(figure|table):\w+\]/.test(text);
}
