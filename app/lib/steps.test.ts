// Round 5: the step path (done / current / locked), unlocking by a
// confirmed milestone or "Update my situation", and housing answers.

import assert from "node:assert/strict";
import test from "node:test";

import {
  personalLine,
  picksForPrefs,
  rentalFileFor,
  scamSignsFor,
} from "../content/prefs.ts";
import { sampleStudents } from "../content/sample-students.ts";
import { dialogFor } from "./journey.ts";
import { buildPlan, confirmMilestone } from "./stage-engine.ts";
import {
  currentStep,
  stepProgress,
  stepTasks,
  stepsFor,
  unlockActionFor,
} from "./steps.ts";

const student = (id: string) => sampleStudents.find((x) => x.id === id)!;
const planOf = (id: string) => {
  const s = student(id);
  return buildPlan(s.situation, new Set(s.doneTaskIds));
};
const states = (id: string) =>
  stepsFor(student(id).situation).map((x) => `${x.id}:${x.state}`);

test("each sample student starts on the step that matches their real situation", () => {
  assert.deepEqual(states("ada"), [
    "admission:done",
    "housing:current",
    "admin:locked",
    "settling:locked",
    "community:locked",
  ]);
  assert.equal(currentStep(student("ben").situation).id, "housing");
  // Chi already has housing: Find housing starts done.
  assert.deepEqual(states("chi").slice(0, 3), [
    "admission:done",
    "housing:done",
    "admin:current",
  ]);
  assert.equal(currentStep(student("dami").situation).id, "housing");
  assert.equal(currentStep(student("eva").situation).id, "housing");
  assert.deepEqual(states("femi"), [
    "admission:done",
    "housing:done",
    "admin:done",
    "settling:done",
    "community:current",
  ]);
});

test("a student who is still applying is on Admission, with everything else locked", () => {
  const s = { ...student("ada").situation, admission: "applying" as const };
  assert.deepEqual(
    stepsFor(s).map((x) => x.state),
    ["current", "locked", "locked", "locked", "locked"],
  );
});

test("the current step shows only tasks from the current stage or the housing overlay", () => {
  for (const st of sampleStudents) {
    const plan = planOf(st.id);
    const step = currentStep(st.situation);
    for (const t of stepTasks(plan, st.situation, step.id))
      assert.ok(
        t.group === plan.stage || t.group === "housing",
        `${st.id}: ${t.id}`,
      );
  }
});

test("'This step: X of Y done' is a real count", () => {
  const p = stepProgress(
    planOf("femi"),
    student("femi").situation,
    "community",
  );
  assert.ok(p.total > 0 && p.done <= p.total);
});

test("unlocking asks the matching milestone; yes moves on, no changes nothing", () => {
  const ada = student("ada").situation;
  assert.equal(unlockActionFor("housing", ada), "accommodation_secured");
  assert.match(
    dialogFor("accommodation_secured", ada).question,
    /secured a place/,
  );
  const after = confirmMilestone(ada, "accommodation_secured");
  assert.equal(currentStep(after).id, "admin");
  // "Not yet" never calls confirmMilestone, so the situation is unchanged.
  assert.equal(currentStep(ada).id, "housing");
  assert.equal(
    unlockActionFor("admin", student("chi").situation),
    "journey_booked",
  );
  assert.equal(
    unlockActionFor("settling", student("eva").situation),
    "feel_settled",
  );
});

test("housing answers give the personal line and personalise Find housing", () => {
  const ada = student("ada").situation;
  assert.equal(
    personalLine(ada),
    "Talence–Pessac campus · Arriving in January · Under €450 a month",
  );
  assert.equal(picksForPrefs(ada).picks[0].source, "crousHousing");
  assert.equal(picksForPrefs(ada).picks.length, 3);
  const shared = {
    ...ada,
    prefs: { type: "shared" as const, roommate: "yes" as const },
  };
  assert.equal(picksForPrefs(shared).picks[0].source, "carteDesColocs");
  assert.ok(rentalFileFor(shared).some((x) => /own guarantor/.test(x)));
  assert.match(scamSignsFor(ada)[0], /From abroad/);
  assert.equal(personalLine(student("ben").situation), "");
});
