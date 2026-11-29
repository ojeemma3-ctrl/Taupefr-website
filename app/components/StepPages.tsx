// The pages behind the step path, in the original design (docs/DECISIONS.md,
// 29 Nov 2026, round 5). Each page shows only its step's tasks from the
// stage engine. Housing platforms are real; marketplace and community
// content is sample content, for demonstration.

import { useState } from "react";
import {
  hasPrefs,
  picksForPrefs,
  prefLabel,
  rentalFileFor,
  scamSignsFor,
} from "../content/prefs.ts";
import { PICKS_DISCLOSURE, PICKS_PROTOTYPE } from "../content/picks.ts";
import { lastCheckedLabel, sources } from "../content/sources.ts";
import type { Task } from "../content/tasks.ts";
import type { JourneyActionId } from "../lib/journey.ts";
import type { HousingPrefs, Situation } from "../lib/situation.ts";
import type { Plan } from "../lib/stage-engine.ts";
import {
  lookBack,
  stepTasks,
  stepTitle,
  unlockActionFor,
  type Step,
  type StepId,
} from "../lib/steps.ts";
import { oneLineWhy } from "../lib/umbrellas.ts";
import { PrefsFields } from "./PrefsFields.tsx";
import { Button, Heading } from "./ui.tsx";

export type StepPageProps = {
  plan: Plan;
  situation: Situation;
  step: Step;
  /** Opens a task's step-by-step guide. */
  onGuide: (id: string) => void;
  /** Marks a routine task done or undone. Milestone tasks ask first. */
  onTick: (task: Task) => void;
  /** Asks a milestone question. Nothing changes unless the student confirms. */
  onAction: (id: JourneyActionId) => void;
  onSavePrefs: (prefs: HousingPrefs) => void;
  onUpdate: () => void;
  onOpen: (id: StepId) => void;
};

/** The first official link of a task, if it has one. */
const officialOf = (task: Task) =>
  task.sources
    .map((id) => sources[id])
    .find((s) => s.kind === "official" && s.url);

/** The original Administration card: status, time, "You'll need", guide and official source. */
export function TaskCards({
  tasks,
  plan,
  onGuide,
  onTick,
}: {
  tasks: Task[];
  plan: Plan;
  onGuide: (id: string) => void;
  onTick: (task: Task) => void;
}) {
  const doneIds = new Set(plan.done.map((t) => t.id));
  const next = tasks.find((t) => !doneIds.has(t.id));
  return (
    <section className="admin">
      {tasks.map((task) => {
        const isDone = doneIds.has(task.id);
        const isNext = task.id === next?.id;
        const official = officialOf(task);
        return (
          <article
            className={
              (isDone ? "complete " : "") + (isNext ? "next-card" : "")
            }
            key={task.id}
          >
            <header>
              <span className="status">
                <b>{isDone ? "✓" : isNext ? "→" : "○"}</b>
                {isDone ? "Done" : isNext ? "Recommended next" : "Not started"}
              </span>
              <small>◷ {task.time}</small>
            </header>
            <h3>{task.title}</h3>
            {task.sample && !task.summary.startsWith("Sample") && (
              <span className="sample-label">Sample, for demonstration</span>
            )}
            <p>{task.summary}</p>
            {task.prepare && task.prepare.length > 0 && (
              <div className="need-list">
                <small>You’ll usually need</small>
                <ul>
                  {task.prepare.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <em>Requirements vary. The official source decides.</em>
              </div>
            )}
            <footer>
              <button onClick={() => onGuide(task.id)}>
                {isDone ? "View guide" : "Start step-by-step guide"}
              </button>
              {official && (
                <a target="_blank" rel="noreferrer" href={official.url}>
                  Official source ↗
                </a>
              )}
            </footer>
            <div className="card-foot">
              {official && <small>{lastCheckedLabel(official)}</small>}
              <button className="plain card-done" onClick={() => onTick(task)}>
                {isDone
                  ? "Undo"
                  : task.confirms
                    ? "I’ve done this"
                    : "Mark as done"}
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

/**
 * "I've done this step: unlock the next one". Shown once the step's tasks
 * are done. It asks the matching milestone question first; "Not yet"
 * changes nothing.
 */
export function StepComplete({
  plan,
  situation,
  step,
  onAction,
  onUpdate,
}: Pick<
  StepPageProps,
  "plan" | "situation" | "step" | "onAction" | "onUpdate"
>) {
  if (step.state !== "current") return null;
  const list = stepTasks(plan, situation, step.id);
  const doneIds = new Set(plan.done.map((t) => t.id));
  if (list.some((t) => !doneIds.has(t.id))) return null;
  const action = unlockActionFor(step.id, situation);
  if (step.id === "community") return null;
  return (
    <section className="banner step-complete">
      <div>
        <p className="eyebrow">Everything in {step.title} is ticked</p>
        <h2>Ready for the next step?</h2>
        <p>
          We’ll ask you one question first. Your plan only moves on if you say
          yes.
        </p>
      </div>
      {action ? (
        <Button onClick={() => onAction(action)}>
          I’ve done this step: unlock the next one
        </Button>
      ) : (
        <Button onClick={onUpdate}>Update my situation</Button>
      )}
    </section>
  );
}

/** A note on a done step's page: it stays open so you can look back. */
function DoneNote({ step, situation }: { step: Step; situation: Situation }) {
  if (step.state !== "done") return null;
  const items = lookBack(step.id, situation);
  return (
    <p className="done-note">
      <b>✓ {step.title} is done.</b>{" "}
      {items.length ? items.join(" · ") + ". " : ""}You can look back here at
      any time.
    </p>
  );
}

const eyebrow = (step: Step) =>
  step.state === "done"
    ? `${step.title} · Done ✓`
    : `${step.title} · Your current step`;

export function AdmissionPage({ step, onUpdate }: StepPageProps) {
  return (
    <>
      <Heading
        stage={eyebrow(step)}
        title={
          step.state === "done" ? "You’ve been accepted." : "Still applying?"
        }
        copy={
          step.state === "done"
            ? "Your offer from a school or university in Bordeaux is the start of your journey."
            : "For now, TaupeFR helps once you’ve been accepted by a school or university in Bordeaux."
        }
      />
      <section className="banner">
        <div>
          <p className="eyebrow">
            {step.state === "done" ? "Admission ✓" : "Coming later"}
          </p>
          <h2>
            {step.state === "done"
              ? "Your next steps follow on from here."
              : "Guidance for applying is coming later."}
          </h2>
          <p>If something has changed, update your situation.</p>
        </div>
        <Button onClick={onUpdate}>Update my situation</Button>
      </section>
    </>
  );
}

/** The step's "Your next step" card and its task cards (Administration, Settling in). */
function StepTasks(props: StepPageProps & { heading: string }) {
  const { plan, situation, step, onGuide, onTick, heading } = props;
  const list = stepTasks(plan, situation, step.id);
  const doneIds = new Set(plan.done.map((t) => t.id));
  const completed = list.filter((t) => doneIds.has(t.id)).length;
  const next = list.find((t) => !doneIds.has(t.id));
  if (step.state !== "current" && !list.length) return null;
  return (
    <>
      <section className="admin-action-system">
        <div className="next-action">
          <p className="eyebrow">Your next step</p>
          {next ? (
            <>
              <span className="next-number">
                {String(list.indexOf(next) + 1).padStart(2, "0")}
              </span>
              <h2>{next.title}</h2>
              <p className="why">
                <b>Why now?</b> {oneLineWhy(next)}
              </p>
              <div className="next-meta">
                <span>
                  ◷ Estimated time <b>{next.time}</b>
                </span>
                <span>⌖ {next.where}</span>
              </div>
              <Button onClick={() => onGuide(next.id)}>Start this step</Button>
            </>
          ) : (
            <>
              <h2>Everything here is ticked.</h2>
              <p className="why">
                When you’re ready, unlock the next step below.
              </p>
            </>
          )}
        </div>
        <div className="setup-progress">
          <p className="eyebrow">This step</p>
          <strong>
            {completed} of {list.length} done
          </strong>
          <div className="setup-bar">
            <i
              style={{
                width: `${list.length ? (completed / list.length) * 100 : 0}%`,
              }}
            />
          </div>
          <small>
            One task at a time. You don’t have to follow a fixed order.
          </small>
        </div>
      </section>
      <div className="admin-list-heading">
        <div>
          <p className="eyebrow">{step.title}</p>
          <h2>{heading}</h2>
        </div>
        <small>{list.length - completed} still to do</small>
      </div>
      <TaskCards tasks={list} plan={plan} onGuide={onGuide} onTick={onTick} />
    </>
  );
}

export function AdminPage(props: StepPageProps) {
  const { step, situation } = props;
  return (
    <>
      <Heading
        stage={eyebrow(step)}
        title="The essentials, made simple."
        copy="Clear actions for the important things to do before and after you arrive."
      />
      <DoneNote step={step} situation={situation} />
      <StepTasks {...props} heading="What to do, one step at a time." />
      <StepComplete {...props} />
    </>
  );
}

// Sample listings, for demonstration. These items aren't real.
const goods = [
  {
    name: "Desk & chair",
    price: "€35",
    area: "Talence",
    icon: "▤",
    kind: "Furniture",
  },
  {
    name: "Kitchen starter kit",
    price: "Free",
    area: "Bordeaux",
    icon: "♨",
    kind: "Kitchen",
  },
  { name: "City bike", price: "Swap", area: "Pessac", icon: "♢", kind: "Bike" },
  {
    name: "French textbooks",
    price: "Free",
    area: "Victoire",
    icon: "▥",
    kind: "Books",
  },
];
const kinds = ["All items", "Furniture", "Kitchen", "Bike", "Books"];

/** The original marketplace, as a give/swap loop between students. */
function Marketplace({ leaving }: { leaving: boolean }) {
  const [kind, setKind] = useState("All items");
  const [saved, setSaved] = useState<string[]>([]);
  const shown = goods.filter((g) => kind === "All items" || g.kind === kind);
  return (
    <section className="marketplace-block" id="marketplace">
      <div className="admin-list-heading">
        <div>
          <p className="eyebrow">Student marketplace</p>
          <h2>
            {leaving
              ? "Pass it on to the next student."
              : "Make your new place yours."}
          </h2>
        </div>
      </div>
      <p className="sample-label">
        Sample, for demonstration. These listings and students aren’t real.
      </p>
      <div className="pills" role="group" aria-label="Filter items">
        {kinds.map((k) => (
          <button
            key={k}
            className={k === kind ? "chosen" : ""}
            aria-pressed={k === kind}
            onClick={() => setKind(k)}
          >
            {k}
          </button>
        ))}
      </div>
      <section className="goods">
        {shown.map((g) => (
          <article key={g.name}>
            <div>{g.icon}</div>
            <small>{g.area} · from a student leaving Bordeaux</small>
            <h3>{g.name}</h3>
            <b>{g.price}</b>
            <button
              onClick={() =>
                setSaved((x) =>
                  x.includes(g.name)
                    ? x.filter((y) => y !== g.name)
                    : [...x, g.name],
                )
              }
            >
              {saved.includes(g.name) ? "Saved ✓" : "Save item"}
            </button>
          </article>
        ))}
      </section>
      <section className="banner exchange">
        <b>↔</b>
        <div>
          <p className="eyebrow">Not just buying</p>
          <h2>
            Give, swap and help
            <br />
            the next student.
          </h2>
          <p>
            Students who are leaving pass things on to students who are
            arriving. When you leave Bordeaux, you can pass yours on too.
          </p>
        </div>
      </section>
    </section>
  );
}

export function SettlingPage(props: StepPageProps) {
  const { step, situation } = props;
  return (
    <>
      <Heading
        stage={eyebrow(step)}
        title="Settle into your new home."
        copy="Health cover, money, getting around, and useful things passed on by other students."
      />
      <DoneNote step={step} situation={situation} />
      <StepTasks {...props} heading="Your settling-in tasks." />
      <StepComplete {...props} />
      <Marketplace leaving={false} />
    </>
  );
}

export function CommunityPage(props: StepPageProps) {
  const { plan, situation, step, onGuide, onTick } = props;
  const list = stepTasks(plan, situation, step.id);
  const doneIds = new Set(plan.done.map((t) => t.id));
  const featured = list.find((t) => t.sample) ?? list[0];
  const cards = list.filter((t) => t !== featured && t.sample);
  const rest = list.filter((t) => !t.sample);
  return (
    <>
      <Heading
        stage={eyebrow(step)}
        title="You’re not alone."
        copy="Find your people, and help the students who come after you."
      />
      <p className="sample-label">
        Sample, for demonstration. There are no real groups or students here
        yet.
      </p>
      {featured && (
        <section className="feature">
          <div>
            <p className="eyebrow">Start here</p>
            <h2>{featured.title}</h2>
            <p>{featured.summary}</p>
            <Button onClick={() => onGuide(featured.id)}>
              {doneIds.has(featured.id) ? "View guide" : "Show me how"}
            </Button>
          </div>
        </section>
      )}
      <section className="community">
        {cards.map((t) => (
          <button key={t.id} onClick={() => onGuide(t.id)}>
            <span>{doneIds.has(t.id) ? "✓" : "◌"}</span>
            <b>{t.title}</b>
            <p>{t.summary}</p>
            <i>→</i>
          </button>
        ))}
        <article className="emergency">
          <span>+</span>
          <b>Emergency numbers in France</b>
          <p>
            112 (any emergency), 15 (medical), 17 (police), 18 (fire). Free from
            any phone.
          </p>
        </article>
      </section>
      {rest.length > 0 && (
        <>
          <div className="admin-list-heading">
            <div>
              <p className="eyebrow">Community</p>
              <h2>Keep on top of things.</h2>
            </div>
          </div>
          <TaskCards
            tasks={rest}
            plan={plan}
            onGuide={onGuide}
            onTick={onTick}
          />
        </>
      )}
      <Marketplace leaving={true} />
    </>
  );
}

/** "Personalised for you": the student's housing answers, or a prompt to add them. */
export function Personalised({
  situation,
  onOpen,
}: {
  situation: Situation;
  onOpen?: () => void;
}) {
  const p = situation.prefs ?? {};
  if (!hasPrefs(situation))
    return (
      <>
        <p className="eyebrow">Personalised for you</p>
        <b>Tell us what you’re looking for</b>
        <small>
          Budget, type of home and where you’ll study shape your housing picks.
        </small>
        {onOpen && (
          <button className="plain link aside-link" onClick={onOpen}>
            Add your answers →
          </button>
        )}
      </>
    );
  return (
    <>
      <p className="eyebrow">Personalised for you</p>
      <b>
        {[
          p.type ? prefLabel("type", p.type) : "",
          p.campus ? prefLabel("campus", p.campus) : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Your housing answers"}
      </b>
      <small>
        {[
          p.budget ? `Budget ${prefLabel("budget", p.budget)}` : "",
          p.arrival && p.arrival !== "not_sure"
            ? `Arriving in ${p.arrival}`
            : "",
          p.roommate
            ? `Flatmates: ${prefLabel("roommate", p.roommate).toLowerCase()}`
            : "",
        ]
          .filter(Boolean)
          .join(" · ")}
      </small>
    </>
  );
}

export function HousingPage(props: StepPageProps) {
  const { plan, situation, step, onGuide, onTick, onAction, onSavePrefs } =
    props;
  const current = step.state === "current";
  const [editing, setEditing] = useState(current && !hasPrefs(situation));
  const [draft, setDraft] = useState<HousingPrefs>(situation.prefs ?? {});
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const list = stepTasks(plan, situation, "housing");
  const { picks, more, why } = picksForPrefs(situation);
  const file = rentalFileFor(situation);
  const p = situation.prefs ?? {};
  return (
    <>
      <Heading
        stage={eyebrow(step)}
        title={
          step.state === "done"
            ? "Your housing is secured."
            : "Let’s find your home."
        }
        copy="Sort housing early. Many later steps ask for an address; some accept a temporary one. Check the official source."
      />
      <DoneNote step={step} situation={situation} />
      <section className="prefs-card">
        <div className="prefs-head">
          <div>
            <p className="eyebrow">Tell us what you’re looking for</p>
            <h2>
              {hasPrefs(situation) && !editing
                ? "Your answers shape this page."
                : "A few answers, and we’ll personalise this page."}
            </h2>
          </div>
          {!editing && (
            <button
              className="plain link"
              onClick={() => {
                setDraft(situation.prefs ?? {});
                setEditing(true);
              }}
            >
              {hasPrefs(situation) ? "Edit" : "Answer"}
            </button>
          )}
        </div>
        {editing ? (
          <>
            <PrefsFields value={draft} onChange={setDraft} />
            <div className="prefs-actions">
              <button className="plain" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button
                className="mark"
                onClick={() => {
                  onSavePrefs(draft);
                  setEditing(false);
                }}
              >
                Save my answers
              </button>
            </div>
            <small>
              Optional. You can change these later here or in “Update my
              situation”.
            </small>
          </>
        ) : (
          <div className="prefs-summary">
            <Personalised situation={situation} />
          </div>
        )}
      </section>

      <section className="housing-guide">
        <div className="guide-picks housing-picks">
          <p className="eyebrow">Our picks for you</p>
          <span className="prototype-tag">{PICKS_PROTOTYPE}</span>
          <p className="housing-intro">{why}</p>
          <div className="housing-options">
            {picks.map((x) => {
              const src = sources[x.source];
              return (
                <article key={x.source}>
                  <span className="best-for">{x.bestFor}</span>
                  <h3>{src.name}</h3>
                  <p>{x.copy}</p>
                  <a href={src.url} target="_blank" rel="noreferrer">
                    Open {src.name} ↗
                  </a>
                  <small>{lastCheckedLabel(src)}</small>
                </article>
              );
            })}
          </div>
          {more.length > 0 && (
            <div className="compare-route">
              <b>Compare all places to search</b>
              <ul>
                {more.map((x) => {
                  const src = sources[x.source];
                  return (
                    <li key={x.source}>
                      <a href={src.url} target="_blank" rel="noreferrer">
                        {src.name} ↗
                      </a>{" "}
                      <span>{x.bestFor}</span>{" "}
                      <small>{lastCheckedLabel(src)}</small>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <small className="disclosure">{PICKS_DISCLOSURE}</small>
        </div>
        <p className="apply-note">
          You apply directly with each platform or landlord. TaupeFR isn’t the
          landlord or guarantor.
        </p>

        <div className="rental-file">
          <p className="eyebrow">Your rental file checklist</p>
          <h2>
            Get your documents ready ({ticked.size} of {file.length})
          </h2>
          <p>
            Landlords usually ask for a “dossier de location” (rental file).
            Having it ready makes you quicker to apply. What’s asked for varies
            between landlords and platforms.
          </p>
          {file.map((x) => (
            <label key={x}>
              <input
                type="checkbox"
                checked={ticked.has(x)}
                onChange={() =>
                  setTicked((t) => {
                    const n = new Set(t);
                    if (n.has(x)) n.delete(x);
                    else n.add(x);
                    return n;
                  })
                }
              />
              <span>{x}</span>
            </label>
          ))}
        </div>

        <div className="alert scam-signs">
          <b>⚠ Signs of a housing scam</b>
          <ul>
            {scamSignsFor(situation).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        <div className="concept-card">
          <span className="concept-tag">Concept</span>
          <h3>Coming with partners</h3>
          <p>
            Homes from partner platforms, matched to
            {p.budget
              ? ` your budget (${prefLabel("budget", p.budget)})`
              : " your budget"}
            {p.arrival && p.arrival !== "not_sure"
              ? ` and your arrival in ${p.arrival}`
              : " and arrival date"}
            . (Concept, not live yet.)
          </p>
        </div>

        {current && situation.accommodation === "none" && (
          <p className="temp-place">
            Found somewhere short term?{" "}
            <button
              className="plain link"
              onClick={() => onAction("accommodation_temporary")}
            >
              I’ve found a temporary place →
            </button>
          </p>
        )}
      </section>
      {list.length > 0 && (
        <>
          <div className="admin-list-heading">
            <div>
              <p className="eyebrow">{stepTitle("housing")}</p>
              <h2>Your housing tasks.</h2>
            </div>
          </div>
          <TaskCards
            tasks={list}
            plan={plan}
            onGuide={onGuide}
            onTick={onTick}
          />
        </>
      )}
      <StepComplete {...props} />
    </>
  );
}
