// The student's main workspace (docs/PRODUCT_PLAN.md §6, simplified on
// 29 Nov 2026). One screen whose content comes from the stage engine: the
// next step, the stage's tasks grouped under topic umbrellas, one compact
// card of milestone questions, and the progress map. Links and "Last
// checked" live in the task guides, not here.

import { useEffect, useState } from "react";
import { stageInfo, type MilestoneId, type Task } from "../content/tasks.ts";
import { displayName, type Situation, type StageId } from "../lib/situation.ts";
import type { Plan } from "../lib/stage-engine.ts";
import { dialogFor, journeyFor, type JourneyActionId } from "../lib/journey.ts";
import {
  oneLineWhy,
  stagesCompletedLine,
  umbrellasFor,
} from "../lib/umbrellas.ts";
import { Button, Heading } from "./ui.tsx";

/** Screens a task can point to. They are reached from tasks, not a menu. */
export type Place = "housing" | "community";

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
  essentials_marketplace: {
    place: "community",
    label: "Open the student marketplace",
  },
  pass_on_items: { place: "community", label: "Open the student marketplace" },
  connect_incoming: { place: "community", label: "Open the student community" },
  connect_travelling: {
    place: "community",
    label: "Open the student community",
  },
  join_student_groups: {
    place: "community",
    label: "Open the student community",
  },
  guide_newcomers: { place: "community", label: "Open the student community" },
};

export const stageLabel = (stage: StageId) =>
  stage === 0
    ? "Coming later"
    : `Stage ${stage} of 5 · ${stageInfo[stage].title}`;

/** How many rows each umbrella shows before "+ See all". */
const FIRST_ROWS = 3;

/** Opens an umbrella on the dashboard and scrolls to it (used by the sidebar). */
export const openUmbrella = (topic: string) => {
  window.dispatchEvent(new CustomEvent("taupe-umbrella", { detail: topic }));
  setTimeout(
    () =>
      document
        .getElementById(`umbrella-${topic}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    60,
  );
};

/**
 * "My journey": the one place for the student's situation. Milestones with
 * their status and a small action when not done, then "Now · Stage X of 5"
 * with this stage's umbrellas. Future stages are never listed. On phones it
 * collapses under a "My journey" button at the top.
 */
export function JourneyPanel({
  plan,
  situation,
  onPick,
  onAction,
  onEdit,
  onCommunity,
}: {
  plan: Plan;
  situation: Situation;
  onPick: (topic: string) => void;
  /** Opens the student community and marketplace page (sample content). */
  onCommunity: () => void;
  onAction: (id: JourneyActionId) => void;
  onEdit: () => void;
}) {
  const [open, setOpen] = useState(false);
  const items = journeyFor(situation);
  const list = plan.stage === 0 ? [] : umbrellasFor(plan, situation);
  return (
    <section
      className={"journey" + (open ? " open" : "")}
      aria-label="My journey"
    >
      <button
        className="journey-toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>My journey</span>
        <small>
          {plan.stage === 0 ? "Still applying" : `Stage ${plan.stage} of 5`}{" "}
          {open ? "▴" : "▾"}
        </small>
      </button>
      <div className="journey-body">
        <h2 className="journey-title">My journey</h2>
        <ul className="milestone-list">
          {items.map((m) => (
            <li key={m.id} className={m.done ? "done" : ""}>
              <span>{m.label}</span>
              <small>{m.status}</small>
              {m.action && (
                <button
                  className="milestone-action"
                  onClick={() => onAction(m.action!.id)}
                >
                  {m.action.label}
                </button>
              )}
            </li>
          ))}
        </ul>
        <button className="plain link edit-situation" onClick={onEdit}>
          Update my situation →
        </button>
        {plan.stage !== 0 && (
          <div className="progress-map">
            <p className="eyebrow">Now · Stage {plan.stage} of 5</p>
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
                    onClick={() => {
                      setOpen(false);
                      onPick(u.topic);
                    }}
                  >
                    <span>{u.title}</span>
                    <small>
                      {u.current ? "You’re here · " + u.status : u.status}
                    </small>
                  </button>
                </li>
              ))}
            </ol>
            <small className="stages-line">
              {stagesCompletedLine(plan.stage)}
            </small>
          </div>
        )}
        <button
          className="community-link"
          onClick={() => {
            setOpen(false);
            onCommunity();
          }}
        >
          <span>Student community</span>
          <small>Sample</small>
        </button>
      </div>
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
  // Only the top-priority umbrella starts open; the others are one-line rows.
  const [unfold, setUnfold] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const handler = (e: Event) => {
      const topic = (e as CustomEvent<string>).detail;
      setUnfold((u) => ({ ...u, [topic]: true }));
    };
    window.addEventListener("taupe-umbrella", handler);
    return () => window.removeEventListener("taupe-umbrella", handler);
  }, []);
  const [ticked, setTicked] = useState<Task | null>(null);
  const { stage, overlay } = plan;
  const name = displayName(situation.name);
  const header = (
    <Heading
      stage={stageLabel(stage)}
      title={name ? `Hi ${name}` : "Hi there"}
      copy={stageInfo[stage].meaning}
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
            {plan.suggestion ? (
              <>
                <p className="next-why">
                  Looks like you’re ready to move on. Your plan only moves on if
                  you say yes.
                </p>
                <button
                  className="mark"
                  onClick={() => onAsk(plan.suggestion!.id)}
                >
                  {suggestionLabel(plan.suggestion.id)} →
                </button>
              </>
            ) : (
              <p className="next-why">
                Nice work. Check “My journey” for anything that has changed.
              </p>
            )}
          </>
        )}
      </section>
      <div className="plan-main">
        <section className="umbrellas">
          {umbrellas
            .filter((u) => u.tasks.length > 0)
            .map((u) => {
              const isOpen = unfold[u.topic] ?? u.current;
              const toggle = () =>
                setUnfold((x) => ({ ...x, [u.topic]: !isOpen }));
              const open = expanded.has(u.topic);
              // The first few rows, always including the next step.
              const rows = open
                ? u.tasks
                : u.tasks.filter((t, i) => i < FIRST_ROWS || t.id === next?.id);
              const isHousing = u.topic === "housing" && overlay;
              if (!isOpen)
                return (
                  <section
                    key={u.topic}
                    id={`umbrella-${u.topic}`}
                    className="umbrella collapsed"
                  >
                    <button
                      className="umbrella-row"
                      aria-expanded={false}
                      onClick={toggle}
                    >
                      <span>{u.title}</span>
                      <small>
                        {u.status} <i aria-hidden="true">›</i>
                      </small>
                    </button>
                  </section>
                );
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
                  <button
                    className="umbrella-head"
                    aria-expanded={true}
                    onClick={toggle}
                  >
                    <h2>
                      {u.title}
                      {isHousing && overlay === "strong" && (
                        <span className="tag">Top priority</span>
                      )}
                    </h2>
                    <small>
                      {u.status} <i aria-hidden="true">⌄</i>
                    </small>
                  </button>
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
      </div>
    </>
  );
}

const suggestionLabel = (id: MilestoneId) =>
  ({
    visa_received: "I’ve got my visa",
    arrived_bordeaux: "I’ve arrived",
    first_days_done: "My first days are done",
    feel_settled: "I feel settled",
  })[id as string] ?? "Answer";

/**
 * The confirmation asked before a milestone changes anything. "Not yet"
 * changes nothing. "I've arrived" asks where the student is now.
 */
export function ConfirmMilestone({
  id,
  situation,
  onChoose,
}: {
  id: JourneyActionId;
  situation: Situation;
  /** The milestone to confirm, or null for "Not yet". */
  onChoose: (milestone: MilestoneId | null) => void;
}) {
  const d = dialogFor(id, situation);
  return (
    <div className="confirm-backdrop" onClick={() => onChoose(null)}>
      <div
        className="confirm-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="eyebrow">Quick check</p>
        <h2 id="confirm-title">{d.question}</h2>
        <p>Your plan updates only if you confirm. You can change it later.</p>
        <div className="confirm-choices">
          {d.choices.map((c) => (
            <button
              key={c.milestone}
              className="mark"
              onClick={() => onChoose(c.milestone)}
            >
              {c.label}
            </button>
          ))}
          <button className="plain" onClick={() => onChoose(null)}>
            Not yet
          </button>
        </div>
      </div>
    </div>
  );
}
