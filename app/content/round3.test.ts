// Round 3 (29 Nov 2026): fixed umbrella set, real steps, provider picks
// for commercial choices only, and community tasks by stage.

import assert from "node:assert/strict";
import test from "node:test";

import { PICKS_DISCLOSURE, PICKS_PROTOTYPE, picksFor } from "./picks.ts";
import { sources } from "./sources.ts";
import { tasks, topics } from "./tasks.ts";

const task = (id: string) => tasks.find((t) => t.id === id)!;

test("one fixed umbrella set, without Daily life", () => {
  assert.deepEqual(
    topics.map((t) => t.title),
    [
      "Home",
      "Papers",
      "Studies",
      "Money",
      "Health",
      "Getting around",
      "Community and essentials",
    ],
  );
});

test("CVEC and registration are in Studies; the arrival week is in Getting around", () => {
  assert.equal(task("cvec").topic, "studies");
  assert.equal(task("university_registration").topic, "studies");
  assert.equal(task("first_week_plan").topic, "transport");
  assert.equal(task("first_week_plan").title, "Plan your arrival week");
});

test("every guide has real steps or a checklist", () => {
  for (const t of tasks)
    assert.ok(
      (t.steps?.length ?? 0) >= 2 || (t.prepare?.length ?? 0) >= 2,
      t.id,
    );
});

test("the arrival week covers the first-week essentials", () => {
  const steps = task("first_week_plan").steps!.join(" ");
  for (const word of [
    /accommodation/,
    /phone/,
    /welcome desk/,
    /transport pass/,
  ])
    assert.match(steps, word);
});

test("no 'doesn't recommend or partner' line anywhere in tasks", () => {
  for (const t of tasks)
    assert.ok(
      !/partner with any provider|doesn.t recommend/i.test(JSON.stringify(t)),
      t.id,
    );
});

test("picks: commercial tasks only, 2–3 real providers with links and a compare route", () => {
  const commercial = new Set([
    "housing_search",
    "housing_long_term",
    "housing_guarantor",
    "home_insurance",
    "phone_number",
    "bank_options",
    "open_bank_account",
    "money_for_arrival",
  ]);
  assert.deepEqual(new Set(Object.keys(picksFor)), commercial);
  for (const [id, p] of Object.entries(picksFor)) {
    assert.ok(p!.picks.length >= 2 && p!.picks.length <= 3, id);
    for (const pk of p!.picks) {
      assert.match(pk.bestFor, /^Best (for|if) /, `${id}: ${pk.bestFor}`);
      assert.ok(sources[pk.source].url.startsWith("https://"), pk.source);
      assert.equal(sources[pk.source].lastChecked, null);
    }
    assert.ok(p!.compare.label, id);
  }
  assert.equal(
    PICKS_DISCLOSURE,
    "Some links may be partner links. We only recommend what fits your situation.",
  );
  assert.equal(
    PICKS_PROTOTYPE,
    "Prototype: example recommendations, no partnerships yet.",
  );
});

test("community and essentials at the right stages, all sample", () => {
  const byStage = (g: number) =>
    tasks
      .filter((t) => t.topic === "community" && t.group === g && t.sample)
      .map((t) => t.title);
  assert.deepEqual(byStage(1), ["Connect with students heading to Bordeaux"]);
  assert.deepEqual(byStage(2), ["Connect with students heading to Bordeaux"]);
  assert.deepEqual(byStage(3), [
    "Get essentials from students leaving Bordeaux",
  ]);
  assert.deepEqual(
    tasks
      .filter((t) => t.group === 4 && t.topic === "community")
      .map((t) => t.title),
    ["Join student groups"],
  );
  assert.deepEqual(byStage(5), [
    "Pass on your items to new students",
    "Become a guide for newcomers",
  ]);
});
