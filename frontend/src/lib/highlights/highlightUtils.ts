/**
 * Highlight DOM Manipulation Utilities
 *
 * Provides functions for applying and removing text highlights in the DOM
 * using TreeWalker and Range APIs for precise text positioning.
 */

export type HighlightColor = "yellow" | "green" | "cyan" | "pink" | "orange";

// Color mapping matching HighlightPopover.tsx
export const HIGHLIGHT_COLOR_MAP: Record<HighlightColor, string> = {
  yellow: "#FFEB3B",
  green: "#A5D6A7",
  cyan: "#80DEEA",
  pink: "#F48FB1",
  orange: "#FFCC80",
};

/**
 * Finds the text node and local offset for a given character offset within a container.
 * Uses TreeWalker to iterate through all text nodes.
 *
 * @param container - The container element to search within
 * @param targetOffset - The character offset from the start of the container
 * @returns The text node and local offset, or null if not found
 */
export function findTextNodeAtOffset(
  container: Element,
  targetOffset: number
): { node: Text; offset: number } | null {
  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    null
  );

  let currentOffset = 0;
  let node: Text | null;

  while ((node = walker.nextNode() as Text | null)) {
    const nodeLength = node.textContent?.length || 0;

    // Check if target offset falls within this node
    if (currentOffset + nodeLength >= targetOffset) {
      return {
        node,
        offset: targetOffset - currentOffset,
      };
    }

    currentOffset += nodeLength;
  }

  return null;
}

/**
 * Creates a Range object from start and end offsets within a section element.
 *
 * @param sectionElement - The section element containing the text
 * @param startOffset - Start character offset
 * @param endOffset - End character offset
 * @returns A Range object or null if positions cannot be found
 */
export function createRangeFromOffsets(
  sectionElement: Element,
  startOffset: number,
  endOffset: number
): Range | null {
  const startPos = findTextNodeAtOffset(sectionElement, startOffset);
  const endPos = findTextNodeAtOffset(sectionElement, endOffset);

  if (!startPos || !endPos) {
    console.warn(
      `[Highlights] Could not find text positions for offsets ${startOffset}-${endOffset}`
    );
    return null;
  }

  try {
    const range = document.createRange();
    range.setStart(startPos.node, startPos.offset);
    range.setEnd(endPos.node, endPos.offset);
    return range;
  } catch (error) {
    console.warn("[Highlights] Failed to create range:", error);
    return null;
  }
}

/**
 * Applies a highlight mark to a Range.
 *
 * IMPORTANT: Only uses surroundContents() which requires the range to be
 * within a single text node or simple element. Complex selections spanning
 * multiple elements will fail gracefully and return null.
 *
 * @param range - The Range to highlight
 * @param color - The highlight color
 * @param highlightId - Unique ID for the highlight (for later removal)
 * @returns The created mark element, or null on failure
 */
export function applyHighlightMark(
  range: Range,
  color: HighlightColor,
  highlightId: string
): HTMLElement | null {
  try {
    // Check if range spans multiple elements - surroundContents will fail
    if (range.startContainer !== range.endContainer) {
      // For text nodes in same parent, surroundContents should work
      const startParent = range.startContainer.parentElement;
      const endParent = range.endContainer.parentElement;
      if (startParent !== endParent) {
        // Complex selection spanning multiple elements - skip to avoid DOM corruption
        console.warn(
          `[Highlights] Skipping complex selection spanning multiple elements for highlight ${highlightId}`
        );
        return null;
      }
    }

    const mark = document.createElement("mark");
    mark.style.backgroundColor = HIGHLIGHT_COLOR_MAP[color] || HIGHLIGHT_COLOR_MAP.yellow;
    mark.style.padding = "2px 0";
    mark.style.borderRadius = "2px";
    mark.className = "user-highlight";
    mark.setAttribute("data-highlight-id", highlightId);

    range.surroundContents(mark);
    return mark;
  } catch (error) {
    console.warn("[Highlights] Failed to apply highlight mark:", error);
    return null;
  }
}

/**
 * Removes a highlight by its ID.
 * Unwraps the mark element and preserves its text content.
 *
 * @param highlightId - The highlight ID to remove
 */
export function removeHighlightById(highlightId: string): void {
  const mark = document.querySelector(`[data-highlight-id="${highlightId}"]`);
  if (!mark) return;

  const parent = mark.parentNode;
  if (!parent) return;

  // Replace mark with its text content
  const textNode = document.createTextNode(mark.textContent || "");
  parent.replaceChild(textNode, mark);

  // Normalize to merge adjacent text nodes
  parent.normalize();
}

/**
 * Clears all highlights within a container (or entire document if no container).
 *
 * @param container - Optional container to scope the removal
 */
export function clearAllHighlights(container?: Element | null): void {
  const root = container || document;
  const marks = root.querySelectorAll(".user-highlight[data-highlight-id]");

  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (parent) {
      const textNode = document.createTextNode(mark.textContent || "");
      parent.replaceChild(textNode, mark);
      parent.normalize();
    }
  });
}

/**
 * Groups an array of items by a key.
 *
 * @param items - Array of items to group
 * @param key - Key to group by
 * @returns Object with keys as group values and values as arrays of items
 */
export function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {
  return items.reduce(
    (result, item) => {
      const groupKey = String(item[key]);
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    },
    {} as Record<string, T[]>
  );
}

/**
 * Calculates the global character offset of a position within a container element.
 * This counts all characters from the start of the container to the given position.
 *
 * @param container - The container element
 * @param targetNode - The text node containing the position
 * @param localOffset - The offset within the target node
 * @returns The global character offset from the start of the container
 */
export function getGlobalOffset(
  container: Element,
  targetNode: Node,
  localOffset: number
): number {
  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    null
  );

  let globalOffset = 0;
  let node: Text | null;

  while ((node = walker.nextNode() as Text | null)) {
    if (node === targetNode) {
      return globalOffset + localOffset;
    }
    globalOffset += node.textContent?.length || 0;
  }

  // Fallback: return the local offset if node not found
  return localOffset;
}

/**
 * Finds the closest section element (with an id) containing the given node.
 * Walks up the DOM tree to find a section or element with an id attribute.
 *
 * @param node - The starting node
 * @param containerRef - Optional container to stop the search
 * @returns The section element and its id, or null if not found
 */
export function findContainingSection(
  node: Node,
  containerRef?: Element | null
): { element: Element; id: string } | null {
  let current: Node | null = node;

  while (current && current !== containerRef && current !== document.body) {
    if (current.nodeType === Node.ELEMENT_NODE) {
      const element = current as Element;
      // Look for section elements or any element with an id that looks like a section
      if (
        element.tagName === "SECTION" ||
        (element.id && element.hasAttribute("id"))
      ) {
        // Prefer actual content sections, not generic containers
        const id = element.id;
        if (id && !id.startsWith("__") && id !== "content") {
          return { element, id };
        }
      }
    }
    current = current.parentNode;
  }

  return null;
}
