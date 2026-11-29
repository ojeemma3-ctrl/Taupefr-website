// The housing guide content: real platforms only, links in sources.ts.

import assert from "node:assert/strict";
import test from "node:test";

import {
  housingPlatforms,
  platformsFor,
  rentalFile,
  scamSigns,
} from "./housing.ts";
import { sources } from "./sources.ts";
import { emptySituation } from "../lib/situation.ts";

test("every platform links through sources.ts, unconfirmed", () => {
  for (const p of housingPlatforms) {
    const src = sources[p.source];
    assert.ok(src.url.startsWith("https://"), p.source);
    assert.equal(src.lastChecked, null);
    assert.match(p.bestFor, /^Best for /);
  }
});

test("students outside Bordeaux see platforms that work from abroad first", () => {
  const list = platformsFor({ ...emptySituation, location: "outside_france" });
  const firstLocal = list.findIndex((p) => !p.remote);
  assert.ok(list.slice(firstLocal).every((p) => !p.remote));
});

test("rental file checklist and 4–5 scam signs", () => {
  assert.ok(rentalFile.length >= 4);
  assert.ok(scamSigns.length >= 4 && scamSigns.length <= 5);
});
