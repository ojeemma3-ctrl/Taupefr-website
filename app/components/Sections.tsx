// The original layout's pages (Find housing, Administration, Marketplace,
// Community), rebuilt on the stage engine (docs/DECISIONS.md, 29 Nov 2026,
// round 4). Each page shows only the current stage's tasks. Housing
// platforms are real; marketplace and community content is sample content,
// for demonstration.

import { useState } from "react";
import { platformsFor, rentalFile, scamSigns } from "../content/housing.ts";
import { PICKS_DISCLOSURE, PICKS_PROTOTYPE } from "../content/picks.ts";
import { lastCheckedLabel, sources } from "../content/sources.ts";
import { stageInfo, type Task } from "../content/tasks.ts";
import type { JourneyActionId } from "../lib/journey.ts";
import { sectionTasks, type Section } from "../lib/sections.ts";
import type { Situation } from "../lib/situation.ts";
import type { Plan } from "../lib/stage-engine.ts";
import { oneLineWhy } from "../lib/umbrellas.ts";
import { Button, Heading } from "./ui.tsx";

export type PageProps = {
  plan: Plan;
  situation: Situation;
  /** Opens a task's step-by-step guide. */
  onGuide: (id: string) => void;
  /** Marks a routine task done or undone. Milestone tasks ask first. */
  onTick: (task: Task) => void;
  onAction: (id: JourneyActionId) => void;
  onOpen: (section: Section) => void;
};

const stageEyebrow = (plan: Plan, title: string) =>
  `Stage ${plan.stage} of 5 · ${title}`;

/** The first official link of a task, if it has one. */
const officialOf = (task: Task) =>
  task.sources
    .map((id) => sources[id])
    .find((s) => s.kind === "official" && s.url);

/** The original Administration card: status, time, "You'll need", guide and official source. */
function TaskCards({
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

export function Admin({ plan, onGuide, onTick, onOpen }: PageProps) {
  const list = sectionTasks(plan, "admin");
  const doneIds = new Set(plan.done.map((t) => t.id));
  const completed = list.filter((t) => doneIds.has(t.id)).length;
  const next = list.find((t) => !doneIds.has(t.id));
  return (
    <>
      <Heading
        stage={stageEyebrow(plan, "Administration")}
        title="The essentials, made simple."
        copy={`Only the steps for your stage: ${stageInfo[plan.stage].title}.`}
      />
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
              <h2>The admin steps for this stage are done.</h2>
              <p className="why">
                Nice work. New steps appear here when your situation changes.
              </p>
            </>
          )}
        </div>
        <div className="setup-progress">
          <p className="eyebrow">Your progress this stage</p>
          <strong>
            {completed} of {list.length} admin tasks done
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
          <p className="eyebrow">This stage</p>
          <h2>Your admin tasks.</h2>
        </div>
        <small>{list.length - completed} still to do</small>
      </div>
      <TaskCards tasks={list} plan={plan} onGuide={onGuide} onTick={onTick} />
      {plan.stage >= 3 && (
        <section className="banner">
          <div>
            <p className="eyebrow">When you’re ready</p>
            <h2>Make your new place yours.</h2>
            <p>
              Students who are leaving pass on what you need. Sample, for
              demonstration.
            </p>
          </div>
          <Button onClick={() => onOpen("market")}>Browse marketplace</Button>
        </section>
      )}
    </>
  );
}

export function Housing({
  plan,
  situation,
  onGuide,
  onTick,
  onAction,
}: PageProps) {
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const list = sectionTasks(plan, "housing");
  const secured = situation.accommodation === "secured";
  const platforms = platformsFor(situation);
  const picks = platforms.slice(0, 3);
  const more = platforms.slice(3);
  const away = situation.location !== "in_bordeaux";
  return (
    <>
      <Heading
        stage={stageEyebrow(plan, "Find housing")}
        title={secured ? "Your housing is secured." : "Let’s find your home."}
        copy={
          secured
            ? "Here are the housing steps left for this stage."
            : "Sort housing early. Many later steps ask for an address; some accept a temporary one. Check the official source."
        }
      />
      {!secured && (
        <section className="housing-guide">
          <div className="guide-picks housing-picks">
            <p className="eyebrow">Our picks for you</p>
            <span className="prototype-tag">{PICKS_PROTOTYPE}</span>
            <p className="housing-intro">
              {away
                ? "Platforms you can use from abroad come first."
                : "Now you’re in Bordeaux, you can also visit before you sign."}
            </p>
            <div className="housing-options">
              {picks.map((p) => {
                const src = sources[p.source];
                return (
                  <article key={p.source}>
                    <span className="best-for">{p.bestFor}</span>
                    <h3>{src.name}</h3>
                    <p>{p.copy}</p>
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
                  {more.map((p) => {
                    const src = sources[p.source];
                    return (
                      <li key={p.source}>
                        <a href={src.url} target="_blank" rel="noreferrer">
                          {src.name} ↗
                        </a>{" "}
                        <span>{p.bestFor}</span>{" "}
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
              Get your documents ready ({ticked.size} of {rentalFile.length})
            </h2>
            <p>
              Landlords usually ask for a “dossier de location” (rental file).
              Having it ready makes you quicker to apply. What’s asked for
              varies between landlords and platforms.
            </p>
            {rentalFile.map((x) => (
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
              {scamSigns.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>

          <div className="concept-card">
            <span className="concept-tag">Concept</span>
            <h3>Coming with partners</h3>
            <p>
              Homes from partner platforms, matched to your budget and arrival
              date. (Concept, not live yet.)
            </p>
          </div>

          <div className="housing-milestones">
            <p className="eyebrow">Found somewhere?</p>
            <div>
              {situation.accommodation === "none" && (
                <button
                  className="button quiet"
                  onClick={() => onAction("accommodation_temporary")}
                >
                  I’ve found a temporary place <span>→</span>
                </button>
              )}
              <button
                className="button"
                onClick={() => onAction("accommodation_secured")}
              >
                I’ve secured a place <span>→</span>
              </button>
            </div>
            <small>
              We’ll ask you to confirm first. Nothing changes until you do.
            </small>
          </div>
        </section>
      )}
      {list.length > 0 && (
        <>
          <div className="admin-list-heading">
            <div>
              <p className="eyebrow">This stage</p>
              <h2>Your housing steps.</h2>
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
    </>
  );
}

// Sample listings, for demonstration. These items aren't real.
const goods: {
  name: string;
  price: string;
  area: string;
  icon: string;
  kind: string;
}[] = [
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

export function Market({ plan, onGuide, onTick }: PageProps) {
  const [kind, setKind] = useState("All items");
  const [saved, setSaved] = useState<string[]>([]);
  const list = sectionTasks(plan, "market");
  const leaving = plan.stage === 5;
  const shown = goods.filter((g) => kind === "All items" || g.kind === kind);
  const passOn = list.find((t) => t.id === "pass_on_items");
  return (
    <>
      <Heading
        stage={stageEyebrow(plan, "Marketplace")}
        title={
          leaving
            ? "Pass it on to the next student."
            : "Settle into your new home."
        }
        copy="Students who are leaving pass items on to students who are arriving."
      />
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
            {passOn
              ? "You’re settled now. Pass on what you no longer need to students who are arriving."
              : "When you leave Bordeaux, you can pass your things on too."}
          </p>
        </div>
        {passOn && (
          <Button onClick={() => onGuide(passOn.id)}>Pass on your items</Button>
        )}
      </section>
      {list.length > 0 && (
        <>
          <div className="admin-list-heading">
            <div>
              <p className="eyebrow">This stage</p>
              <h2>Your marketplace steps.</h2>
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
    </>
  );
}

export function Community({
  plan,
  situation,
  onGuide,
  onTick,
  onAction,
}: PageProps) {
  const list = sectionTasks(plan, "community");
  const doneIds = new Set(plan.done.map((t) => t.id));
  const [first, ...rest] = list;
  const canSettle =
    situation.location === "in_bordeaux" &&
    situation.firstDaysDone &&
    !situation.settled;
  return (
    <>
      <Heading
        stage={stageEyebrow(plan, "Community")}
        title="You’re not alone."
        copy="Find your people, and help the students who come after you."
      />
      <p className="sample-label">
        Sample, for demonstration. There are no real groups or students here
        yet.
      </p>
      <section className="feature">
        <div>
          <p className="eyebrow">For your stage</p>
          <h2>{first ? first.title : "Meet other new students."}</h2>
          <p>
            {first
              ? first.summary
              : "Other students are arriving in Bordeaux this term too. Ask Taupe for the student groups to look at."}
          </p>
          {first && (
            <Button onClick={() => onGuide(first.id)}>
              {doneIds.has(first.id) ? "View guide" : "Show me how"}
            </Button>
          )}
        </div>
      </section>
      <section className="community">
        {rest.map((t) => (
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
      {list.length > 0 && (
        <p className="community-ticks">
          {list.map((t) => (
            <button
              key={t.id}
              className="plain card-done"
              onClick={() => onTick(t)}
            >
              {doneIds.has(t.id)
                ? `Undo “${t.title}”`
                : `Mark “${t.title}” as done`}
            </button>
          ))}
        </p>
      )}
      {canSettle && (
        <section className="banner">
          <div>
            <p className="eyebrow">When you feel settled</p>
            <h2>You’re ready to feel at home.</h2>
          </div>
          <Button onClick={() => onAction("feel_settled")}>
            I feel settled
          </Button>
        </section>
      )}
    </>
  );
}
