import { format, startOfDay } from "date-fns";
import type { Task } from "../types";

export type CtaMode = "start" | "redo" | "completed";

/**
 * Resolves the navigation route for a given task based on its type and metadata.
 */
export function resolveTaskRoute(task: Task): string | null {
  switch (task.type) {
    case "questions":
      return task.metadata?.questionBankId
        ? `/qbank?bankId=${task.metadata.questionBankId}`
        : "/qbank";
    case "flashcards":
      return task.metadata?.deckId
        ? `/flashcards/${task.metadata.deckId}`
        : "/flashcards";
    case "video":
      return "/courses";
    case "focus-time":
      return "/courses";
    case "custom":
      return "/dashboard";
    default:
      return "/dashboard";
  }
}

/**
 * Determines the CTA mode based on task status and date.
 */
export function getCtaMode(task: Task): CtaMode {
  if (task.status === "completed") return "completed";
  const today = format(startOfDay(new Date()), "yyyy-MM-dd");
  if (task.date < today) return "redo";
  return "start";
}
