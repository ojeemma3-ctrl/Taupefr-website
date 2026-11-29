// The student's main workspace (docs/PRODUCT_PLAN.md §6, simplified on
// 29 Nov 2026). One screen whose content comes from the stage engine: the
// next step, the stage's tasks grouped under topic umbrellas, one compact
// card of milestone questions, and the progress map. Links and "Last
// checked" live in the task guides, not here.

import { useState } from "react";
import {
  milestones,
  stageInfo,
  type MilestoneId,
  type Task,
} from "../content/tasks.ts";
import { displayName, type Situation, type StageId } from "../lib/situation.ts";
import type { Plan } from "../lib/stage-engine.ts";
import {
  oneLineWhy,
  stagesCompletedLine,
  umbrellasFor,
} from "../lib/umbrellas.ts";
import { Button, Heading } from "./ui.tsx";

/** Screens a task can point to. They are reached from tasks, not a menu. */
export type Place = "housing" | "market" | "community";

export const taskPlaces: Partial<
  Record<string, { place: Place; label: string }>
> = {
  housing_search: { place: "housing", label: "Open the housing guide" },
  housing_documents: {
    place: "housing",
    label: "Open the rental file checklist",
  },
  housing_scams: { place: "housing", label: "See the signs of a housing scam" },
  housing_long_term: { place: "housing", label: "Open the housing guide" },
  essentials_marketplace: { place: "market", label: "Open the marketplace" },
  pass_on_items: { place: "market", label: "Open the marketplace" },
  student_association: { place: "community", label: "Open community" },
  language_exchange: { place: "community", label: "Open community" },
};

export const stageLabel = (stage: StageId) =>
  stage === 0
    ? "Coming later"
    : `Stage ${stage} of 5 · ${stageInfo[stage].title}`;

const situationSummary = (s: Situation) => [
  {
    outside_france: "Outside France",
    in_france: "In France, not yet in Bordeaux",
    in_bordeaux: "In Bordeaux",
  }[s.location],
  {
    yes: {
      not_started: "Visa not started",
      applied: "Visa applied for",
      received: "Visa received",
    }[s.visaStatus],
    no: "No visa needed",
    not_sure: "Not sure about a visa",
  }[s.visaNeeded],
  {
    none: "No housing yet",
    temporary: "Temporary housing",
    secured: "Housing secured",
  }[s.accommodation],
];

/** How many rows each umbrella shows before "+ See all". */
const FIRST_ROWS = 3;

export const scrollToUmbrella = (topic: string) =>
  document
    .getElementById(`umbrella-${topic}`)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

/** The progress map: this stage's umbrellas only, never future stages. */
export function ProgressMap({
  plan,
  situation,
  onPick,
  className = "",
}: {
  plan: Plan;
  situation: Situation;
  onPick: (topic: string) => void;
  className?: string;
}) {
  const list = umbrellasFor(plan, situation);
  return (
    <section className={"progress-map " + className} aria-label="Your progress">
      <p className="eyebrow">Stage {plan.stage} of 5</p>
      <b>{stageInfo[plan.stage].title}</b>
      <ol>
        {list.map((u) => (
          <li key={u.topic}>
            <button
              className={
                (u.current ? "current " : "") +
                (u.status === "✓ Done" || u.status === "Secured"
                  ? "complete"
                  : "")
              }
              aria-current={u.current ? "step" : undefined}
              onClick={() => onPick(u.topic)}
            >
              <span>{u.title}</span>
              <small>
                {u.current ? "You’re here · " + u.status : u.status}
              </small>
            </button>
          </li>
        ))}
      </ol>
      <small className="stages-line">{stagesCompletedLine(plan.stage)}</small>
    </section>
  );
}

function TaskRow({
  task,
  done,
  next,
  onTick,
  onGuide,
}: {
  task: Task;
  done: boolean;
  next: boolean;
  onTick: (task: Task) => void;
  onGuide: (id: string) => void;
}) {
  return (
    <li
      className={
        "task-row" + (done ? " is-done" : "") + (next ? " is-next" : "")
      }
    >
      <button
        className="tick"
        role="checkbox"
        aria-checked={done}
        aria-label={
          done ? `Undo: ${task.title}` : `Mark as done: ${task.title}`
        }
        onClick={() => onTick(task)}
      >
        {done ? "✓" : ""}
      </button>
      <button className="row-open" onClick={() => onGuide(task.id)}>
        <span className="row-title">{task.title}</span>
        <small>
          {task.time} · {task.where}
        </small>
      </button>
      <span className="row-arrow" aria-hidden="true">
        ›
      </span>
    </li>
  );
}

export function Dashboard({
  situation,
  plan,
  onUpdate,
  onToggleDone,
  onAsk,
  onGuide,
  onOpenPlace,
}: {
  situation: Situation;
  plan: Plan;
  onUpdate: () => void;
  onToggleDone: (id: string) => void;
  onAsk: (id: MilestoneId) => void;
  onGuide: (id: string) => void;
  onOpenPlace: (place: Place) => void;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [ticked, setTicked] = useState<Task | null>(null);
  const { stage, overlay } = plan;
  const name = displayName(situation.name);
  const header = (
    <Heading
      stage={stageLabel(stage)}
      title={name ? `Hi ${name}` : "Hi there"}
      copy={stageInfo[stage].meaning}
      action={
        <button className="update-situation" onClick={onUpdate}>
          Update my situation
        </button>
      }
    />
  );
  if (stage === 0)
    return (
      <>
        {header}
        <section className="coming-later">
          <p className="eyebrow">Still applying?</p>
          <h2>Guidance for applying is coming later.</h2>
          <p>
            For now, TaupeFR helps once you&rsquo;ve been accepted by a school
            or university in Bordeaux. When that happens, update your situation
            and your plan will appear here.
          </p>
          <Button onClick={onUpdate}>Update my situation</Button>
        </section>
      </>
    );

  const doneIds = new Set(plan.done.map((t) => t.id));
  const next = plan.priorities[0] ?? null;
  const umbrellas = umbrellasFor(plan, situation);
  // Ticking a routine task marks it done (with Undo). A task tied to a
  // milestone asks its question instead (docs/PRODUCT_PLAN.md §5).
  const tick = (task: Task) => {
    if (doneIds.has(task.id)) {
      onToggleDone(task.id);
      setTicked(null);
    } else if (task.confirms) onAsk(task.confirms);
    else {
      onToggleDone(task.id);
      setTicked(task);
    }
  };
  // One compact card for every milestone question, the suggested one first.
  const questions = [
    ...(plan.suggestion ? [plan.suggestion] : []),
    ...plan.milestones.filter((m) => m.id !== plan.suggestion?.id),
  ];

  return (
    <>
      {header}
      {ticked && doneIds.has(ticked.id) && (
        <p className="notice undo" role="status">
          <span>✓ “{ticked.title}” marked as done.</span>
          <button
            className="plain"
            onClick={() => {
              onToggleDone(ticked.id);
              setTicked(null);
            }}
          >
            Undo
          </button>
        </p>
      )}
      <section className="next-step">
        <p className="eyebrow">Your next step</p>
        {next ? (
          <>
            <h2>{next.title}</h2>
            <p className="next-meta">
              <span>⏱ {next.time}</span>
              <span>⌖ {next.where}</span>
            </p>
            <p className="next-why">{oneLineWhy(next)}</p>
            <button className="mark" onClick={() => onGuide(next.id)}>
              Start this step →
            </button>
          </>
        ) : (
          <>
            <h2>You’ve done everything on your list for this stage.</h2>
            <p className="next-why">
              When you’re ready, answer the question below. Your plan only moves
              on if you say yes.
            </p>
          </>
        )}
      </section>
      <ProgressMap
        className="map-inline"
        plan={plan}
        situation={situation}
        onPick={scrollToUmbrella}
      />
      <div className="plan-grid">
        <section className="umbrellas">
          {umbrellas
            .filter((u) => u.tasks.length > 0)
            .map((u) => {
              const open = expanded.has(u.topic);
              // The first few rows, always including the next step.
              const rows = open
                ? u.tasks
                : u.tasks.filter((t, i) => i < FIRST_ROWS || t.id === next?.id);
              const isHousing = u.topic === "housing" && overlay;
              return (
                <section
                  key={u.topic}
                  id={`umbrella-${u.topic}`}
                  className={
                    "umbrella" +
                    (u.current ? " current" : "") +
                    (isHousing ? " umbrella-housing overlay-" + overlay : "")
                  }
                >
                  <header>
                    <h2>
                      {u.title}
                      {isHousing && overlay === "strong" && (
                        <span className="tag">Top priority</span>
                      )}
                    </h2>
                    <small>{u.status}</small>
                  </header>
                  {isHousing && (
                    <p className="umbrella-intro">
                      {overlay === "strong"
                        ? "We’ll show you where to look and help you prepare your application."
                        : "You have a temporary place. We’ll help you find somewhere longer term."}{" "}
                      <button
                        className="plain link"
                        onClick={() => onOpenPlace("housing")}
                      >
                        Open the housing guide →
                      </button>
                    </p>
                  )}
                  <ul className="task-list">
                    {rows.map((t) => (
                      <TaskRow
                        key={t.id}
                        task={t}
                        done={doneIds.has(t.id)}
                        next={t.id === next?.id}
                        onTick={tick}
                        onGuide={onGuide}
                      />
                    ))}
                  </ul>
                  {(open || rows.length < u.tasks.length) && (
                    <button
                      className="plain see-all"
                      onClick={() =>
                        setExpanded((e) => {
                          const n = new Set(e);
                          if (n.has(u.topic)) n.delete(u.topic);
                          else n.add(u.topic);
                          return n;
                        })
                      }
                    >
                      {open
                        ? "Show less"
                        : `+ See all (${u.tasks.length - rows.length} more)`}
                    </button>
                  )}
                </section>
              );
            })}
        </section>
        <aside className="plan-side">
          {questions.length > 0 && (
            <div className="milestones">
              <p className="eyebrow">Has something changed?</p>
              {questions.map((m) => (
                <button
                  key={m.id}
                  className={m.id === plan.suggestion?.id ? "suggested" : ""}
                  onClick={() => onAsk(m.id)}
                >
                  {m.question}
                  <span>→</span>
                </button>
              ))}
              <small>Your plan only changes if you say yes.</small>
            </div>
          )}
          <div className="situation-card">
            <p className="eyebrow">Your situation</p>
            <b>{situationSummary(situation).join(" · ")}</b>
          </div>
        </aside>
      </div>
    </>
  );
}

/** The confirmation question for a milestone. "Not yet" changes nothing. */
export function ConfirmMilestone({
  id,
  onYes,
  onNo,
}: {
  id: MilestoneId;
  onYes: () => void;
  onNo: () => void;
}) {
  const m = milestones.find((x) => x.id === id);
  if (!m) return null;
  return (
    <div className="confirm-backdrop" onClick={onNo}>
      <div
        className="confirm-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="eyebrow">Quick check</p>
        <h2 id="confirm-title">{m.question}</h2>
        <p>Your plan updates only if you say yes. You can change it later.</p>
        <div>
          <button className="mark" onClick={onYes}>
            Yes
          </button>
          <button className="plain" onClick={onNo}>
            Not yet
          </button>
        </div>
      </div>
    </div>
  );
}
