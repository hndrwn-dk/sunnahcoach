import type { TimeId } from "./vocab";

/**
 * The part of the day an hour (0-23, the visitor's local time) falls in.
 * Washing and eating have no fixed hour, so they are never "now".
 */
export function timeOfDay(hour: number): TimeId {
  if (hour >= 4 && hour < 7) return "wake";
  if (hour >= 7 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "work";
  if (hour >= 16 && hour < 18) return "home";
  if (hour >= 18 && hour < 21) return "evening";
  return "sleep";
}
