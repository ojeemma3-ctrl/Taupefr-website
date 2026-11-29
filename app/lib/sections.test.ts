// Round 4: the original layout, driven by the stage engine. The one rule:
// the student only sees what fits their current stage.

import assert from "node:assert/strict";
import test from "node:test";

import { sampleStudents } from "../content/sample-students.ts";
import { tasks } from "../content/tasks.ts";
import { dialogFor, actionForMilestone } from "./journey.ts";
import {
  sectionOf,
  sectionTasks,
  stageLine,
  visibleSections,
} from "./sections.ts";
import { buildPlan } from "./stage-engine.ts";

const planFor = (id: string) => {
  const s = sampleStudents.find((x) => x.id === id)!;
  return { s, plan: buildPlan(s.situation, new Set(s.doneTaskIds)) };
};

test("every section shows only tasks from the current stage (or the housing overlay)", () => {
  for (const st of sampleStudents) {
    const { plan } = planFor(st.id);
    for (const sec of visibleSections(plan, st.situation))
      for (const t of sectionTasks(plan, sec))
        assert.ok(
          t.group === plan.stage || t.group === "housing",
          `${st.id}: ${t.id} (group ${t.group}) shown in stage ${plan.stage}`,
        );
  }
});

test("sidebar sections fit each sample student's stage", () => {
  const expected: Record<string, string[]> = {
    ada: ["housing", "admin", "community"],
    ben: ["housing", "admin", "community"],
    chi: ["admin", "community"],
    dami: ["housing", "admin", "market", "community"],
    eva: ["housing", "admin", "market", "community"],
    femi: ["admin", "market", "community"],
  };
  for (const [id, want] of Object.entries(expected)) {
    const { s, plan } = planFor(id);
    assert.deepEqual(visibleSections(plan, s.situation), want, id);
  }
});

test("Find housing shows while there's no secured place, and hides once secured with nothing left", () => {
  const { s, plan } = planFor("femi");
  assert.equal(s.situation.accommodation, "secured");
  assert.ok(!visibleSections(plan, s.situation).includes("housing"));
  const ada = planFor("ada");
  assert.ok(visibleSections(ada.plan, ada.s.situation).includes("housing"));
});

test("Marketplace only from Stage 3; Community earlier only to connect with incoming students", () => {
  for (const st of sampleStudents) {
    const { plan } = planFor(st.id);
    const secs = visibleSections(plan, st.situation);
    assert.equal(secs.includes("market"), plan.stage >= 3, st.id);
    if (plan.stage < 3 && secs.includes("community"))
      assert.ok(
        sectionTasks(plan, "community").every((t) =>
          /Connect with students heading to Bordeaux/.test(t.title),
        ),
      );
  }
});

test("every task belongs to one page, and the phone number stays in Administration", () => {
  const byId = (id: string) => tasks.find((t) => t.id === id)!;
  assert.equal(sectionOf(byId("phone_number")), "admin");
  assert.equal(sectionOf(byId("essentials_marketplace")), "market");
  assert.equal(sectionOf(byId("pass_on_items")), "market");
  assert.equal(sectionOf(byId("join_student_groups")), "community");
  assert.equal(sectionOf(byId("home_insurance")), "housing");
  assert.equal(sectionOf(byId("cvec")), "admin");
});

test("the sidebar line is the stage and its real progress, not a percentage", () => {
  const { plan } = planFor("femi");
  assert.match(stageLine(plan), /^Stage 5 of 5 · \d+ of \d+ done$/);
});

test("'I've found a temporary place' asks first", () => {
  const { s } = planFor("ada");
  assert.equal(
    actionForMilestone("accommodation_temporary"),
    "accommodation_temporary",
  );
  const d = dialogFor("accommodation_temporary", s.situation);
  assert.match(d.question, /temporary place/);
  assert.deepEqual(
    d.choices.map((c) => c.milestone),
    ["accommodation_temporary"],
  );
});
