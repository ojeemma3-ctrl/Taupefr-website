// "Tell us what you're looking for": the housing questions, their labels,
// and how the answers personalise Find housing (docs/DECISIONS.md, round 5).
// Personalisation only reorders and explains real platforms and checklists.
// It never sets the stage or promises a home.

import type { HousingPrefs, Situation } from "../lib/situation.ts";
import {
  housingPlatforms,
  rentalFile,
  scamSigns,
  type Platform,
} from "./housing.ts";

type Option<K extends keyof HousingPrefs> = {
  value: NonNullable<HousingPrefs[K]>;
  label: string;
};

export const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const prefQuestions: {
  [K in keyof HousingPrefs]-?: { title: string; options: Option<K>[] };
} = {
  budget: {
    title: "Monthly housing budget",
    options: [
      { value: "under_450", label: "Under €450" },
      { value: "450_650", label: "€450 – €650" },
      { value: "over_650", label: "€650+" },
    ],
  },
  type: {
    title: "Type of home",
    options: [
      { value: "studio", label: "Private studio" },
      { value: "shared", label: "Shared flat (colocation)" },
      { value: "residence", label: "Student residence" },
    ],
  },
  roommate: {
    title: "Would flatmates work for you?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "maybe", label: "Maybe" },
      { value: "no", label: "No, my own space" },
    ],
  },
  arrival: {
    title: "Arrival month",
    options: [
      ...months.map((m) => ({ value: m, label: m })),
      { value: "not_sure", label: "Not sure yet" },
    ],
  },
  campus: {
    title: "Where you’ll study",
    options: [
      { value: "talence_pessac", label: "Talence–Pessac campus" },
      { value: "centre", label: "Bordeaux city centre" },
      { value: "carreire", label: "Carreire campus" },
      { value: "bastide", label: "Bastide" },
      { value: "other", label: "Other or not sure" },
    ],
  },
};

export function prefLabel<K extends keyof HousingPrefs>(
  key: K,
  value: HousingPrefs[K],
): string {
  const q = prefQuestions[key] as {
    options: { value: unknown; label: string }[];
  };
  return q.options.find((o) => o.value === value)?.label ?? "";
}

/** The personal line under the greeting: "campus · arrival month · budget". */
export function personalLine(s: Situation): string {
  const p = s.prefs ?? {};
  const parts = [
    p.campus && p.campus !== "other" ? prefLabel("campus", p.campus) : "",
    p.arrival && p.arrival !== "not_sure" ? `Arriving in ${p.arrival}` : "",
    p.budget ? `${prefLabel("budget", p.budget)} a month` : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

export const hasPrefs = (s: Situation) =>
  Object.values(s.prefs ?? {}).some(Boolean);

// Which platforms fit each home type best. Only real platforms (housing.ts).
const typeOrder: Record<NonNullable<HousingPrefs["type"]>, string[]> = {
  residence: ["crousHousing", "immojeune", "studapart"],
  shared: ["carteDesColocs", "studapart", "housingAnywhere"],
  studio: ["studapart", "housingAnywhere", "leboncoin"],
};

/** "Our picks for you": real platforms, ordered for the student's answers. */
export function picksForPrefs(s: Situation): {
  picks: Platform[];
  more: Platform[];
  why: string;
} {
  const p = s.prefs ?? {};
  const away = s.location !== "in_bordeaux";
  let order: string[] = p.type ? [...typeOrder[p.type]] : [];
  // Flatmates or a tight budget: shared flats and CROUS are usually cheaper.
  if (p.roommate === "yes" && !order.includes("carteDesColocs"))
    order.push("carteDesColocs");
  if (p.budget === "under_450") order = ["crousHousing", ...order];
  // From abroad, platforms you can book remotely come first.
  const all = housingPlatforms.filter(
    (x) => !away || x.remote || order.includes(x.source),
  );
  const ranked = [
    ...order
      .map((id) => all.find((x) => x.source === id))
      .filter((x): x is Platform => Boolean(x)),
    ...all.filter((x) => !order.includes(x.source)),
  ].filter((x, i, a) => a.indexOf(x) === i);
  const rest = housingPlatforms.filter((x) => !ranked.slice(0, 3).includes(x));
  const why = [
    p.type ? prefLabel("type", p.type).toLowerCase() : "",
    p.budget ? `your budget (${prefLabel("budget", p.budget)})` : "",
    away ? "searching from abroad" : "",
  ].filter(Boolean);
  return {
    picks: ranked.slice(0, 3),
    more: rest,
    why: why.length
      ? `Picked for ${why.join(", ")}.`
      : "Answer “Tell us what you’re looking for” to personalise these.",
  };
}

/** The rental file, with extra lines that fit the student's answers. */
export function rentalFileFor(s: Situation): string[] {
  const p = s.prefs ?? {};
  const extra: string[] = [];
  if (p.type === "shared" || p.roommate === "yes")
    extra.push(
      "For a shared flat: each flatmate is often asked for their own guarantor. Ask before you sign.",
    );
  if (p.type === "residence")
    extra.push(
      "For a student residence: check the application dates. Some open months before the start of term.",
    );
  return [...rentalFile, ...extra];
}

/** Scam signs, with the ones that matter most for the student first. */
export function scamSignsFor(s: Situation): string[] {
  const list = [...scamSigns];
  if (s.location !== "in_bordeaux")
    list.unshift(
      "From abroad: ask for a live video viewing, and never pay before you’ve signed a lease.",
    );
  return list;
}
