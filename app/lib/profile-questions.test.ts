// The profile questions: travel skip rule and step counting (29 Nov 2026).

import assert from "node:assert/strict";
import test from "node:test";

import { finishSituation, visibleQuestions } from "./profile-questions.ts";
import {
  asksTravel,
  displayName,
  emptySituation,
  type Situation,
} from "./situation.ts";

const sit = (patch: Partial<Situation>): Situation => ({
  ...emptySituation,
  ...patch,
});
const ids = (s: Situation, mode: "new" | "update" = "new") =>
  visibleQuestions(s, mode).map((q) => q.id);

test("travel is asked when the student has their visa", () => {
  const s = sit({ visaNeeded: "yes", visaStatus: "received" });
  assert.ok(asksTravel(s));
  assert.ok(ids(s).includes("travel"));
});

test("travel is asked when no visa is needed", () => {
  const s = sit({ visaNeeded: "no" });
  assert.ok(ids(s).includes("travel"));
});

test("travel is skipped while the visa isn't started or is pending", () => {
  for (const visaStatus of ["not_started", "applied"] as const) {
    const s = sit({ visaNeeded: "yes", visaStatus });
    assert.ok(!ids(s).includes("travel"), visaStatus);
  }
});

test("travel is skipped when the student isn't sure about a visa", () => {
  assert.ok(!ids(sit({ visaNeeded: "not_sure" })).includes("travel"));
});

test("travel is never asked in Bordeaux", () => {
  const s = sit({ location: "in_bordeaux", visaNeeded: "no" });
  assert.ok(!ids(s).includes("travel"));
});

test("the step count only counts the questions the student sees", () => {
  // Visa not started: location, admission, visa, visa status, housing.
  assert.equal(
    ids(sit({ visaNeeded: "yes", visaStatus: "not_started" })).length,
    5,
  );
  // Visa received: the travel question is added.
  assert.equal(
    ids(sit({ visaNeeded: "yes", visaStatus: "received" })).length,
    6,
  );
  // No visa needed: no visa status, but travel.
  assert.equal(ids(sit({ visaNeeded: "no" })).length, 5);
});

test("a skipped travel question is saved as not booked", () => {
  for (const visaStatus of ["not_started", "applied"] as const) {
    const s = finishSituation(
      sit({ visaNeeded: "yes", visaStatus, travelBooked: true }),
      "",
    );
    assert.equal(s.travelBooked, false, visaStatus);
  }
  const notSure = finishSituation(
    sit({ visaNeeded: "not_sure", travelBooked: true }),
    "",
  );
  assert.equal(notSure.travelBooked, false);
});

test("a travel answer is kept when the question was asked", () => {
  const s = finishSituation(
    sit({ visaNeeded: "yes", visaStatus: "received", travelBooked: true }),
    "",
  );
  assert.equal(s.travelBooked, true);
});

test("the travel question uses the agreed wording", () => {
  const q = visibleQuestions(sit({ visaNeeded: "no" }), "new").find(
    (x) => x.id === "travel",
  );
  assert.equal(q?.title, "Have you booked your travel to Bordeaux?");
  assert.equal(
    q?.help,
    "For example, your flight or train ticket. This helps us show what to prepare before you leave.",
  );
  assert.deepEqual(
    q?.options.map((o) => o.label),
    ["Yes, it’s booked", "Not yet"],
  );
});

test("names are capitalised", () => {
  assert.equal(displayName("janet"), "Janet");
  assert.equal(displayName("anne-marie"), "Anne-Marie");
  assert.equal(displayName("  chi "), "Chi");
  assert.equal(displayName(undefined), "");
  assert.equal(finishSituation(sit({}), "janet").name, "Janet");
});
