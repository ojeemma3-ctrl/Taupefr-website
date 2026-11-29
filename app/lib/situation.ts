// The student's situation, stored as plain facts.
// Only these facts (location + confirmed milestones) decide the stage.
// See docs/PRODUCT_PLAN.md section 4 and docs/DECISIONS.md.

export type Location = "outside_france" | "in_france" | "in_bordeaux";
export type Admission = "accepted" | "applying";
export type VisaNeeded = "yes" | "no" | "not_sure";
export type VisaStatus = "not_started" | "applied" | "received";
export type Accommodation = "none" | "temporary" | "secured";

/** "Tell us what you're looking for" (Find housing). Every answer is optional. */
export type HousingPrefs = {
  budget?: "under_450" | "450_650" | "over_650";
  type?: "studio" | "shared" | "residence";
  roommate?: "yes" | "no" | "maybe";
  /** Arrival month, "January" … "December", or "not_sure". */
  arrival?: string;
  campus?: "talence_pessac" | "centre" | "carreire" | "bastide" | "other";
};

export type Situation = {
  /** Optional first name for the welcome. */
  name?: string;
  /** What the student is looking for. Personalises housing; never sets the stage. */
  prefs?: HousingPrefs;
  location: Location;
  admission: Admission;
  visaNeeded: VisaNeeded;
  /** Only meaningful when visaNeeded is "yes". */
  visaStatus: VisaStatus;
  travelBooked: boolean;
  accommodation: Accommodation;
  /** Student confirmed their first days in Bordeaux are done. */
  firstDaysDone: boolean;
  /** Student confirmed "I feel settled". Never assumed. */
  settled: boolean;
};

/** 0 = still applying (future "Applying" stage, not built yet). */
export type StageId = 0 | 1 | 2 | 3 | 4 | 5;

export const emptySituation: Situation = {
  location: "outside_france",
  admission: "accepted",
  visaNeeded: "not_sure",
  visaStatus: "not_started",
  travelBooked: false,
  accommodation: "none",
  firstDaysDone: false,
  settled: false,
};

export const needsVisa = (s: Situation) => s.visaNeeded === "yes";

/**
 * The travel question is only asked once the student can actually travel:
 * they have their visa, or they don't need one. Otherwise travel counts as
 * not booked (docs/DECISIONS.md, 29 Nov 2026).
 */
export const asksTravel = (s: Situation) =>
  s.admission === "accepted" &&
  s.location !== "in_bordeaux" &&
  (s.visaNeeded === "no" ||
    (s.visaNeeded === "yes" && s.visaStatus === "received"));

/** Capitalise each part of a first name: "janet" → "Janet", "anne-marie" → "Anne-Marie". */
export const displayName = (name?: string) =>
  name
    ? name
        .trim()
        .replace(
          /(^|[\s'’-])(\p{L})/gu,
          (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase(),
        )
    : "";
