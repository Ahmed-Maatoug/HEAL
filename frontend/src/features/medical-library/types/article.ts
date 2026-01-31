/**
 * Medical Library Article Type Definitions
 * Defines the data structure for medical articles with support for
 * hierarchical sections, various content types, and metadata
 */

// Highlight color options
export type HighlightColor = "yellow" | "blue" | "green" | "pink";

// Content block types
export type ContentBlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "list"
  | "numbered-list"
  | "table"
  | "image"
  | "note"
  | "warning"
  | "info";

// Base content block interface
export interface BaseContentBlock {
  id: string;
  type: ContentBlockType;
}

// Paragraph block
export interface ParagraphBlock extends BaseContentBlock {
  type: "paragraph";
  content: string;
}

// Heading blocks
export interface HeadingBlock extends BaseContentBlock {
  type: "heading1" | "heading2" | "heading3";
  content: string;
}

// List item
export interface ListItem {
  id: string;
  content: string;
  children?: ListItem[];
}

// List block
export interface ListBlock extends BaseContentBlock {
  type: "list" | "numbered-list";
  items: ListItem[];
  title?: string;
}

// Table block
export interface TableBlock extends BaseContentBlock {
  type: "table";
  caption?: string;
  headers: string[];
  rows: {
    cells: { content: string }[];
  }[];
}

// Image block
export interface ImageBlock extends BaseContentBlock {
  type: "image";
  src: string;
  alt: string;
  caption?: string;
}

// Note/Warning/Info blocks
export interface NoteBlock extends BaseContentBlock {
  type: "note" | "warning" | "info";
  title?: string;
  content: string;
}

// Union of all content block types
export type ContentBlock =
  | ParagraphBlock
  | HeadingBlock
  | ListBlock
  | TableBlock
  | ImageBlock
  | NoteBlock;

// Article section (can have subsections)
export interface ArticleSection {
  id: string;
  title: string;
  content: ContentBlock[];
  subsections?: ArticleSection[];
}

// Complete article structure
export interface Article {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  lastUpdated: string;
  validationNumber?: string;
  metadata?: {
    authors?: string[];
    reviewedBy?: string[];
    version?: string;
  };
  sections: ArticleSection[];
}

// Highlight data structure
export interface Highlight {
  id: string;
  articleId: string;
  sectionId: string;
  text: string;
  color: HighlightColor;
  startOffset: number;
  endOffset: number;
  note?: string;
  createdAt: number;
  updatedAt: number;
}

// Reading session tracking
export interface ReadingSession {
  articleId: string;
  startTime: number;
  endTime?: number;
  sectionsRead: string[];
}

// Search match result
export interface SearchMatch {
  id: string;
  sectionId: string;
  text: string;
  context: string;
  position: number;
}

// Navigation outline item
export interface OutlineItem {
  id: string;
  title: string;
  level: 1 | 2 | 3;
  isRead: boolean;
  children?: OutlineItem[];
}
