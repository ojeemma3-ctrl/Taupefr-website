// "My journey", the dashboard in the original layout (docs/DECISIONS.md,
// 29 Nov 2026, round 4). Its content comes from the stage engine: the
// header with the stage, the next recommended action, and "This stage"
// cards with only the current stage's tasks, grouped by section. Future
// stages are never listed.

import { stageInfo, type MilestoneId } from "../content/tasks.ts";
import { displayName, type Situation, type StageId } from "../lib/situation.ts";
import type { Plan } from "../lib/stage-engine.ts";
import { dialogFor, journeyFor, type JourneyActionId } from "../lib/journey.ts";
import {
  sectionTasks,
  sectionTitles,
  visibleSections,
  type Section,
} from "../lib/sections.ts";
import { oneLineWhy } from "../lib/umbrellas.ts";
import { Button, Heading } from "./ui.tsx";

export const stageLabel = (stage: StageId) =>
  stage === 0
    ? "Coming later"
    : `Stage ${stage} of 5 · ${stageInfo[stage].title}`;

/** The "Stage progress: X of Y done" bar. Counts this stage only. */
export function StageProgress({ plan }: { plan: Plan }) {
  const { done, total } = plan.progress;
  return (
    <div className="stage-progress">
      <span>
        Stage progress: <b>{`${done} of ${total} done`}</b>
      </span>
      <div className="setup-bar">
        <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

export function Dashboard({
  situation,
  plan,
  onUpdate,
  onAction,
  onAsk,
  onGuide,
  onOpen,
}: {
  situation: Situation;
  plan: Plan;
  onUpdate: () => void;
  onAction: (id: JourneyActionId) => void;
  onAsk: (id: MilestoneId) => void;
  onGuide: (id: string) => void;
  onOpen: (section: Section) => void;
}) {
  const { stage } = plan;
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

  const next = plan.priorities[0] ?? null;
  const doneIds = new Set(plan.done.map((t) => t.id));
  const journey = journeyFor(situation);
  const doneSoFar = journey.filter((m) => m.done).map((m) => `${m.label} ✓`);
  // Milestone quick checks (each asks to confirm first), such as "I've arrived".
  const pending = journey.filter((m) => !m.done && m.action);
  const sections = visibleSections(plan, situation)
    .map((s) => ({ id: s, tasks: sectionTasks(plan, s) }))
    .filter((s) => s.tasks.length > 0);

  return (
    <>
      {header}
      <StageProgress plan={plan} />
      <section className="journey-next">
        <div>
          <p className="eyebrow">Next recommended action</p>
          {next ? (
            <>
              <h2>{next.title}</h2>
              <p>{oneLineWhy(next)}</p>
              <Button onClick={() => onGuide(next.id)}>
                Continue my journey
              </Button>
            </>
          ) : (
            <>
              <h2>You’ve done everything on your list for this stage.</h2>
              {plan.suggestion ? (
                <>
                  <p>
                    Looks like you’re ready to move on. Your plan only moves on
                    if you say yes.
                  </p>
                  <Button onClick={() => onAsk(plan.suggestion!.id)}>
                    {suggestionLabel(plan.suggestion.id)}
                  </Button>
                </>
              ) : (
                <p>
                  Nice work. If something has changed, update your situation.
                </p>
              )}
            </>
          )}
        </div>
        <aside>
          <p className="eyebrow">Done so far</p>
          <b>{doneSoFar.join(" · ") || "Nothing yet"}</b>
          {pending.length > 0 && (
            <div className="milestone-actions">
              {pending.map((m) => (
                <button
                  key={m.id}
                  className="milestone-action"
                  onClick={() => onAction(m.action!.id)}
                >
                  {m.action!.label}
                </button>
              ))}
            </div>
          )}
        </aside>
      </section>
      <section className="smart-order">
        <div>
          <p className="eyebrow">This stage</p>
          <h2>Only what matters now.</h2>
        </div>
        <div className="order-columns">
          {sections.map(({ id, tasks }) => {
            const doneHere = tasks.filter((t) => doneIds.has(t.id)).length;
            return (
              <article key={id} className="stage-card">
                <small>{sectionTitles[id]}</small>
                <b>
                  {doneHere} of {tasks.length} done
                </b>
                <ul>
                  {tasks.map((t) => (
                    <li key={t.id} className={doneIds.has(t.id) ? "done" : ""}>
                      <i aria-hidden="true">
                        {doneIds.has(t.id)
                          ? "✓"
                          : t.id === next?.id
                            ? "→"
                            : "○"}
                      </i>
                      {t.title}
                    </li>
                  ))}
                </ul>
                <button className="plain link" onClick={() => onOpen(id)}>
                  Open {sectionTitles[id]} →
                </button>
              </article>
            );
          })}
        </div>
      </section>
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
