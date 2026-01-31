// Types for Course 2 - AVC Course Content

export interface NavItem {
  id: string;
  title: string;
  level: number; // 0 = chapter, 1 = section, 2 = subsection
  children?: NavItem[];
}

export interface Figure {
  id: string;
  number: string;
  caption: string;
  description?: string;
}

export interface TableData {
  id: string;
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ContentSection {
  id: string;
  title: string;
  level?: number;
}
