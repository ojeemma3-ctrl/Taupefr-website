// The step path shown in the sidebar (docs/DECISIONS.md, 29 Nov 2026,
// round 5): Admission → Find housing → Administration → Settling in →
// Community. Display only. The stage engine still sets the stage and the
// priorities; the steps are worked out from the same situation facts, so
// "Update my situation" always moves the student to their real place.
//
// Done steps show ✓ and stay open to look back. The current step is the
// first one that isn't done. Later steps are locked. A step is finished
// by a confirmed milestone, never by ticking tasks alone.

import type { Task } from "../content/tasks.ts";
import { journeyFor, type JourneyActionId } from "./journey.ts";
import type { Situation } from "./situation.ts";
import type { Plan } from "./stage-engine.ts";

export type StepId =
  | "admission"
  | "housing"
  | "admin"
  | "settling"
  | "community";

export type StepState = "done" | "current" | "locked";

export type Step = {
  id: StepId;
  title: string;
  /** One line on what's inside, shown on locked steps. */
  summary: string;
  icon: string;
  state: StepState;
};

const steps: Omit<Step, "state">[] = [
  {
    id: "admission",
    title: "Admission",
    summary: "Your offer from a school or university in Bordeaux.",
    icon: "✦",
  },
  {
    id: "housing",
    title: "Find housing",
    summary: "Where to look, your rental file and how to spot scams.",
    icon: "⌂",
  },
  {
    id: "admin",
    title: "Administration",
    summary: "Visa, travel, arrival and registration steps.",
    icon: "✓",
  },
  {
    id: "settling",
    title: "Settling in",
    summary:
      "Health cover, bank, transport, housing aid and the student marketplace.",
    icon: "▦",
  },
  {
    id: "community",
    title: "Community",
    summary: "Student groups, passing things on and helping newcomers.",
    icon: "◉",
  },
];

/** Whether the student's real situation already covers a step. */
function isDone(id: StepId, s: Situation): boolean {
  switch (id) {
    case "admission":
      return s.admission === "accepted";
    case "housing":
      return s.accommodation === "secured";
    case "admin":
      return s.location === "in_bordeaux" && s.firstDaysDone;
    case "settling":
      return s.location === "in_bordeaux" && s.settled;
    case "community":
      // The last step stays open: there's always someone new to help.
      return false;
  }
}

/** Every step with its state. The current step is the first one not done. */
export function stepsFor(s: Situation): Step[] {
  const current = steps.find((x) => !isDone(x.id, s))?.id ?? "community";
  return steps.map((x) => ({
    ...x,
    state: x.id === current ? "current" : isDone(x.id, s) ? "done" : "locked",
  }));
}

export const currentStep = (s: Situation): Step =>
  stepsFor(s).find((x) => x.state === "current")!;

export const stepTitle = (id: StepId) => steps.find((x) => x.id === id)!.title;

/** Which step a task belongs to. Housing stays in Find housing until a place is secured. */
export function stepOf(task: Task, s: Situation): StepId {
  if (task.group === "housing") return "housing";
  if (task.topic === "housing" && s.accommodation !== "secured")
    return "housing";
  if (task.group === 4) return "settling";
  if (task.group === 5) return "community";
  return "admin";
}

/** A step's tasks from the current plan: active first (priority order), then done. */
export function stepTasks(plan: Plan, s: Situation, id: StepId): Task[] {
  return [...plan.priorities, ...plan.done].filter((t) => stepOf(t, s) === id);
}

/** "This step: X of Y done". */
export function stepProgress(plan: Plan, s: Situation, id: StepId) {
  const list = stepTasks(plan, s, id);
  const doneIds = new Set(plan.done.map((t) => t.id));
  return {
    done: list.filter((t) => doneIds.has(t.id)).length,
    total: list.length,
  };
}

/**
 * The milestone question behind "I've done this step: unlock the next one".
 * Null when the step can only change through "Update my situation".
 */
export function unlockActionFor(
  id: StepId,
  s: Situation,
): JourneyActionId | null {
  switch (id) {
    case "housing":
      return "accommodation_secured";
    case "admin": {
      // The next milestone still open on the way to Bordeaux.
      const item = journeyFor(s).find(
        (m) =>
          !m.done &&
          m.action &&
          (m.id === "visa" ||
            m.id === "travel" ||
            m.id === "arrival" ||
            m.id === "first_days"),
      );
      return item?.action?.id ?? null;
    }
    case "settling":
      return "feel_settled";
    default:
      return null;
  }
}

/** Steps already done that come in the milestone list, for looking back. */
export function lookBack(id: StepId, s: Situation): string[] {
  const items = journeyFor(s).filter((m) => m.done);
  const pick: string[] = (
    {
      admission: ["admission"],
      housing: ["housing"],
      admin: ["visa", "travel", "arrival", "first_days"],
      settling: ["settled"],
      community: [],
    } as Record<StepId, string[]>
  )[id];
  return items.filter((m) => pick.includes(m.id)).map((m) => `${m.label} ✓`);
}

/** Guide links to a step page, for tasks whose content lives there. */
export const taskPlaces: Partial<
  Record<string, { place: StepId; label: string }>
> = {
  housing_search: { place: "housing", label: "Open Find housing" },
  housing_documents: {
    place: "housing",
    label: "Open the rental file checklist",
  },
  housing_scams: { place: "housing", label: "See the signs of a housing scam" },
  housing_long_term: { place: "housing", label: "Open Find housing" },
  essentials_marketplace: {
    place: "settling",
    label: "Open the student marketplace",
  },
  pass_on_items: { place: "community", label: "Open Community" },
  join_student_groups: { place: "community", label: "Open Community" },
  guide_newcomers: { place: "community", label: "Open Community" },
};
