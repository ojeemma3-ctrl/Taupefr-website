"use client";
import { useEffect, useState } from "react";
import {
  ConfirmMilestone,
  Dashboard,
  JourneyPanel,
  scrollToUmbrella,
  stageLabel,
} from "./components/Dashboard.tsx";
import { Assistant } from "./components/Assistant.tsx";
import { Profile } from "./components/Profile.tsx";
import { SituationEditor } from "./components/SituationEditor.tsx";
import { TaskGuide } from "./components/TaskGuide.tsx";
import { Button, Heading } from "./components/ui.tsx";
import { DemoBar, DemoPicker } from "./components/Demo.tsx";
import type { SampleStudent } from "./content/sample-students.ts";
import { platformsFor, rentalFile, scamSigns } from "./content/housing.ts";
import { lastCheckedLabel, sources } from "./content/sources.ts";
import { tasks, type MilestoneId } from "./content/tasks.ts";
import { displayName, type Situation } from "./lib/situation.ts";
import {
  actionForMilestone,
  changeSummary,
  type JourneyActionId,
} from "./lib/journey.ts";
import {
  buildPlan,
  confirmMilestone,
  getStage,
  type Plan,
} from "./lib/stage-engine.ts";
import { parseSaved, save, useSavedRaw } from "./lib/storage.ts";
type View =
  | "welcome"
  | "profile"
  | "demo"
  | "dashboard"
  | "housing"
  | "found"
  | "market"
  | "community"
  | "settled";
function Logo() {
  return (
    <div className="logo">
      <span>τ</span>
      <b>Taupe</b>
      <i>FR</i>
    </div>
  );
}
export default function Home() {
  const [view, setView] = useState<View>("welcome"),
    [situation, setSituation] = useState<Situation | null>(null),
    [editing, setEditing] = useState(false),
    [done, setDone] = useState<string[]>([]),
    [demo, setDemo] = useState<SampleStudent | null>(null),
    [asking, setAsking] = useState<JourneyActionId | null>(null),
    [notice, setNotice] = useState<string | null>(null),
    [guideId, setGuideId] = useState<string | null>(null);
  const nav = (v: View) => setView(v);
  const saved = parseSaved(useSavedRaw());
  // Keep the profile and progress in this browser (see app/lib/storage.ts).
  useEffect(() => {
    // Demo students are never saved, so the visitor's own plan stays intact.
    if (situation && !demo) save({ situation, done });
  }, [situation, done, demo]);
  const plan: Plan | null = situation
    ? buildPlan(situation, new Set(done))
    : null;
  const guide = tasks.find((t) => t.id === guideId) ?? null;
  // What's next: the task after this one on the plan, else the first other one.
  const others = plan?.priorities ?? [];
  const at = others.findIndex((t) => t.id === guideId);
  const guideNext =
    others.slice(at + 1).find((t) => t.id !== guideId) ??
    others.find((t) => t.id !== guideId) ??
    null;
  const toggleDone = (id: string) =>
    setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  // Milestones always ask first. A choice updates the situation and the
  // engine re-runs; "Not yet" changes nothing (docs/PRODUCT_PLAN.md §5).
  const ask = (id: MilestoneId) => {
    const action = actionForMilestone(id);
    if (action) setAsking(action);
  };
  const answer = (id: MilestoneId | null) => {
    setAsking(null);
    if (!situation) return;
    const before = getStage(situation);
    if (!id) {
      setNotice(`No change. You’re still in ${stageLabel(before)}.`);
      return;
    }
    const next = confirmMilestone(situation, id);
    setSituation(next);
    const after = getStage(next);
    if (id === "accommodation_secured" && view === "housing") {
      setNotice(null);
      nav("found");
      return;
    }
    if (id === "feel_settled" && view === "community") {
      setNotice(null);
      nav("settled");
      return;
    }
    if (view !== "dashboard") nav("dashboard");
    setNotice(
      after !== before
        ? `Your plan has moved on. You’re now in ${stageLabel(after)}.`
        : "Thanks. Your plan has been updated.",
    );
  };
  // First-time students answer the sign-up questions; afterwards the
  // situation is edited in one panel (docs/DECISIONS.md, round 2).
  const startProfile = () => setView("profile");
  const saveEdit = (next: Situation) => {
    setEditing(false);
    if (!situation) return;
    setNotice(changeSummary(situation, next, new Set(done)));
    setSituation(next);
    nav("dashboard");
  };
  const startDemo = (st: SampleStudent) => {
    // Sample data, for demonstration. Never saved in the browser.
    setDemo(st);
    setSituation(st.situation);
    setDone(st.doneTaskIds);
    setNotice(null);
    setGuideId(null);
    nav("dashboard");
  };
  const exitDemo = () => {
    setDemo(null);
    setSituation(null);
    setDone([]);
    setNotice(null);
    setGuideId(null);
    nav("welcome");
  };
  const demoBar = demo && (
    <DemoBar
      current={demo}
      onSwitch={startDemo}
      onReset={() => {
        startDemo(demo);
        setNotice(`Reset: ${demo.name}’s plan is back to the start.`);
      }}
      onExit={exitDemo}
    />
  );
  if (view === "welcome")
    return (
      <main className="welcome">
        <nav>
          <Logo />
        </nav>
        <section className="hero">
          <p className="eyebrow">
            For international students moving to Bordeaux
          </p>
          <h1>
            Welcome to France,
            <br />
            <em>before you arrive.</em>
          </h1>
          <p className="lede">
            TaupeFR helps international students see what matters now, what to
            do next and where to do it, from preparing to move to settling into
            life in Bordeaux.
          </p>
          <p className="scope-note">
            TaupeFR is an independent guide and a prototype. It links to
            official services and housing platforms; it doesn&rsquo;t replace
            them or promise any outcome.
          </p>
          <div className="actions">
            {saved && !situation ? (
              <Button
                onClick={() => {
                  setSituation(saved.situation);
                  setDone(saved.done);
                  nav("dashboard");
                }}
              >
                Continue
                {saved.situation.name
                  ? ` as ${displayName(saved.situation.name)}`
                  : ""}
              </Button>
            ) : null}
            <Button quiet={Boolean(saved && !situation)} onClick={startProfile}>
              {saved && !situation ? "Start again" : "Start your journey"}
            </Button>
            <Button quiet onClick={() => nav("demo")}>
              Try a sample student
            </Button>
          </div>
        </section>
        <div className="skyline">
          <div className="river" />
          <div className="building a" />
          <div className="building b" />
          <div className="building c" />
          <i className="pin p1">⌖</i>
          <i className="pin p2">⌖</i>
          <small>Your next chapter starts here</small>
        </div>
      </main>
    );
  if (view === "demo")
    return (
      <DemoPicker
        logo={<Logo />}
        onPick={startDemo}
        onBack={() => nav("welcome")}
      />
    );
  if (view === "profile")
    return (
      <>
        <Profile
          initial={null}
          mode="new"
          logo={<Logo />}
          onDone={(next) => {
            setDone([]);
            setSituation(next);
            setNotice(null);
            nav("dashboard");
          }}
          onCancel={() => nav("welcome")}
        />
        {demoBar}
      </>
    );
  if (view === "found")
    return (
      <>
        <Celebrate
          home
          onNext={() => {
            setSituation((x) => (x ? { ...x, accommodation: "secured" } : x));
            nav("dashboard");
          }}
        />
        {demoBar}
      </>
    );
  if (view === "settled")
    return (
      <>
        <Celebrate onNext={() => nav("dashboard")} />
        {demoBar}
      </>
    );
  return (
    <>
      <Shell
        view={view}
        nav={nav}
        plan={plan}
        situation={situation}
        demo={Boolean(demo)}
        onAction={setAsking}
        onEdit={() => setEditing(true)}
      >
        {notice && view === "dashboard" && (
          <p className="notice" role="status">
            {notice}
            <button className="plain" onClick={() => setNotice(null)}>
              Close
            </button>
          </p>
        )}
        {view === "dashboard" && situation && plan && (
          <Dashboard
            situation={situation}
            plan={plan}
            onUpdate={() => setEditing(true)}
            onToggleDone={toggleDone}
            onAsk={ask}
            onGuide={setGuideId}
            onOpenPlace={nav}
          />
        )}{" "}
        {view === "housing" && (
          <Housing
            situation={situation}
            secured={situation?.accommodation === "secured"}
            onSecured={() => ask("accommodation_secured")}
          />
        )}{" "}
        {view === "market" && <Market nav={nav} />}{" "}
        {view === "community" && (
          <Community
            canConfirmSettled={Boolean(
              situation?.location === "in_bordeaux" && !situation.settled,
            )}
            onSettled={() => ask("feel_settled")}
          />
        )}
      </Shell>
      <Assistant situation={situation} plan={plan} done={done} />
      {guide && situation && (
        <TaskGuide
          key={guide.id}
          task={guide}
          situation={situation}
          next={guideNext}
          onClose={() => setGuideId(null)}
          onDone={(id) => {
            toggleDone(id);
            setGuideId(null);
          }}
          onAsk={(id) => {
            setGuideId(null);
            ask(id);
          }}
          onOpenNext={setGuideId}
          onOpenPlace={(p) => {
            setGuideId(null);
            nav(p);
          }}
        />
      )}
      {asking && situation && (
        <ConfirmMilestone id={asking} situation={situation} onChoose={answer} />
      )}
      {editing && situation && (
        <SituationEditor
          initial={situation}
          onSave={saveEdit}
          onCancel={() => setEditing(false)}
        />
      )}
      {demoBar}
    </>
  );
}
function Shell({
  view,
  nav,
  plan,
  situation,
  demo,
  onAction,
  onEdit,
  children,
}: {
  view: View;
  nav: (v: View) => void;
  plan: Plan | null;
  situation: Situation | null;
  demo: boolean;
  onAction: (id: JourneyActionId) => void;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  // No menu of stages or sections: everything starts from the plan, and
  // other screens are reached from the task that needs them. The greeting
  // lives on the dashboard only; the sidebar holds "My journey".
  return (
    <main className="app">
      <aside>
        <Logo />
        <small className="saved-note">
          {demo
            ? "Sample student · not saved"
            : "Prototype · saved in this browser"}
        </small>
        <nav>
          <button
            onClick={() => nav("dashboard")}
            className={view === "dashboard" ? "active" : ""}
          >
            <span>⌂</span>
            {view === "dashboard" ? "My plan" : "Back to my plan"}
          </button>
        </nav>
        {plan && situation && (
          <JourneyPanel
            plan={plan}
            situation={situation}
            onAction={onAction}
            onEdit={onEdit}
            onPick={(topic) => {
              nav("dashboard");
              setTimeout(() => scrollToUmbrella(topic), 50);
            }}
          />
        )}
      </aside>
      <section className="content">{children}</section>
    </main>
  );
}
function Housing({
  situation,
  secured,
  onSecured,
}: {
  situation: Situation | null;
  secured: boolean;
  onSecured: () => void;
}) {
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const platforms = platformsFor(situation);
  const away = situation && situation.location !== "in_bordeaux";
  return (
    <>
      <Heading
        stage="Housing"
        title="Let’s find your home."
        copy="We’ll show you where to look and help you prepare your application."
      />
      <section className="housing-guide">
        <p className="eyebrow">Your best places to search</p>
        <p className="housing-intro">
          {away
            ? "Platforms you can use from abroad come first."
            : "Now you’re in Bordeaux, you can also visit before you sign."}
        </p>
        <div className="housing-options">
          {platforms.map((p) => {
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
            Having it ready makes you quicker to apply. What’s asked for varies
            between landlords and platforms.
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

        {!secured && (
          <button onClick={onSecured} className="wide button">
            I’ve secured a place <span>→</span>
          </button>
        )}
      </section>
    </>
  );
}
function Market({ nav }: { nav: (v: View) => void }) {
  const [saved, setSaved] = useState<string[]>([]);
  const goods = [
    ["Desk & chair", "€35", "Talence", "▤"],
    ["Kitchen starter kit", "€18", "Bordeaux", "♨"],
    ["City bike", "€75", "Pessac", "♢"],
    ["French textbooks", "Free", "Victoire", "▥"],
  ];
  return (
    <>
      <Heading
        stage="Marketplace"
        title="Settle into your new home."
        copy="An idea we’re testing: students passing on useful things to the next students."
      />
      <p className="sample-label">
        Sample listings, for demonstration. These items aren’t real.
      </p>
      <section className="goods">
        {goods.map(([n, p, l, i]) => (
          <article key={n}>
            <div>{i}</div>
            <small>{l}</small>
            <h3>{n}</h3>
            <b>{p}</b>
            <button
              onClick={() => setSaved((x) => (x.includes(n) ? x : [...x, n]))}
            >
              {saved.includes(n) ? "Saved ✓" : "Save item"}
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
        </div>
        <button onClick={() => nav("community")}>
          Explore the community →
        </button>
      </section>
    </>
  );
}
function Community({
  canConfirmSettled,
  onSettled,
}: {
  canConfirmSettled: boolean;
  onSettled: () => void;
}) {
  const cards = [
    [
      "⌁",
      "Student groups",
      "Course, campus and language groups, often run by students or student associations.",
    ],
    [
      "◌",
      "Local events",
      "Meet people over coffee, sport and shared discoveries.",
    ],
    ["A", "Language exchange", "Practise French without pressure."],
    ["⌂", "University communities", "Know where to turn on campus."],
  ];
  return (
    <>
      <Heading
        stage="Community"
        title="You’re not alone."
        copy="Ideas for finding your people in Bordeaux."
      />
      <section className="feature">
        <div>
          <p className="eyebrow">Idea we’re exploring</p>
          <h2>Student ambassadors.</h2>
          <p>
            We’d like to connect you with students who’ve made the same move.
            This doesn’t exist yet.
          </p>
        </div>
      </section>
      <p className="sample-label">Sample ideas, for demonstration.</p>
      <section className="community">
        {cards.map(([i, n, c]) => (
          <article key={n}>
            <span>{i}</span>
            <b>{n}</b>
            <p>{c}</p>
          </article>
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
      {canConfirmSettled && (
        <section className="banner">
          <div>
            <p className="eyebrow">When you feel settled</p>
            <h2>You’re ready to feel at home.</h2>
          </div>
          <Button onClick={onSettled}>I feel settled</Button>
        </section>
      )}
    </>
  );
}
function Celebrate({
  home = false,
  onNext,
}: {
  home?: boolean;
  onNext: () => void;
}) {
  return (
    <main className="celebrate">
      <Logo />
      <div className="spark">✦　·　✧　·　✦</div>
      <b className="badge">{home ? "⌂" : "✦"}</b>
      <p className="eyebrow">
        {home ? "Housing secured" : "You’ve worked through the main steps"}
      </p>
      <h1>{home ? "Your housing is sorted." : "Welcome to Bordeaux."}</h1>
      <p className="lede">
        {home
          ? "Your plan has been updated. Housing guidance steps back, and your next tasks move up."
          : "Keep TaupeFR handy for renewals, new questions and links to the official services."}
      </p>
      <Button onClick={onNext}>Back to my plan</Button>
    </main>
  );
}
