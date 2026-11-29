// The original layout's sections (Find housing, Administration,
// Marketplace, Community), driven by the stage engine
// (docs/DECISIONS.md, 29 Nov 2026, round 4). The one rule: the student only
// sees what fits their current stage. Display only: the engine still sets
// the stage, the priorities and what's done.

import type { Task } from "../content/tasks.ts";
import type { Situation } from "./situation.ts";
import type { Plan } from "./stage-engine.ts";

export type Section = "housing" | "admin" | "market" | "community";

export const sectionTitles: Record<Section, string> = {
  housing: "Find housing",
  admin: "Administration",
  market: "Marketplace",
  community: "Community",
};

/** Sidebar and dashboard order. */
export const sectionOrder: Section[] = [
  "housing",
  "admin",
  "market",
  "community",
];

const marketTasks = new Set(["essentials_marketplace", "pass_on_items"]);

/** Which page a task belongs to. */
export function sectionOf(task: Task): Section {
  if (task.topic === "housing") return "housing";
  if (marketTasks.has(task.id)) return "market";
  // A phone number is an everyday admin step, not a community one.
  if (task.topic === "community" && task.id !== "phone_number")
    return "community";
  return "admin";
}

/** The stage's tasks (active first, in priority order, then done) for one section. */
export function sectionTasks(plan: Plan, section: Section): Task[] {
  return [...plan.priorities, ...plan.done].filter(
    (t) => sectionOf(t) === section,
  );
}

/** The sections to show for the student's current stage, in sidebar order. */
export function visibleSections(plan: Plan, s: Situation): Section[] {
  if (plan.stage === 0) return [];
  const has = (x: Section) => sectionTasks(plan, x).length > 0;
  return sectionOrder.filter((x) => {
    if (x === "housing") return s.accommodation !== "secured" || has(x);
    if (x === "admin") return has(x);
    if (x === "market") return plan.stage >= 3;
    // Community also shows earlier, to connect with students heading to Bordeaux.
    return plan.stage >= 3 || has(x);
  });
}

/** "Stage 3 of 5 · 2 of 9 done" for the sidebar. */
export function stageLine(plan: Plan): string {
  if (plan.stage === 0) return "Still applying";
  return `Stage ${plan.stage} of 5 · ${plan.progress.done} of ${plan.progress.total} done`;
}

/** Guide links to a page, for tasks whose content lives there. */
export const taskPlaces: Partial<
  Record<string, { place: Section; label: string }>
> = {
  housing_search: { place: "housing", label: "Open Find housing" },
  housing_documents: {
    place: "housing",
    label: "Open the rental file checklist",
  },
  housing_scams: { place: "housing", label: "See the signs of a housing scam" },
  housing_long_term: { place: "housing", label: "Open Find housing" },
  essentials_marketplace: { place: "market", label: "Open the Marketplace" },
  pass_on_items: { place: "market", label: "Open the Marketplace" },
  connect_incoming: { place: "community", label: "Open Community" },
  connect_travelling: { place: "community", label: "Open Community" },
  join_student_groups: { place: "community", label: "Open Community" },
  guide_newcomers: { place: "community", label: "Open Community" },
};
