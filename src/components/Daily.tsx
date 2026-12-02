"use client";

import { useSyncExternalStore } from "react";
import { dayKey, doneOn, streak } from "@/lib/progress";
import { getProgress, getServerProgress, subscribe, toggleToday } from "@/lib/progress-store";
import { CheckIcon, ChevronRight } from "./Icon";

/** Today's ticks and the running streak. Empty on the server and until hydrated. */
function useToday() {
  const progress = useSyncExternalStore(subscribe, getProgress, getServerProgress);
  const today = dayKey(new Date());
  return { done: doneOn(progress, today), streak: streak(progress, today) };
}

/** The big tick-off button on a practice page. */
export function DoneButton({ slug }: { slug: string }) {
  const { done } = useToday();
  const isDone = done.includes(slug);
  return (
    <button type="button" className="done-button" aria-pressed={isDone} onClick={() => toggleToday(slug)}>
      <span className="done-ring">
        <CheckIcon />
      </span>
      {isDone ? "Done today" : "Mark as done today"}
    </button>
  );
}

/** The end of a practice row: a tick once done today, otherwise the arrow. */
export function RowStatus({ slug }: { slug: string }) {
  const { done } = useToday();
  if (done.includes(slug)) {
    return (
      <span className="row-go row-done">
        <CheckIcon className="chevron" />
        <span className="sr-only">Done today</span>
      </span>
    );
  }
  return (
    <span className="row-go">
      <ChevronRight className="chevron" />
    </span>
  );
}

/** "Today" on a persona page: how many of its practices are ticked, and the streak. */
export function TodaySummary({ slugs }: { slugs: string[] }) {
  const { done, streak: days } = useToday();
  const count = slugs.filter((s) => done.includes(s)).length;
  const total = slugs.length;
  return (
    <section className="today" aria-label="Today">
      <div className="today-top">
        <span className="today-label">Today</span>
        {days > 0 && (
          <span className="today-streak">
            {days}-day streak
          </span>
        )}
      </div>
      <p className="today-count">
        <strong>{count}</strong> of {total} practices done
      </p>
      <div className="today-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count}>
        <span style={{ transform: `scaleX(${total > 0 ? count / total : 0})` }} />
      </div>
      <p className="today-note">Open a practice and mark it done. Your ticks stay on this device.</p>
    </section>
  );
}
