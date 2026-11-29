// "Our picks for you": example provider recommendations for commercial
// choices only (phone, bank, money transfer, insurance, housing platforms,
// guarantor services). Non-commercial tasks get no provider section.
//
// Prototype: these are example recommendations. There are no partnerships
// yet. Only real, well-known providers; every link lives in sources.ts and
// shows "Last checked: to be confirmed" until Emmanuel confirms it.
// Revenue model (docs/DECISIONS.md): referral and partnership links on
// recommended providers, always disclosed and chosen for student fit.

import type { SourceId } from "./sources.ts";

export type Pick = { source: SourceId; bestFor: string };

export type Picks = {
  picks: Pick[];
  /** The route to compare every option. */
  compare:
    | { label: string; source: SourceId }
    | { label: string; place: "housing" }
    | { label: string; tip: string };
};

export const PICKS_DISCLOSURE =
  "Some links may be partner links. We only recommend what fits your situation.";
export const PICKS_PROTOTYPE =
  "Prototype: example recommendations, no partnerships yet.";

const banks: Picks = {
  picks: [
    {
      source: "revolut",
      bestFor: "Best for paying in euros before you have a French account",
    },
    {
      source: "boursoBank",
      bestFor: "Best for a low-cost online account once you have an address",
    },
    {
      source: "societeGenerale",
      bestFor: "Best for in-person help in a branch",
    },
  ],
  compare: {
    label: "Compare all banks",
    tip: "Each bank publishes its yearly fees (plaquette tarifaire). Compare the total, not just the card. In France you also have a legal right to a basic account.",
  },
};

const homes: Picks = {
  picks: [
    {
      source: "crousHousing",
      bestFor: "Best for lower-cost student residences",
    },
    { source: "studapart", bestFor: "Best for booking from abroad" },
    { source: "housingAnywhere", bestFor: "Best for mid-term rentals online" },
  ],
  compare: { label: "See every place to search", place: "housing" },
};

export const picksFor: Partial<Record<string, Picks>> = {
  housing_search: homes,
  housing_long_term: {
    picks: [
      { source: "carteDesColocs", bestFor: "Best for shared flats" },
      {
        source: "leboncoin",
        bestFor: "Best for private landlords you can visit",
      },
      {
        source: "crousHousing",
        bestFor: "Best for lower-cost student residences",
      },
    ],
    compare: { label: "See every place to search", place: "housing" },
  },
  housing_guarantor: {
    picks: [
      {
        source: "visale",
        bestFor: "Best for a free state-backed guarantee, if you’re eligible",
      },
      { source: "garantme", bestFor: "Best if you aren’t eligible for Visale" },
    ],
    compare: { label: "Open the housing guide", place: "housing" },
  },
  home_insurance: {
    picks: [
      { source: "lmde", bestFor: "Best for student-focused cover" },
      { source: "heyme", bestFor: "Best for quick online quotes for students" },
    ],
    compare: {
      label: "Compare all options",
      tip: "Get at least two quotes, including from your bank, and check the cover matches what your lease asks for.",
    },
  },
  phone_number: {
    picks: [
      { source: "freeMobile", bestFor: "Best for lots of data at a low price" },
      { source: "sosh", bestFor: "Best for Orange’s network, no commitment" },
      { source: "redBySfr", bestFor: "Best for frequent online deals" },
    ],
    compare: {
      label: "Compare coverage where you’ll live",
      source: "arcepCoverage",
    },
  },
  bank_options: banks,
  open_bank_account: banks,
  money_for_arrival: {
    picks: [
      {
        source: "wise",
        bestFor: "Best for low-fee transfers between currencies",
      },
      {
        source: "revolut",
        bestFor: "Best for a card you can use from day one",
      },
      {
        source: "remitly",
        bestFor: "Best for receiving money from family abroad",
      },
    ],
    compare: {
      label: "Compare all options",
      tip: "Compare the total cost, including the exchange rate, not just the transfer fee.",
    },
  },
};
