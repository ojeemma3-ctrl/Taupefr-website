// Dashboard umbrellas and the progress map (29 Nov 2026).

import assert from "node:assert/strict";
import test from "node:test";

import { sampleStudents } from "../content/sample-students.ts";
import { tasks } from "../content/tasks.ts";
import { buildPlan } from "./stage-engine.ts";
import { oneLineWhy, stagesCompletedLine, umbrellasFor } from "./umbrellas.ts";

const forStudent = (id: string, extraDone: string[] = []) => {
  const s = sampleStudents.find((x) => x.id === id)!;
  const plan = buildPlan(
    s.situation,
    new Set([...s.doneTaskIds, ...extraDone]),
  );
  return { plan, list: umbrellasFor(plan, s.situation) };
};

test("every task has an umbrella, a time and a place", () => {
  for (const t of tasks) {
    assert.ok(t.topic, t.id);
    assert.ok(t.time, t.id);
    assert.ok(t.where, t.id);
  }
});

test("only umbrellas relevant to the stage are shown", () => {
  const { list } = forStudent("ada");
  assert.deepEqual(
    list.map((u) => u.title),
    ["Home", "Papers", "Money", "Community and essentials"],
  );
});

test("the umbrella holding the next step is marked as current", () => {
  const { plan, list } = forStudent("ada");
  assert.equal(plan.priorities[0].id, "housing_search");
  assert.deepEqual(
    list.filter((u) => u.current).map((u) => u.topic),
    ["housing"],
  );
});

test("statuses: counts, Done and Secured", () => {
  const ada = forStudent("ada").list;
  assert.equal(ada.find((u) => u.topic === "housing")?.status, "0 of 4");
  const femi = forStudent("femi").list;
  assert.equal(femi.find((u) => u.topic === "housing")?.status, "Secured");
  assert.equal(femi.find((u) => u.topic === "health")?.status, "✓ Done");
});

test("ticking a task updates the counts and keeps it in place", () => {
  const before = forStudent("ada").list.find((u) => u.topic === "housing")!;
  const after = forStudent("ada", ["housing_documents"]).list.find(
    (u) => u.topic === "housing",
  )!;
  assert.equal(after.status, "1 of 4");
  assert.deepEqual(
    after.tasks.map((t) => t.id),
    before.tasks.map((t) => t.id),
  );
});

test("the umbrellas never change the stage", () => {
  const all = tasks.map((t) => t.id);
  assert.equal(forStudent("ada", all).plan.stage, 1);
});

test("the map says which stages are completed, never future ones", () => {
  assert.equal(stagesCompletedLine(1), "You’re at the start of your journey");
  assert.equal(stagesCompletedLine(2), "Stage 1 completed");
  assert.equal(stagesCompletedLine(4), "Stages 1 to 3 completed");
});

test("one-line why uses whole sentences", () => {
  const t = tasks.find((x) => x.id === "housing_search")!;
  assert.equal(
    oneLineWhy(t),
    "Sort housing early. Many later steps ask for an address; some accept a temporary one.",
  );
});

test("no task wording says TaupeFR doesn't list homes", () => {
  for (const t of tasks)
    assert.ok(!/doesn.t list/i.test(`${t.title} ${t.summary} ${t.why}`), t.id);
});
