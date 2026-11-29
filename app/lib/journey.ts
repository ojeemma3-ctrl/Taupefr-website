// "My journey": the student's milestones with their status, the one-tap
// actions for milestones that aren't done, and the summary shown after
// editing the situation (docs/DECISIONS.md, 29 Nov 2026, round 2).
// Every action still asks for confirmation; "Not yet" changes nothing.
// The stage engine itself is unchanged.

import { stageInfo, type MilestoneId } from "../content/tasks.ts";
import { asksTravel, type Situation } from "./situation.ts";
import { buildPlan, getStage } from "./stage-engine.ts";

export type JourneyActionId =
  | "visa_applied"
  | "visa_received"
  | "journey_booked"
  | "arrival"
  | "accommodation_temporary"
  | "accommodation_secured"
  | "first_days_done"
  | "feel_settled";

export type JourneyItem = {
  id:
    | "admission"
    | "visa"
    | "housing"
    | "travel"
    | "arrival"
    | "first_days"
    | "settled";
  label: string;
  status: string;
  done: boolean;
  action?: { id: JourneyActionId; label: string };
};

export function journeyFor(s: Situation): JourneyItem[] {
  if (s.admission === "applying")
    return [
      {
        id: "admission",
        label: "Admission",
        status: "Still applying",
        done: false,
      },
    ];
  const inBordeaux = s.location === "in_bordeaux";
  const items: JourneyItem[] = [
    { id: "admission", label: "Admission", status: "Accepted ✓", done: true },
  ];
  // Visa: hidden when not needed.
  if (s.visaNeeded === "not_sure")
    items.push({
      id: "visa",
      label: "Visa",
      status: "Not sure yet",
      done: false,
    });
  else if (s.visaNeeded === "yes")
    items.push(
      s.visaStatus === "received"
        ? { id: "visa", label: "Visa", status: "Received ✓", done: true }
        : s.visaStatus === "applied"
          ? {
              id: "visa",
              label: "Visa",
              status: "Waiting",
              done: false,
              action: { id: "visa_received", label: "I’ve got my visa" },
            }
          : {
              id: "visa",
              label: "Visa",
              status: "Not started",
              done: false,
              action: { id: "visa_applied", label: "I’ve applied" },
            },
    );
  items.push(
    s.accommodation === "secured"
      ? { id: "housing", label: "Housing", status: "Secured ✓", done: true }
      : {
          id: "housing",
          label: "Housing",
          status: s.accommodation === "temporary" ? "Temporary" : "None yet",
          done: false,
          action: {
            id: "accommodation_secured",
            label: "I’ve secured a place",
          },
        },
  );
  items.push(
    inBordeaux || s.travelBooked
      ? { id: "travel", label: "Travel", status: "Booked ✓", done: true }
      : {
          id: "travel",
          label: "Travel",
          status: "Not yet",
          done: false,
          // Same rule as the profile: only once the visa is sorted.
          action: asksTravel(s)
            ? { id: "journey_booked", label: "I’ve booked my travel" }
            : undefined,
        },
  );
  items.push(
    inBordeaux
      ? { id: "arrival", label: "Arrival", status: "Arrived ✓", done: true }
      : {
          id: "arrival",
          label: "Arrival",
          status: s.location === "in_france" ? "In France" : "Not yet",
          done: false,
          action: { id: "arrival", label: "I’ve arrived" },
        },
  );
  if (inBordeaux)
    items.push(
      s.firstDaysDone
        ? {
            id: "first_days",
            label: "First days",
            status: "Done ✓",
            done: true,
          }
        : {
            id: "first_days",
            label: "First days",
            status: "In progress",
            done: false,
            action: { id: "first_days_done", label: "My first days are done" },
          },
    );
  if (inBordeaux && s.firstDaysDone)
    items.push(
      s.settled
        ? { id: "settled", label: "Settled", status: "Yes ✓", done: true }
        : {
            id: "settled",
            label: "Settled",
            status: "Not yet",
            done: false,
            action: { id: "feel_settled", label: "I feel settled" },
          },
    );
  return items;
}

export type JourneyDialog = {
  question: string;
  choices: { label: string; milestone: MilestoneId }[];
};

/** The confirmation asked before an action changes anything. */
export function dialogFor(id: JourneyActionId, s: Situation): JourneyDialog {
  switch (id) {
    case "arrival":
      return {
        question: "Where are you now?",
        choices: [
          { label: "In Bordeaux", milestone: "arrived_bordeaux" },
          ...(s.location === "outside_france"
            ? [
                {
                  label: "In France, not Bordeaux yet",
                  milestone: "arrived_france" as const,
                },
              ]
            : []),
        ],
      };
    case "visa_applied":
      return yes("Have you submitted your visa application?", id);
    case "visa_received":
      return yes("Have you received your visa?", id);
    case "journey_booked":
      return yes("Have you booked your travel to Bordeaux?", id);
    case "accommodation_temporary":
      return yes("Have you found a temporary place to stay?", id);
    case "accommodation_secured":
      return yes("Have you secured a place to live?", id);
    case "first_days_done":
      return yes("Are your first days in Bordeaux done?", id);
    case "feel_settled":
      return yes("Do you feel settled in Bordeaux?", id);
  }
}
const yes = (question: string, milestone: MilestoneId): JourneyDialog => ({
  question,
  choices: [{ label: "Yes", milestone }],
});

/** The engine's arrival milestones are asked through the single "I've arrived" action. */
export function actionForMilestone(id: MilestoneId): JourneyActionId {
  if (id === "arrived_bordeaux" || id === "arrived_france") return "arrival";
  return id;
}

// ── Editing the situation ──

/** The live line in the edit panel. */
export function previewLine(s: Situation): string {
  const stage = getStage(s);
  if (stage === 0) return "Your plan: guidance for applying is coming later";
  const housing =
    s.accommodation === "none" ? " · housing moves to the top" : "";
  return `Your plan: Stage ${stage} · ${stageInfo[stage].title}${housing}`;
}

/** What changed after "Save changes", e.g. "You’re now in Stage 3 · 4 new tasks". */
export function changeSummary(
  before: Situation,
  after: Situation,
  done: ReadonlySet<string>,
): string {
  const same = (
    Object.keys({ ...before, ...after }) as (keyof Situation)[]
  ).every((k) => before[k] === after[k]);
  if (same) return "No changes. Your plan stays the same.";
  const from = getStage(before);
  const to = getStage(after);
  if (to === 0) return "Saved. Guidance for applying is coming later.";
  const old = new Set(buildPlan(before, done).priorities.map((t) => t.id));
  const fresh = buildPlan(after, done).priorities.filter(
    (t) => !old.has(t.id),
  ).length;
  const parts = [
    to !== from
      ? `You’re now in Stage ${to} · ${stageInfo[to].title}`
      : `You’re still in Stage ${to}`,
  ];
  if (fresh) parts.push(`${fresh} new task${fresh === 1 ? "" : "s"}`);
  if (after.accommodation === "none" && before.accommodation !== "none")
    parts.push("housing moves to the top");
  return parts.join(" · ");
}
