// One reusable guide for every task (docs/PRODUCT_PLAN.md §6): what it is,
// why it matters, whether it applies to you, what to prepare, the steps,
// where to do it, sources with "Last checked", who decides, and what's next.

import { useState } from "react";
import {
  PICKS_DISCLOSURE,
  PICKS_PROTOTYPE,
  picksFor,
} from "../content/picks.ts";
import { lastCheckedLabel, sources } from "../content/sources.ts";
import type { MilestoneId, Task } from "../content/tasks.ts";
import { appliesNote } from "../lib/applies.ts";
import type { Situation } from "../lib/situation.ts";
import { taskPlaces, type Section as Place } from "../lib/sections.ts";

export function TaskGuide({
  task,
  situation,
  next,
  onClose,
  onDone,
  onAsk,
  onOpenNext,
  onOpenPlace,
}: {
  task: Task;
  situation: Situation;
  /** The next task on the plan, if any. */
  next: Task | null;
  onClose: () => void;
  onDone: (id: string) => void;
  onAsk: (id: MilestoneId) => void;
  onOpenNext: (id: string) => void;
  onOpenPlace: (place: Place) => void;
}) {
  const place = taskPlaces[task.id];
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const links = task.sources
    .filter((id) => !picksFor[task.id]?.picks.some((p) => p.source === id))
    .map((id) => sources[id]);
  const official = links.some((s) => s.kind === "official");
  const picks = picksFor[task.id];
  return (
    <div className="guide-backdrop" onClick={onClose}>
      <aside
        className="task-guide caf-guide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <div>
            <p className="eyebrow">
              TaupeFR guide ·{" "}
              {task.group === "housing"
                ? "Housing"
                : `Stage ${task.group} of 5`}
            </p>
            <h2 id="guide-title">{task.title}</h2>
            {task.sample && (
              <span className="sample-label">Sample, for demonstration</span>
            )}
            <p>{task.summary}</p>
            <p className="guide-meta">
              {task.time} · {task.where}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close guide">
            ×
          </button>
        </header>

        <section className="guide-why">
          <p className="eyebrow">Why it matters</p>
          <p>{task.why}</p>
        </section>

        <section className="guide-why applies">
          <p className="eyebrow">Does it apply to you?</p>
          <p>{appliesNote(task, situation)}</p>
        </section>

        {task.prepare && (
          <section className="before">
            <p className="eyebrow">What to prepare</p>
            {task.prepare.map((x) => (
              <label key={x}>
                <input
                  type="checkbox"
                  checked={checked.has(x)}
                  onChange={() =>
                    setChecked((c) => {
                      const n = new Set(c);
                      if (n.has(x)) n.delete(x);
                      else n.add(x);
                      return n;
                    })
                  }
                />{" "}
                <span>{x}</span>
              </label>
            ))}
            <small>
              What’s asked for can vary with your nationality and situation.
            </small>
          </section>
        )}

        {task.steps && (
          <section className="caf-steps guide-steps">
            <p className="eyebrow">Steps</p>
            {task.steps.map((s, i) => (
              <article key={s}>
                <div>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span>
                    <small>{s}</small>
                  </span>
                </div>
              </article>
            ))}
          </section>
        )}

        {picks && (
          <section className="guide-picks">
            <p className="eyebrow">Our picks for you</p>
            <span className="prototype-tag">{PICKS_PROTOTYPE}</span>
            <ul>
              {picks.picks.map((pk) => {
                const src = sources[pk.source];
                return (
                  <li key={pk.source}>
                    <span className="best-for">{pk.bestFor}</span>
                    <a href={src.url} target="_blank" rel="noreferrer">
                      {src.name} ↗
                    </a>
                    <small>{lastCheckedLabel(src)}</small>
                  </li>
                );
              })}
            </ul>
            <div className="compare-route">
              {"place" in picks.compare ? (
                <button
                  className="plain link"
                  onClick={() => onOpenPlace("housing")}
                >
                  {picks.compare.label} →
                </button>
              ) : "source" in picks.compare ? (
                <>
                  <a
                    href={sources[picks.compare.source].url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {picks.compare.label} ↗
                  </a>
                  <small>
                    {lastCheckedLabel(sources[picks.compare.source])}
                  </small>
                </>
              ) : (
                <>
                  <b>{picks.compare.label}</b>
                  <small>{picks.compare.tip}</small>
                </>
              )}
            </div>
            <small className="disclosure">{PICKS_DISCLOSURE}</small>
          </section>
        )}

        {(official || place || links.length > 0) && (
          <section className="guide-where">
            <p className="eyebrow">Where to do it</p>
            {links.length > 0 && (
              <ul className="guide-sources">
                {links.map((s) => (
                  <li key={s.name}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.name} ↗
                      </a>
                    ) : (
                      <b>{s.name}</b>
                    )}
                    <small>
                      {s.kind === "official" ? "Official source" : "Platform"} ·{" "}
                      {s.url ? lastCheckedLabel(s) : "Link to be added"}
                    </small>
                  </li>
                ))}
              </ul>
            )}
            {place && (
              <button onClick={() => onOpenPlace(place.place)}>
                {place.label}
              </button>
            )}
            {official && (
              <small>
                The official organisation decides what applies to you. TaupeFR
                explains the process; it doesn’t make decisions.
              </small>
            )}
          </section>
        )}

        <section className="guide-ask">
          <button
            className="plain link"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("taupe-context", {
                  detail: { taskId: task.id },
                }),
              )
            }
          >
            Ask Taupe about this →
          </button>
        </section>

        <button
          className="mark-caf"
          onClick={() =>
            task.confirms ? onAsk(task.confirms) : onDone(task.id)
          }
        >
          {task.confirms ? "I’ve done this" : "Mark as done"}
        </button>

        {next && (
          <section className="guide-whats-next">
            <p className="eyebrow">What’s next</p>
            <button className="plain link" onClick={() => onOpenNext(next.id)}>
              {next.title} →
            </button>
          </section>
        )}
      </aside>
    </div>
  );
}
