// Every routine task and milestone, per stage.
// Wording stays hedged: the official organisation decides what applies.
// See docs/PRODUCT_PLAN.md sections 3 and 5, and docs/DECISIONS.md.

import { needsVisa, type Situation, type StageId } from "../lib/situation.ts";
import type { SourceId } from "./sources.ts";

/** "housing" = the cross-stage housing overlay, not a stage. */
export type TaskGroup = Exclude<StageId, 0> | "housing";

export type MilestoneId =
  | "visa_applied"
  | "visa_received"
  | "journey_booked"
  | "arrived_france"
  | "arrived_bordeaux"
  | "first_days_done"
  | "feel_settled"
  | "accommodation_temporary"
  | "accommodation_secured";

/** The topic umbrellas tasks are grouped under on the dashboard. */
export type Topic =
  | "housing"
  | "papers"
  | "studies"
  | "money"
  | "health"
  | "transport"
  | "community";

/** One fixed set of umbrellas for every stage; only those with tasks in the stage show. */
export const topics: { id: Topic; title: string }[] = [
  { id: "housing", title: "Home" },
  { id: "papers", title: "Papers" },
  { id: "studies", title: "Studies" },
  { id: "money", title: "Money" },
  { id: "health", title: "Health" },
  { id: "transport", title: "Getting around" },
  { id: "community", title: "Community and essentials" },
];

export type Task = {
  id: string;
  group: TaskGroup;
  /** Dashboard umbrella. Display only: it never changes the stage or priorities. */
  topic: Topic;
  /** Rough time estimate, shown as "time · where". */
  time: string;
  /** Where it's done. */
  where: string;
  /** Sample content, for demonstration (community ideas). */
  sample?: boolean;
  title: string;
  /** One line shown in the task list. */
  summary: string;
  /** Sorted to the top of its stage. */
  doFirst?: boolean;
  /** Hidden when this returns false. Default: always applies. */
  appliesTo?: (s: Situation) => boolean;
  /** Housing overlay only: which strength of the block shows this task. */
  overlay?: "strong" | "soft";
  /** A routine task tied to a milestone opens its question instead of being ticked silently. */
  confirms?: MilestoneId;
  why: string;
  prepare?: string[];
  steps?: string[];
  sources: SourceId[];
};

export type Milestone = {
  id: MilestoneId;
  group: TaskGroup;
  question: string;
  /** Moves the student to the next stage when confirmed. */
  advancesStage?: boolean;
  appliesTo: (s: Situation) => boolean;
  /** The new situation if the student says yes. "No" changes nothing. */
  apply: (s: Situation) => Situation;
};

export const stageInfo: Record<StageId, { title: string; meaning: string }> = {
  0: {
    title: "Applying",
    meaning:
      "Guidance for students who are still applying is coming later. For now, TaupeFR starts once you've been accepted.",
  },
  1: {
    title: "Preparing to come to France",
    meaning: "Housing first, then your documents and visa if you need one.",
  },
  2: {
    title: "Getting ready to travel",
    meaning:
      "Plan a safe arrival: your journey, where you'll stay and what to carry.",
  },
  3: {
    title: "Arriving in Bordeaux",
    meaning: "Your first days: get settled in, get connected and register.",
  },
  4: {
    title: "Settling into Bordeaux",
    meaning:
      "Sort the essentials: health cover, housing aid and everyday life.",
  },
  5: {
    title: "Settled and connected",
    meaning: "Find your people and keep on top of renewals.",
  },
};

const noHousingYet = (s: Situation) => s.accommodation === "none";

export const tasks: Task[] = [
  // ── Housing pack (overlay, shown in any stage while housing isn't secured) ──
  {
    id: "housing_search",
    topic: "housing",
    time: "About 1 hour to start",
    where: "Online, CROUS and other platforms",
    group: "housing",
    overlay: "strong",
    doFirst: true,
    title: "Find your home: where to look",
    summary: "The best places to search for your situation, and how to apply.",
    why: "Sort housing early. Many later steps ask for an address; some accept a temporary one. Check the official source.",
    steps: [
      "Check CROUS student residences and their application dates.",
      "Compare private platforms such as Studapart, and read their terms and fees.",
      "Keep a list of what you've applied for and when.",
    ],
    sources: ["crousHousing", "crousBordeaux", "studapart"],
  },
  {
    id: "housing_documents",
    topic: "housing",
    time: "About 1 hour",
    where: "At home",
    group: "housing",
    overlay: "strong",
    doFirst: true,
    title: "Prepare what landlords usually ask for",
    summary: "ID, proof of studies, proof of funds and a guarantor, often.",
    why: "Having your documents ready makes it quicker to apply. Requirements vary between landlords and platforms.",
    prepare: [
      "ID document (passport)",
      "Proof of studies (admission letter)",
      "Proof of income or funds",
      "Guarantor details, if you have one",
    ],
    sources: ["landlordDocuments"],
  },
  {
    id: "housing_guarantor",
    topic: "housing",
    time: "About 20 min",
    where: "Online, Visale",
    group: "housing",
    overlay: "strong",
    title: "Check guarantor options",
    summary: "Schemes such as Visale exist. Check whether you're eligible.",
    why: "Many landlords ask for a guarantor. Some schemes can act as one for eligible students. The scheme decides who qualifies.",
    sources: ["visale"],
    steps: [
      "Check on the Visale site whether you’re eligible. It’s free if you are.",
      "If you aren’t, compare private guarantor services and read their fees.",
      "Keep your guarantor certificate ready for your rental file.",
    ],
  },
  {
    id: "housing_scams",
    topic: "housing",
    time: "5 min",
    where: "In TaupeFR",
    group: "housing",
    overlay: "strong",
    title: "Learn how to spot housing scams",
    summary: "Never pay before you've seen the place and signed a lease.",
    why: "Scams often target students searching from abroad. Be wary of prices far below the area, pressure to decide fast, or requests to pay by money transfer.",
    sources: ["housingScams"],
    steps: [
      "Read the signs of a housing scam in the housing guide.",
      "Only pay after you’ve seen the place (or someone you trust has) and signed a lease.",
      "Never pay by money transfer, gift card or crypto to someone you haven’t met.",
    ],
  },
  {
    id: "housing_long_term",
    topic: "housing",
    time: "A few hours a week",
    where: "Online and visits",
    group: "housing",
    overlay: "soft",
    title: "Find long-term housing",
    summary:
      "You have a temporary place. Keep looking for somewhere longer term.",
    why: "A temporary place is a good start. Some later steps, such as CAF housing aid, usually ask about your main home.",
    sources: ["crousHousing", "studapart"],
    steps: [
      "Set your budget and the areas you’d like to live in.",
      "Search the places in the housing guide and save alerts.",
      "Visit before you sign, and keep your rental file ready.",
    ],
  },

  // ── Stage 1: Preparing to come to France ──
  {
    id: "check_visa",
    topic: "papers",
    time: "About 15 min",
    where: "Online, France-Visas",
    group: 1,
    doFirst: true,
    title: "Check whether you need a visa",
    summary: "It depends on your nationality. The official site tells you.",
    appliesTo: (s) => s.visaNeeded === "not_sure",
    why: "Whether you need a student visa depends on your nationality and your situation. Once you know, update your situation so TaupeFR shows the right steps.",
    sources: ["franceVisas"],
    steps: [
      "Open France-Visas and answer its questions about your nationality and the length of your studies.",
      "Note whether you need a long-stay student visa.",
      "Update your situation so TaupeFR shows the right steps.",
    ],
  },
  {
    id: "apply_visa",
    topic: "papers",
    time: "Several weeks overall",
    where: "Campus France and France-Visas",
    group: 1,
    doFirst: true,
    title: "Apply for your student visa",
    summary: "Through the official procedure for your country.",
    appliesTo: (s) => needsVisa(s) && s.visaStatus === "not_started",
    confirms: "visa_applied",
    why: "In many countries the student visa goes through Campus France and Études en France before the visa appointment. The procedure depends on your country.",
    sources: ["campusFrance", "etudesEnFrance", "franceVisas"],
    steps: [
      "Check whether your country uses the Études en France procedure (with Campus France).",
      "Complete the application and pay any fees asked for.",
      "Book and go to your visa appointment with your documents.",
      "Tell TaupeFR when you’ve applied, and again when you have your visa.",
    ],
  },
  {
    id: "key_documents",
    topic: "papers",
    time: "About 1 hour",
    where: "At home",
    group: 1,
    title: "Gather your key documents",
    summary: "Passport, admission letter, proof of funds.",
    why: "You'll need these for housing, your visa (if you need one) and registration.",
    prepare: ["Passport", "Admission letter", "Proof of funds"],
    sources: ["campusFrance"],
    steps: [
      "Check your passport is valid for your whole stay.",
      "Download or scan your admission letter.",
      "Gather proof of funds: bank statements, a scholarship letter or a sponsor’s letter.",
      "Keep digital copies somewhere safe.",
    ],
  },
  {
    id: "budget",
    topic: "money",
    time: "About 30 min",
    where: "At home",
    group: 1,
    title: "Plan your budget for the first months",
    summary: "Rent, deposit, food, transport and setup costs.",
    why: "The first months often cost more: deposits, setup and waiting for any aid you may be eligible for.",
    sources: ["costOfLiving"],
    steps: [
      "List one-off costs: deposit, first rent, insurance and setup.",
      "List monthly costs: rent, food, transport and phone.",
      "Plan for a few weeks before any aid you may be eligible for arrives.",
    ],
  },
  {
    id: "connect_incoming",
    topic: "community",
    time: "About 10 min",
    where: "TaupeFR community (sample)",
    sample: true,
    group: 1,
    title: "Connect with students heading to Bordeaux",
    summary: "Sample, for demonstration. Meet others making the same move.",
    why: "Students who are moving at the same time can share tips on housing, travel and the first days.",
    steps: [
      "Open the student community page (sample).",
      "Ask questions about housing, travel and your first days.",
      "Plan to meet up once you arrive.",
    ],
    sources: [],
  },

  // ── Stage 2: Getting ready to travel ──
  {
    id: "book_journey",
    topic: "transport",
    time: "About 1 hour",
    where: "Airline or train website",
    group: 2,
    doFirst: true,
    title: "Book your travel to Bordeaux",
    summary: "Your travel to Bordeaux.",
    appliesTo: (s) => !s.travelBooked,
    confirms: "journey_booked",
    why: "Booking early can help with cost and with planning your first days.",
    sources: [],
    steps: [
      "Choose an arrival date before your university welcome, ideally on a weekday.",
      "Compare flights or trains to Bordeaux (Bordeaux-Mérignac airport or Bordeaux Saint-Jean station).",
      "Book, then tell TaupeFR so your plan updates.",
    ],
  },
  {
    id: "first_place_to_stay",
    topic: "housing",
    time: "About 1 hour",
    where: "Online",
    group: 2,
    doFirst: true,
    title: "Arrange where you'll stay when you arrive",
    summary: "A temporary place is fine to start with.",
    appliesTo: noHousingYet,
    why: "Knowing where you'll sleep on your first nights makes arrival much safer.",
    sources: ["crousHousing"],
    steps: [
      "Book somewhere for your first nights: a friend, a hostel or a short stay.",
      "Check how to get there from the airport or station.",
      "Keep the address with your travel documents.",
    ],
  },
  {
    id: "documents_to_carry",
    topic: "papers",
    time: "About 20 min",
    where: "At home",
    group: 2,
    doFirst: true,
    title: "Prepare the documents to carry in your hand luggage",
    summary:
      "Passport, visa if you have one, admission letter, housing details.",
    why: "Keep originals with you, not in checked luggage. Border checks may ask for them.",
    prepare: [
      "Passport (and visa, if you have one)",
      "Admission letter",
      "Housing or first-night address",
      "Proof of funds",
    ],
    sources: ["franceVisas"],
  },
  {
    id: "cvec",
    time: "About 15 min",
    where: "Online, CVEC website",
    group: 2,
    title: "Pay the CVEC student fee, if it applies to you",
    summary: "Paid online. The certificate is asked for at enrolment.",
    why: "Many students must get a CVEC certificate (by paying or by exemption) before enrolling. The official site advises paying close to your actual enrolment. Some students are exempt but still need the certificate.",
    sources: ["cvec"],
    steps: [
      "Check on the CVEC site whether you must pay or are exempt.",
      "Pay online, or get your exemption certificate.",
      "Keep the certificate for your enrolment.",
    ],
    topic: "studies",
  },
  {
    id: "route_to_place",
    topic: "transport",
    time: "About 15 min",
    where: "Online, TBM",
    group: 2,
    title: "Plan your route from the airport or station",
    summary: "How you'll get to your place in Bordeaux.",
    why: "Planning the last part of your journey avoids stress when you land.",
    sources: ["tbm"],
    steps: [
      "From Bordeaux Saint-Jean station, check the tram lines on TBM.",
      "From the airport, check the bus and shuttle options on TBM.",
      "Save your route offline in case you have no data when you land.",
    ],
  },
  {
    id: "money_for_arrival",
    topic: "money",
    time: "About 30 min",
    where: "Your bank",
    group: 2,
    title: "Arrange money for your first days",
    summary: "A card that works in France and some cash.",
    why: "Opening a French bank account can take time. Make sure you can pay for your first days.",
    sources: [],
    steps: [
      "Check your card works in France and tell your bank you’re travelling.",
      "Bring a little cash in euros for your first day.",
      "Set up a low-fee way to move money from home.",
    ],
  },
  {
    id: "first_week_plan",
    time: "About 20 min",
    where: "At home",
    group: 2,
    sources: [],
    steps: [
      "Day 1: get to your accommodation and rest.",
      "Get a French phone number (SIM card or eSIM).",
      "Go to your university’s welcome desk for international students.",
      "Get a transport pass so you can move around Bordeaux.",
      "Start your bank account and any registration your university asks for.",
    ],
    topic: "transport",
    title: "Plan your arrival week",
    summary: "Your first days in Bordeaux, step by step.",
    why: "A short plan makes the first week calmer: somewhere to sleep, a phone number, your university welcome and a way to get around.",
  },
  {
    id: "connect_travelling",
    topic: "community",
    time: "About 10 min",
    where: "TaupeFR community (sample)",
    sample: true,
    group: 2,
    title: "Connect with students heading to Bordeaux",
    summary: "Sample, for demonstration. Meet others making the same move.",
    why: "Students who are moving at the same time can share tips on housing, travel and the first days.",
    steps: [
      "Open the student community page (sample).",
      "Ask questions about housing, travel and your first days.",
      "Plan to meet up once you arrive.",
    ],
    sources: [],
  },

  // ── Stage 3: Arriving in Bordeaux ──
  {
    id: "get_to_place",
    topic: "housing",
    time: "Arrival day",
    where: "In Bordeaux",
    group: 3,
    doFirst: true,
    title: "Get to your accommodation",
    summary: "Your home or your temporary place.",
    why: "Settle in first. Everything else can follow.",
    sources: ["tbm"],
    steps: [
      "Follow the route you planned from the airport or station.",
      "Meet your landlord or host and check the state of the place together.",
      "Find the nearest supermarket and pharmacy.",
    ],
  },
  {
    id: "home_insurance",
    topic: "housing",
    time: "About 30 min",
    where: "Online",
    group: 3,
    appliesTo: (s) => s.accommodation === "secured",
    title: "Get home insurance (assurance habitation)",
    summary: "Most landlords ask for a certificate before you move in.",
    why: "In France, tenants usually have to insure their home. Your landlord tells you what they need.",
    steps: [
      "Check what your lease asks for. Most landlords want a certificate (attestation).",
      "Compare at least two quotes for a student flat or room.",
      "Send the certificate to your landlord before you move in.",
    ],
    sources: [],
  },
  {
    id: "phone_number",
    time: "About 30 min",
    where: "Shop or online",
    group: 3,
    doFirst: true,
    title: "Get a French phone number",
    sources: [],
    steps: [
      "Decide whether you want a SIM card or an eSIM.",
      "Compare monthly plans. No-commitment plans are common in France.",
      "Sign up in a shop or online. You may need ID and a bank card.",
    ],
    topic: "community",
    why: "A French number makes everyday life and some services easier.",
    summary: "SIM card or eSIM. Compare plans before you choose.",
  },
  {
    id: "university_registration",
    time: "Half a day",
    where: "Your university",
    group: 3,
    doFirst: true,
    title: "Go to the university welcome and complete your registration",
    summary: "Your institution tells you what to bring.",
    why: "Registration (inscription administrative) is how you become officially enrolled. Your institution decides what it needs.",
    sources: ["uBordeaux", "uBordeauxMontaigne"],
    steps: [
      "Check your university’s welcome page for dates and documents.",
      "Bring your passport, admission letter and CVEC certificate.",
      "Complete your administrative registration (inscription administrative) and get your student card.",
    ],
    topic: "studies",
  },
  {
    id: "validate_visa",
    topic: "papers",
    time: "About 20 min",
    where: "Online, ANEF",
    group: 3,
    doFirst: true,
    title: "Validate your visa online, if your visa requires it",
    summary:
      "Some long-stay student visas (VLS-TS) must be validated online after arrival.",
    appliesTo: needsVisa,
    why: "A VLS-TS is a long-stay visa that can act as a residence permit once validated. Check what your visa says. The official portal decides which route applies.",
    sources: ["anef"],
    steps: [
      "Check whether your visa says VLS-TS.",
      "If it does, validate it online on ANEF within the deadline shown there.",
      "Pay the fee asked for and keep the confirmation.",
    ],
  },
  {
    id: "bank_options",
    topic: "money",
    time: "About 30 min",
    where: "Online",
    group: 3,
    title: "Compare bank account options",
    why: "A French account can make rent and everyday payments easier. In France there is a legal right to a basic bank account.",
    sources: ["bankAccountRight"],
    steps: [
      "Decide what you need: a French account number (RIB), a card, low fees.",
      "Compare an online bank and a high-street bank.",
      "Check what each asks for (often ID, proof of address and proof of student status).",
    ],
    summary: "Online or high-street. Requirements vary between banks.",
  },

  // ── Stage 4: Settling into Bordeaux ──
  {
    id: "health_insurance",
    topic: "health",
    time: "About 30 min",
    where: "Online, Ameli",
    group: 4,
    doFirst: true,
    title: "Register for French health insurance",
    summary: "Through Ameli's service for foreign students.",
    appliesTo: (s) => s.visaNeeded !== "no",
    why: "Registering lets you get part of your healthcare costs reimbursed. Ameli decides who is eligible.",
    sources: ["ameliStudents"],
    steps: [
      "Create your account on Ameli’s site for foreign students.",
      "Upload the documents it asks for.",
      "Follow Ameli’s next steps and keep your social security number safe.",
    ],
  },
  {
    id: "ehic",
    topic: "health",
    time: "About 10 min",
    where: "Your home health insurer",
    group: 4,
    doFirst: true,
    title: "Check your European Health Insurance Card covers you",
    summary: "For EU, EEA and Swiss students.",
    appliesTo: (s) => s.visaNeeded === "no",
    why: "Students from the EU, EEA or Switzerland may be covered by their European Health Insurance Card. Check what applies to you.",
    sources: ["ameliEhic"],
    steps: [
      "Check your European Health Insurance Card is valid for your whole stay.",
      "Ask your home health insurer whether it covers you while studying abroad.",
      "Keep the card with you.",
    ],
  },
  {
    id: "caf",
    topic: "money",
    time: "About 30 min",
    where: "Online, CAF",
    group: 4,
    doFirst: true,
    title: "Check whether you may be eligible for CAF housing aid",
    summary:
      "CAF (Caisse d'allocations familiales) can help with rent. CAF decides.",
    appliesTo: (s) => s.accommodation === "secured",
    why: "If you're eligible, housing aid can reduce part of your rent. CAF usually asks about your housing, so this comes once your housing is secured.",
    sources: ["caf"],
    steps: [
      "Use CAF’s simulator to see whether you may be eligible.",
      "Apply online with your lease, bank details (RIB) and ID.",
      "CAF decides. An answer can take a few weeks.",
    ],
  },
  {
    id: "open_bank_account",
    topic: "money",
    time: "About 1 hour",
    where: "Bank branch or online",
    group: 4,
    title: "Open a bank account, if you haven't yet",
    summary: "Many services ask for French bank details (a RIB).",
    why: "A RIB (relevé d'identité bancaire) is the document with your French bank details. CAF and landlords often ask for it.",
    sources: ["bankAccountRight"],
    steps: [
      "Book an appointment or apply online.",
      "Bring ID, proof of address and proof of student status.",
      "Get your RIB: landlords and CAF often ask for it.",
    ],
  },
  {
    id: "transport_pass",
    topic: "transport",
    time: "About 15 min",
    where: "TBM website or agency",
    group: 4,
    title: "Get a local transport pass",
    summary: "TBM runs buses and trams in Bordeaux.",
    why: "A pass can be cheaper than single tickets if you travel often.",
    sources: ["tbm"],
    steps: [
      "Check TBM’s passes for students and young people.",
      "Apply online or at a TBM agency.",
      "Renew it monthly or yearly.",
    ],
  },
  {
    id: "choose_doctor",
    topic: "health",
    time: "About 20 min",
    where: "A doctor’s practice",
    group: 4,
    title: "Choose a doctor (médecin traitant)",
    summary: "Your regular doctor in France.",
    why: "Declaring a regular doctor can affect how much of your care is reimbursed.",
    sources: ["ameliDoctor"],
    steps: [
      "Find a general practitioner (médecin généraliste) near you.",
      "At your first visit, ask them to be your médecin traitant.",
      "They declare it to Ameli for you.",
    ],
  },
  {
    id: "essentials_marketplace",
    time: "About 15 min",
    where: "TaupeFR marketplace (sample)",
    sources: [],
    group: 3,
    topic: "community",
    sample: true,
    title: "Get essentials from students leaving Bordeaux",
    summary:
      "Sample, for demonstration. Second-hand items from students who are leaving.",
    why: "Students who are leaving often pass on furniture and kitchen items. It saves money and keeps things in use.",
    steps: [
      "Open the student marketplace (sample listings).",
      "Save the items you need: bedding, kitchen basics, a desk.",
      "Arrange to collect them once you’re in Bordeaux.",
    ],
  },

  // ── Stage 5: Settled and connected ──
  {
    id: "join_student_groups",
    where: "Your university",
    why: "A good way to meet people and feel at home.",
    group: 4,
    topic: "community",
    title: "Join student groups",
    summary: "Student associations and language exchanges.",
    sources: ["studentLife", "languageCentre"],
    steps: [
      "Look at your university’s student associations and international student groups.",
      "Try a language exchange to practise French without pressure.",
      "Go to one event this month.",
    ],
    time: "About 20 min",
  },
  {
    id: "pass_on_items",
    time: "About 15 min",
    where: "TaupeFR marketplace (sample)",
    group: 5,
    why: "Passing things on helps new students settle.",
    sources: [],
    topic: "community",
    sample: true,
    title: "Pass on your items to new students",
    summary: "Sample, for demonstration. Help the next students settle.",
    steps: [
      "List what you no longer need on the student marketplace (sample).",
      "Agree a price, a swap or give it away.",
      "Hand it over to a new student.",
    ],
  },
  {
    id: "guide_newcomers",
    topic: "community",
    time: "About 15 min",
    where: "TaupeFR community (sample)",
    sample: true,
    group: 5,
    title: "Become a guide for newcomers",
    summary:
      "Sample, for demonstration. Share what you’ve learned with the next students.",
    why: "You know what the first weeks feel like. Helping the next students is how the community grows.",
    steps: [
      "Choose the topics you can help with: housing, papers, getting around.",
      "Answer questions from students heading to Bordeaux (sample).",
      "Meet newcomers at the start of term.",
    ],
    sources: [],
  },
  {
    id: "renewal_reminders",
    topic: "papers",
    time: "About 15 min",
    where: "Your calendar",
    group: 5,
    title: "Set reminders for renewals",
    summary:
      "Residence permit (if you have one), CAF yearly update, contracts.",
    why: "Some documents and benefits must be renewed or updated each year. The official organisations set the dates.",
    sources: ["anef", "caf"],
    steps: [
      "Note your residence permit end date, if you have one. Renewals usually start months before.",
      "Note CAF’s yearly update and your lease end date.",
      "Add reminders to your calendar.",
    ],
  },
  {
    id: "emergency_numbers",
    topic: "health",
    time: "2 min",
    where: "Your phone",
    group: 5,
    title: "Save the emergency numbers",
    summary: "112, 15 (medical), 17 (police), 18 (fire).",
    why: "They're free from any phone in France.",
    sources: ["emergencyNumbers"],
    steps: [
      "Save 112 (any emergency), 15 (medical), 17 (police) and 18 (fire).",
      "Save your university’s emergency contact.",
      "Note the nearest hospital.",
    ],
  },
];

export const milestones: Milestone[] = [
  {
    id: "visa_applied",
    group: 1,
    question: "Have you submitted your visa application?",
    appliesTo: (s) => needsVisa(s) && s.visaStatus === "not_started",
    apply: (s) => ({ ...s, visaStatus: "applied" }),
  },
  {
    id: "visa_received",
    group: 1,
    question: "Have you received your visa?",
    advancesStage: true,
    appliesTo: (s) => needsVisa(s) && s.visaStatus !== "received",
    apply: (s) => ({ ...s, visaStatus: "received" }),
  },
  {
    id: "journey_booked",
    group: 2,
    question: "Have you booked your travel to Bordeaux?",
    appliesTo: (s) => !s.travelBooked,
    apply: (s) => ({ ...s, travelBooked: true }),
  },
  {
    id: "arrived_france",
    group: 2,
    question: "Have you arrived in France?",
    appliesTo: (s) => s.location === "outside_france",
    apply: (s) => ({ ...s, location: "in_france" }),
  },
  {
    id: "arrived_bordeaux",
    group: 2,
    question: "Have you arrived in Bordeaux?",
    advancesStage: true,
    appliesTo: (s) => s.location !== "in_bordeaux",
    apply: (s) => ({
      ...s,
      location: "in_bordeaux",
      travelBooked: true,
      firstDaysDone: false,
    }),
  },
  {
    id: "first_days_done",
    group: 3,
    question: "Are your first days in Bordeaux done?",
    advancesStage: true,
    appliesTo: (s) => s.location === "in_bordeaux" && !s.firstDaysDone,
    apply: (s) => ({ ...s, firstDaysDone: true }),
  },
  {
    id: "feel_settled",
    group: 4,
    question: "Do you feel settled in Bordeaux?",
    advancesStage: true,
    appliesTo: (s) => s.location === "in_bordeaux" && !s.settled,
    apply: (s) => ({ ...s, settled: true }),
  },
  {
    id: "accommodation_temporary",
    group: "housing",
    question: "Do you have a temporary place to stay?",
    appliesTo: (s) => s.accommodation === "none",
    apply: (s) => ({ ...s, accommodation: "temporary" }),
  },
  {
    id: "accommodation_secured",
    group: "housing",
    question: "Have you secured a place to live?",
    appliesTo: (s) => s.accommodation !== "secured",
    apply: (s) => ({ ...s, accommodation: "secured" }),
  },
];
