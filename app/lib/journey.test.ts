// "My journey", the milestone actions and the edit panel summary (round 2).

import assert from "node:assert/strict";
import test from "node:test";

import { sampleStudents } from "../content/sample-students.ts";
import {
  actionForMilestone,
  changeSummary,
  dialogFor,
  journeyFor,
  previewLine,
} from "./journey.ts";
import { emptySituation, type Situation } from "./situation.ts";
import {
  confirmMilestone,
  declineMilestone,
  getStage,
} from "./stage-engine.ts";

const student = (id: string) =>
  sampleStudents.find((s) => s.id === id)!.situation;
const sit = (patch: Partial<Situation>): Situation => ({
  ...emptySituation,
  ...patch,
});
const row = (s: Situation, id: string) =>
  journeyFor(s).find((m) => m.id === id);

test("journey shows each milestone with its status", () => {
  const ada = student("ada");
  assert.deepEqual(
    journeyFor(ada).map((m) => `${m.label}: ${m.status}`),
    [
      "Admission: Accepted ✓",
      "Visa: Not started",
      "Housing: None yet",
      "Travel: Not yet",
      "Arrival: Not yet",
    ],
  );
  const chi = student("chi");
  assert.equal(row(chi, "visa")?.status, "Received ✓");
  assert.equal(row(chi, "housing")?.status, "Secured ✓");
  assert.equal(row(student("dami"), "housing")?.status, "Temporary");
  assert.equal(row(student("dami"), "arrival")?.status, "Arrived ✓");
  assert.equal(
    row(sit({ visaNeeded: "yes", visaStatus: "applied" }), "visa")?.status,
    "Waiting",
  );
});

test("visa is hidden when not needed", () => {
  assert.equal(row(student("eva"), "visa"), undefined);
});

test("milestones that aren't done get an action; done ones don't", () => {
  const ada = student("ada");
  assert.equal(row(ada, "housing")?.action?.label, "I’ve secured a place");
  assert.equal(row(ada, "arrival")?.action?.label, "I’ve arrived");
  assert.equal(row(ada, "admission")?.action, undefined);
  assert.equal(
    row(sit({ visaNeeded: "yes", visaStatus: "applied" }), "visa")?.action
      ?.label,
    "I’ve got my visa",
  );
  assert.equal(row(student("chi"), "visa")?.action, undefined);
});

test("'I've booked my travel' only once the visa is sorted", () => {
  assert.equal(row(student("ada"), "travel")?.action, undefined);
  assert.equal(
    row(student("chi"), "travel")?.action?.label,
    "I’ve booked my travel",
  );
});

test("'I've arrived' asks where you are, with both answers from outside France", () => {
  const d = dialogFor("arrival", student("chi"));
  assert.equal(d.question, "Where are you now?");
  assert.deepEqual(
    d.choices.map((c) => c.label),
    ["In Bordeaux", "In France, not Bordeaux yet"],
  );
  // Already in France: only Bordeaux is left.
  const inFrance = dialogFor("arrival", sit({ location: "in_france" }));
  assert.deepEqual(
    inFrance.choices.map((c) => c.label),
    ["In Bordeaux"],
  );
});

test("each arrival answer goes through the engine's milestones", () => {
  const chi = student("chi");
  const [bdx, fr] = dialogFor("arrival", chi).choices;
  assert.equal(getStage(confirmMilestone(chi, bdx.milestone)), 3);
  const inFrance = confirmMilestone(chi, fr.milestone);
  assert.equal(inFrance.location, "in_france");
  assert.equal(getStage(inFrance), 2);
  // "Not yet" changes nothing.
  assert.deepEqual(declineMilestone(chi), chi);
});

test("the engine's arrival milestones map to the single 'I've arrived' action", () => {
  assert.equal(actionForMilestone("arrived_bordeaux"), "arrival");
  assert.equal(actionForMilestone("arrived_france"), "arrival");
  assert.equal(actionForMilestone("journey_booked"), "journey_booked");
});

test("first days and settled appear only once in Bordeaux", () => {
  assert.equal(row(student("ada"), "first_days"), undefined);
  assert.equal(
    row(student("dami"), "first_days")?.action?.label,
    "My first days are done",
  );
  assert.equal(row(student("eva"), "settled")?.action?.label, "I feel settled");
  assert.equal(row(student("femi"), "settled")?.status, "Yes ✓");
});

test("the edit panel previews the plan live", () => {
  assert.equal(
    previewLine(student("ada")),
    "Your plan: Stage 1 · Preparing to come to France · housing moves to the top",
  );
  assert.equal(
    previewLine(student("chi")),
    "Your plan: Stage 2 · Getting ready to travel",
  );
});

test("saving says what changed", () => {
  const chi = student("chi");
  assert.equal(
    changeSummary(chi, chi, new Set()),
    "No changes. Your plan stays the same.",
  );
  const arrived = {
    ...chi,
    location: "in_bordeaux" as const,
    travelBooked: true,
  };
  assert.match(
    changeSummary(chi, arrived, new Set()),
    /^You’re now in Stage 3 · Arriving in Bordeaux · \d+ new tasks$/,
  );
  const noHome = { ...chi, accommodation: "none" as const };
  assert.match(
    changeSummary(chi, noHome, new Set()),
    /^You’re still in Stage 2 · .*housing moves to the top$/,
  );
});
