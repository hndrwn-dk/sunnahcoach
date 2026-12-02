"use client";

import { useSyncExternalStore } from "react";
import { timeOfDay } from "@/lib/now";
import type { TimeId } from "@/lib/vocab";

const subscribe = () => () => {};

/** Marks the part of the day that matches the visitor's clock. Renders nothing on the server. */
export function NowBadge({ time }: { time: TimeId }) {
  const now = useSyncExternalStore<TimeId | null>(
    subscribe,
    () => timeOfDay(new Date().getHours()),
    () => null,
  );
  if (now !== time) return null;
  return <span className="now-badge">Now</span>;
}
