/**
 * Time Formatting Utilities for QCM Timer Display
 * Provides consistent time formatting across the application
 */

/**
 * Formats seconds into a human-readable time string
 * @param seconds - The number of seconds to format
 * @returns Formatted time string (e.g., "1h 23m 45s", "23m 45s", "45s")
 */
export function formatTime(seconds: number): string {
  if (seconds < 0) seconds = 0;

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${h}h ${m}m ${s}s`;
  }
  if (m > 0) {
    return `${m}m ${s}s`;
  }
  return `${s}s`;
}

/**
 * Formats seconds into a compact time string for display
 * @param seconds - The number of seconds to format
 * @returns Compact formatted time string (e.g., "1:23:45", "23:45", "0:45")
 */
export function formatTimeCompact(seconds: number): string {
  if (seconds < 0) seconds = 0;

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Formats minutes into a readable duration
 * @param minutes - The number of minutes
 * @returns Formatted duration (e.g., "2h 30m", "45m")
 */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}min`;
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (mins === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${mins}min`;
}

/**
 * Converts minutes to seconds
 * @param minutes - The number of minutes
 * @returns The equivalent number of seconds
 */
export function minutesToSeconds(minutes: number): number {
  return minutes * 60;
}

/**
 * Converts seconds to minutes (rounded down)
 * @param seconds - The number of seconds
 * @returns The equivalent number of minutes
 */
export function secondsToMinutes(seconds: number): number {
  return Math.floor(seconds / 60);
}

/**
 * Check if remaining time is low (< 10 minutes)
 * @param seconds - Remaining seconds
 * @returns True if time is running low
 */
export function isTimeLow(seconds: number): boolean {
  return seconds < 600; // Less than 10 minutes
}

/**
 * Check if remaining time is critical (< 5 minutes)
 * @param seconds - Remaining seconds
 * @returns True if time is critical
 */
export function isTimeCritical(seconds: number): boolean {
  return seconds < 300; // Less than 5 minutes
}

/**
 * Calculate remaining time from elapsed and limit
 * @param elapsedSeconds - Time already spent
 * @param limitMinutes - Total time limit in minutes
 * @returns Remaining seconds (0 if exceeded)
 */
export function calculateRemainingTime(elapsedSeconds: number, limitMinutes: number): number {
  const totalSeconds = limitMinutes * 60;
  const remaining = totalSeconds - elapsedSeconds;
  return Math.max(0, remaining);
}
