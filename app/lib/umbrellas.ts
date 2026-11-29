// Groups the current plan into topic umbrellas for the dashboard and the
// progress map (docs/DECISIONS.md, 29 Nov 2026). Display only: the stage
// engine still decides the stage, the priorities and what's done.

import { tasks, topics, type Task, type Topic } from "../content/tasks.ts";
import type { Situation, StageId } from "./situation.ts";
import type { Plan } from "./stage-engine.ts";

export type Umbrella = {
  topic: Topic;
  title: string;
  /** "Do first" tasks, then the rest. Ticked tasks keep their place (crossed out). */
  tasks: Task[];
  done: number;
  total: number;
  /** "✓ Done", "Secured" or "1 of 3". */
  status: string;
  /** The umbrella holding the student's next step. */
  current: boolean;
};

// A stable order, so a ticked task stays where it was and is crossed out.
const byPlace = (a: Task, b: Task) =>
  Number(!a.doFirst) - Number(!b.doFirst) ||
  tasks.indexOf(a) - tasks.indexOf(b);

export function umbrellasFor(plan: Plan, s: Situation): Umbrella[] {
  const next = plan.priorities[0];
  const secured = s.accommodation === "secured";
  const list: Umbrella[] = [];
  for (const { id, title } of topics) {
    const active = plan.priorities.filter((t) => t.topic === id);
    const done = plan.done.filter((t) => t.topic === id);
    const total = active.length + done.length;
    // Housing stays on the map once secured, even with nothing left to do.
    if (!total && !(id === "housing" && secured)) continue;
    const status =
      id === "housing" && secured && !active.length
        ? "Secured"
        : !active.length
          ? "✓ Done"
          : `${done.length} of ${total}`;
    list.push({
      topic: id,
      title,
      tasks: [...active, ...done].sort(byPlace),
      done: done.length,
      total,
      status,
      current: next?.topic === id,
    });
  }
  return list;
}

/** One line for the map. Future stages are never listed. */
export function stagesCompletedLine(stage: StageId): string {
  if (stage <= 1) return "You’re at the start of your journey";
  if (stage === 2) return "Stage 1 completed";
  return `Stages 1 to ${stage - 1} completed`;
}

/** The start of a task's "why", for one-line summaries: whole sentences, at least about 60 characters. */
export function oneLineWhy(task: Task): string {
  const sentences = task.why.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [task.why];
  let line = "";
  for (const s of sentences) {
    line = (line + " " + s.trim()).trim();
    if (line.length >= 60) break;
  }
  return line;
}
