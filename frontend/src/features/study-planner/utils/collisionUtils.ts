import type { Task } from "../types";

// ============================================
// Time Conversion Utilities
// ============================================

/**
 * Convert time string (HH:mm) to minutes from midnight
 */
export const getTimeInMinutes = (timeStr: string): number => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + (minutes || 0);
};

/**
 * Convert minutes from midnight to time string (HH:mm)
 */
export const minutesToTimeStr = (minutes: number): string => {
  const clampedMinutes = Math.max(0, Math.min(minutes, 23 * 60 + 59));
  const hours = Math.floor(clampedMinutes / 60);
  const mins = clampedMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

// ============================================
// Collision Detection Utilities
// ============================================

/**
 * Check if a new task at given time/duration would overlap with existing tasks
 * @returns Array of overlapping tasks (empty if no collision)
 */
export const checkTimeCollision = (
  tasks: Task[],
  date: string,
  timeMinutes: number,
  durationMinutes: number,
  excludeTaskId?: string
): Task[] => {
  const newStart = timeMinutes;
  const newEnd = timeMinutes + durationMinutes;

  return tasks.filter((task) => {
    if (task.date !== date) return false;
    if (excludeTaskId && task.id === excludeTaskId) return false;

    const taskStart = getTimeInMinutes(task.time);
    const taskEnd = taskStart + (task.estimatedMinutes || 60);

    // Check overlap: newStart < taskEnd AND newEnd > taskStart
    return newStart < taskEnd && newEnd > taskStart;
  });
};

/**
 * Apply push collision logic - shifts tasks when a "leader" task is placed
 * The leader task takes priority; other tasks are pushed down (or up) to avoid overlap
 *
 * @param leaderTaskId - The task being placed (has priority)
 * @param targetDate - The date where the task is being placed
 * @param targetTimeMinutes - The time (in minutes from midnight) where task should go
 * @param pushDirection - Direction to push colliding tasks ("down" recommended for monthly view)
 * @param currentTasks - All current tasks
 * @returns Updated tasks array with adjusted positions
 */
export const applyPushCollision = (
  leaderTaskId: string,
  targetDate: string,
  targetTimeMinutes: number,
  pushDirection: "up" | "down",
  currentTasks: Task[]
): Task[] => {
  const leaderTask = currentTasks.find((t) => t.id === leaderTaskId);
  if (!leaderTask) return currentTasks;

  const leaderDuration = leaderTask.estimatedMinutes || 60;
  const leaderStart = targetTimeMinutes;
  const leaderEnd = targetTimeMinutes + leaderDuration;

  // Get all tasks for the target date except the leader
  const otherTasksOnDate = currentTasks
    .filter((t) => t.date === targetDate && t.id !== leaderTaskId)
    .map((t) => ({
      ...t,
      startMinutes: getTimeInMinutes(t.time),
      duration: t.estimatedMinutes || 60,
    }))
    .sort((a, b) => a.startMinutes - b.startMinutes);

  // Tasks not on the target date remain unchanged
  const tasksNotOnDate = currentTasks.filter(
    (t) => t.date !== targetDate && t.id !== leaderTaskId
  );

  // Leader task at its new position
  const updatedLeaderTask: Task = {
    ...leaderTask,
    date: targetDate,
    time: minutesToTimeStr(targetTimeMinutes),
  };

  // Track scheduled slots (leader occupies first slot)
  const scheduledSlots: Array<{ start: number; end: number; taskId: string }> = [
    { start: leaderStart, end: leaderEnd, taskId: leaderTaskId },
  ];

  const updatedOtherTasks: Task[] = [];

  for (const task of otherTasksOnDate) {
    const taskDuration = task.duration;
    let newStart = task.startMinutes;

    // Check if this task overlaps with any scheduled slot
    const hasOverlap = () =>
      scheduledSlots.some(
        (slot) => newStart < slot.end && newStart + taskDuration > slot.start
      );

    if (hasOverlap()) {
      if (pushDirection === "down") {
        // Push down: place after the leader's end
        newStart = leaderEnd;

        // Keep pushing if still overlapping with other scheduled tasks
        let iterations = 0;
        const maxIterations = 100; // Safety limit
        while (hasOverlap() && newStart + taskDuration <= 24 * 60 && iterations < maxIterations) {
          const blockingSlot = scheduledSlots.find(
            (slot) => newStart < slot.end && newStart + taskDuration > slot.start
          );
          if (blockingSlot) {
            newStart = blockingSlot.end;
          } else {
            break;
          }
          iterations++;
        }
      } else {
        // Push up: place before the leader's start
        newStart = leaderStart - taskDuration;

        let iterations = 0;
        const maxIterations = 100;
        while (hasOverlap() && newStart >= 0 && iterations < maxIterations) {
          const blockingSlot = scheduledSlots.find(
            (slot) => newStart < slot.end && newStart + taskDuration > slot.start
          );
          if (blockingSlot) {
            newStart = blockingSlot.start - taskDuration;
          } else {
            break;
          }
          iterations++;
        }
      }
    }

    // Clamp to valid time range (0 to max that fits before midnight)
    newStart = Math.max(0, Math.min(newStart, 24 * 60 - taskDuration));

    // Final overlap check - find first available gap if still overlapping
    if (hasOverlap()) {
      const sortedSlots = [...scheduledSlots].sort((a, b) => a.start - b.start);

      // Try after each slot
      for (const slot of sortedSlots) {
        const candidateStart = slot.end;
        if (candidateStart + taskDuration <= 24 * 60) {
          const wouldOverlap = scheduledSlots.some(
            (s) => candidateStart < s.end && candidateStart + taskDuration > s.start
          );
          if (!wouldOverlap) {
            newStart = candidateStart;
            break;
          }
        }
      }
    }

    // Add this task's slot to scheduled
    scheduledSlots.push({
      start: newStart,
      end: newStart + taskDuration,
      taskId: task.id,
    });

    // Remove helper properties and update task
    const { startMinutes: _sm, duration: _d, ...originalTask } = task;
    updatedOtherTasks.push({
      ...originalTask,
      time: minutesToTimeStr(newStart),
    } as Task);
  }

  return [...tasksNotOnDate, updatedLeaderTask, ...updatedOtherTasks];
};

/**
 * Format time slot for display (e.g., "9:00 AM - 10:00 AM")
 */
export const formatTimeSlot = (task: Task): string => {
  const startMinutes = getTimeInMinutes(task.time);
  const endMinutes = startMinutes + (task.estimatedMinutes || 60);

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
  };

  return `${formatMins(startMinutes)} - ${formatMins(endMinutes)}`;
};
