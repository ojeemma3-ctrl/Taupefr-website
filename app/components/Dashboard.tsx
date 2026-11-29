// "My journey", in the original design (docs/DECISIONS.md, 29 Nov 2026,
// round 5). It shows only the current step: the journey rail (done ✓ and
// current →, later steps folded into "+ N more steps"), "This step: X of Y
// done", the next recommended action with "Personalised for you", and the
// current step's tasks.

import { personalLine } from "../content/prefs.ts";
import { stageInfo, type MilestoneId } from "../content/tasks.ts";
import { displayName, type Situation, type StageId } from "../lib/situation.ts";
import type { Plan } from "../lib/stage-engine.ts";
import { dialogFor, type JourneyActionId } from "../lib/journey.ts";
import {
  stepProgress,
  stepTasks,
  stepsFor,
  type Step,
  type StepId,
} from "../lib/steps.ts";
import { oneLineWhy } from "../lib/umbrellas.ts";
import { Personalised, StepComplete, TaskCards } from "./StepPages.tsx";
import type { Task } from "../content/tasks.ts";
import { Button, Heading } from "./ui.tsx";

export const stageLabel = (stage: StageId) =>
  stage === 0
    ? "Coming later"
    : `Stage ${stage} of 5 · ${stageInfo[stage].title}`;

export function Dashboard({
  situation,
  plan,
  onUpdate,
  onAction,
  onGuide,
  onTick,
  onOpen,
}: {
  situation: Situation;
  plan: Plan;
  onUpdate: () => void;
  onAction: (id: JourneyActionId) => void;
  onGuide: (id: string) => void;
  onTick: (task: Task) => void;
  onOpen: (id: StepId) => void;
}) {
  const name = displayName(situation.name);
  const steps = stepsFor(situation);
  const step = steps.find((s) => s.state === "current")!;
  const shown = steps.filter((s) => s.state !== "locked");
  const later = steps.filter((s) => s.state === "locked").length;
  const progress = stepProgress(plan, situation, step.id);
  const list = stepTasks(plan, situation, step.id);
  const doneIds = new Set(plan.done.map((t) => t.id));
  const next = list.find((t) => !doneIds.has(t.id)) ?? null;
  const line = personalLine(situation);
  return (
    <>
      <Heading
        stage="Your journey to Bordeaux"
        title={name ? `Hi ${name}` : "Hi there"}
        copy={
          line ||
          "Tell us what you’re looking for in Find housing to personalise your plan."
        }
        action={
          <button className="update-situation" onClick={onUpdate}>
            Update my situation
          </button>
        }
      />
      <section className="journey-engine">
        <div className="journey-rail" aria-label="Your steps">
          {shown.map((s: Step) => (
            <div
              key={s.id}
              className={s.state === "done" ? "passed" : "current"}
            >
              <span>{s.state === "done" ? "✓" : "→"}</span>
              <b>{s.title}</b>
              <small>{s.state === "done" ? "Done" : "Current"}</small>
            </div>
          ))}
          {later > 0 && (
            <div className="locked more-steps">
              <span>+</span>
              <b>
                {later} more {later === 1 ? "step" : "steps"}
              </b>
              <small>Open one at a time</small>
            </div>
          )}
        </div>
        <div className="readiness">
          <p className="eyebrow">This step</p>
          <strong>
            {progress.done} of {progress.total}
          </strong>
          <p>
            done in {step.title}.{" "}
            {progress.total === 0
              ? "Nothing to tick here yet."
              : "One task at a time."}
          </p>
          <div>
            <i
              style={{
                width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </section>
      <section className="journey-next">
        <div>
          <p className="eyebrow">Next recommended action</p>
          {step.id === "admission" ? (
            <>
              <h2>Guidance for applying is coming later.</h2>
              <p>
                For now, TaupeFR helps once you’ve been accepted by a school or
                university in Bordeaux. When that happens, update your
                situation.
              </p>
              <Button onClick={onUpdate}>Update my situation</Button>
            </>
          ) : next ? (
            <>
              <h2>{next.title}</h2>
              <p>{oneLineWhy(next)}</p>
              <Button onClick={() => onGuide(next.id)}>
                Continue my journey
              </Button>
            </>
          ) : (
            <>
              <h2>Everything in {step.title} is ticked.</h2>
              <p>
                {step.id === "community"
                  ? "Nice work. New things will appear here when your situation changes."
                  : "When you’re ready, unlock the next step below."}
              </p>
              <Button onClick={() => onOpen(step.id)}>Open {step.title}</Button>
            </>
          )}
        </div>
        <aside>
          <Personalised
            situation={situation}
            onOpen={() => onOpen("housing")}
          />
        </aside>
      </section>
      {list.length > 0 && (
        <>
          <div className="admin-list-heading">
            <div>
              <p className="eyebrow">This step · {step.title}</p>
              <h2>Only what matters now.</h2>
            </div>
            <button className="plain link" onClick={() => onOpen(step.id)}>
              Open {step.title} →
            </button>
          </div>
          <TaskCards
            tasks={list}
            plan={plan}
            onGuide={onGuide}
            onTick={onTick}
          />
        </>
      )}
      <StepComplete
        plan={plan}
        situation={situation}
        step={step}
        onAction={onAction}
        onUpdate={onUpdate}
      />
    </>
  );
}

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
