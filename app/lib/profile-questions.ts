// The situation questions (docs/PRODUCT_PLAN.md §4 and docs/DECISIONS.md),
// kept apart from the screen so the rules can be tested.

import { asksTravel, displayName, type Situation } from "./situation.ts";

export type Choice = { label: string; value: string | boolean };
export type Question = {
  id: string;
  field: keyof Situation;
  title: string;
  help?: string;
  show: (d: Situation) => boolean;
  options: Choice[];
};

export const questions: Question[] = [
  {
    id: "location",
    field: "location",
    title: "Where are you right now?",
    show: () => true,
    options: [
      { label: "Outside France", value: "outside_france" },
      { label: "In France, but not in Bordeaux yet", value: "in_france" },
      { label: "In Bordeaux", value: "in_bordeaux" },
    ],
  },
  {
    id: "bordeaux_time",
    field: "firstDaysDone",
    title: "How long have you been in Bordeaux?",
    show: (d) => d.location === "in_bordeaux",
    options: [
      { label: "Just arrived (first few weeks)", value: false },
      { label: "I’ve been here a while", value: true },
    ],
  },
  {
    id: "admission",
    field: "admission",
    title: "Have you been accepted by a school or university in Bordeaux?",
    show: () => true,
    options: [
      { label: "Yes, I’ve been accepted", value: "accepted" },
      { label: "Not yet, I’m still applying", value: "applying" },
    ],
  },
  {
    id: "visa_needed",
    field: "visaNeeded",
    title: "Do you need a visa to study in France?",
    help: "It depends on your nationality. If you’re not sure, TaupeFR will show you where to check.",
    show: (d) => d.admission === "accepted",
    options: [
      { label: "Yes", value: "yes" },
      { label: "No (for example EU, EEA or Swiss citizens)", value: "no" },
      { label: "I’m not sure", value: "not_sure" },
    ],
  },
  {
    id: "visa_status",
    field: "visaStatus",
    title: "Where are you with your visa?",
    show: (d) => d.admission === "accepted" && d.visaNeeded === "yes",
    options: [
      { label: "I haven’t started", value: "not_started" },
      { label: "I’ve applied and I’m waiting", value: "applied" },
      { label: "I have my visa", value: "received" },
    ],
  },
  {
    id: "travel",
    field: "travelBooked",
    title: "Have you booked your travel to Bordeaux?",
    help: "For example, your flight or train ticket. This helps us show what to prepare before you leave.",
    show: asksTravel,
    options: [
      { label: "Yes, it’s booked", value: true },
      { label: "Not yet", value: false },
    ],
  },
  {
    id: "accommodation",
    field: "accommodation",
    title: "What’s your housing situation in Bordeaux?",
    show: (d) => d.admission === "accepted",
    options: [
      { label: "I don’t have a place yet", value: "none" },
      {
        label: "I have a temporary place (friend, hostel or short stay)",
        value: "temporary",
      },
      {
        label: "I have a place secured (signed or confirmed)",
        value: "secured",
      },
    ],
  },
];

// Only in "Update my situation": never asked at sign-up (docs/DECISIONS.md).
export const settledQuestion: Question = {
  id: "settled",
  field: "settled",
  title: "Do you feel settled in Bordeaux?",
  show: (d) =>
    d.admission === "accepted" &&
    d.location === "in_bordeaux" &&
    d.firstDaysDone,
  options: [
    { label: "Yes, I feel settled", value: true },
    { label: "Not yet", value: false },
  ],
};

/** The questions this student actually sees, in order. */
export function visibleQuestions(
  draft: Situation,
  mode: "new" | "update",
): Question[] {
  const all = mode === "update" ? [...questions, settledQuestion] : questions;
  return all.filter((q) => q.show(draft));
}

/**
 * The saved situation. Facts that don't apply to the answers given are
 * reset, so the engine never acts on a stale answer.
 */
export function finishSituation(draft: Situation, name: string): Situation {
  const trimmed = name.trim();
  const result: Situation = {
    ...draft,
    name: displayName(trimmed) || undefined,
  };
  if (result.location !== "in_bordeaux") {
    result.firstDaysDone = false;
    result.settled = false;
  }
  if (result.visaNeeded !== "yes") result.visaStatus = "not_started";
  if (result.location === "in_bordeaux") result.travelBooked = true;
  // Travel isn't asked before the visa is sorted: treat it as not booked.
  else if (!asksTravel(result)) result.travelBooked = false;
  return result;
}
