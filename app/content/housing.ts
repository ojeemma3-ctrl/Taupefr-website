// Housing guide content (docs/DECISIONS.md, 29 Nov 2026).
// Only real platforms. Each link lives in sources.ts and shows
// "Last checked: to be confirmed" until Emmanuel confirms it.
// "Best for" labels describe what each platform is generally used for;
// they aren't endorsements or partnerships.

import type { Situation } from "../lib/situation.ts";
import type { SourceId } from "./sources.ts";

export type Platform = {
  source: SourceId;
  bestFor: string;
  copy: string;
  /** Shown first to students who are still outside Bordeaux. */
  remote: boolean;
};

export const housingPlatforms: Platform[] = [
  {
    source: "crousHousing",
    bestFor: "Best for lower-cost student residences",
    copy: "Public student residences run by CROUS (the regional student services body). Check the application dates and who can apply.",
    remote: true,
  },
  {
    source: "studapart",
    bestFor: "Best for booking a student rental from abroad",
    copy: "A private platform for student housing. Read its terms, fees and guarantor options before you commit.",
    remote: true,
  },
  {
    source: "housingAnywhere",
    bestFor: "Best for mid-term rentals booked online",
    copy: "A private platform for furnished rooms and flats. Read its terms and fees.",
    remote: true,
  },
  {
    source: "immojeune",
    bestFor: "Best for private student residences",
    copy: "Lists private student residences and rentals for young people. Compare prices and services.",
    remote: true,
  },
  {
    source: "carteDesColocs",
    bestFor: "Best for shared flats (colocation)",
    copy: "Find a room in a shared flat, often cheaper than a studio. A colocation is a flatshare.",
    remote: false,
  },
  {
    source: "leboncoin",
    bestFor: "Best for private landlords, once you can visit",
    copy: "A general classifieds site with many private rentals. Visit before you pay anything.",
    remote: false,
  },
];

/** Remote-friendly platforms first for students who aren't in Bordeaux yet. */
export function platformsFor(s: Situation | null): Platform[] {
  if (!s || s.location === "in_bordeaux") return housingPlatforms;
  return [
    ...housingPlatforms.filter((p) => p.remote),
    ...housingPlatforms.filter((p) => !p.remote),
  ];
}

/** The rental file (dossier de location) the student can tick off. */
export const rentalFile: string[] = [
  "ID document (passport, and visa or residence permit if you have one)",
  "Proof of studies (admission letter or student card)",
  "Proof of income or funds (scholarship, bank statements or a parent’s support letter)",
  "Guarantor details, or a guarantor scheme such as Visale if you’re eligible",
  "Your last three rent receipts, if you’ve rented before",
  "A short message introducing yourself to the landlord",
];

export const scamSigns: string[] = [
  "You’re asked to pay a deposit or rent before you’ve seen the place (or someone you trust has) and signed a lease.",
  "The price is far below other homes in the same area.",
  "The landlord says they’re abroad and will post you the keys.",
  "You’re pushed to decide fast, or asked to pay by money transfer, gift card or crypto.",
  "The landlord won’t do a video call, or asks for copies of your documents before any contact.",
];
