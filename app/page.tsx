"use client";
import { useEffect, useState } from "react";
import {
  ConfirmMilestone,
  Dashboard,
  stageLabel,
} from "./components/Dashboard.tsx";
import {
  Admin,
  Community,
  Housing,
  Market,
  type PageProps,
} from "./components/Sections.tsx";
import { Assistant } from "./components/Assistant.tsx";
import { Profile } from "./components/Profile.tsx";
import { SituationEditor } from "./components/SituationEditor.tsx";
import { TaskGuide } from "./components/TaskGuide.tsx";
import { Button } from "./components/ui.tsx";
import { DemoBar, DemoPicker } from "./components/Demo.tsx";
import type { SampleStudent } from "./content/sample-students.ts";
import { tasks, type MilestoneId, type Task } from "./content/tasks.ts";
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
import {
  sectionTitles,
  stageLine,
  visibleSections,
  type Section,
} from "./lib/sections.ts";
import { parseSaved, save, useSavedRaw } from "./lib/storage.ts";
type View =
  | "welcome"
  | "profile"
  | "demo"
  | "dashboard"
  | Section
  | "found"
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
  const nav = (v: View) => {
    setView(v);
    setNotice(null);
  };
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
    nav("dashboard");
    setNotice(changeSummary(situation, next, new Set(done)));
    setSituation(next);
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
  // The one rule: the student only sees what fits their current stage. A
  // section that doesn't fit (say, after switching sample students) falls
  // back to the dashboard.
  const sections = plan && situation ? visibleSections(plan, situation) : [];
  const page: View =
    view !== "dashboard" && !sections.includes(view as Section)
      ? "dashboard"
      : view;
  // Ticking a routine task marks it done. A task tied to a milestone asks
  // its question instead (docs/PRODUCT_PLAN.md §5).
  const tick = (task: Task) => {
    if (done.includes(task.id) || !task.confirms) toggleDone(task.id);
    else ask(task.confirms);
  };
  const pageProps: PageProps | null =
    plan && situation
      ? {
          plan,
          situation,
          onGuide: setGuideId,
          onTick: tick,
          onAction: setAsking,
          onOpen: nav,
        }
      : null;
  return (
    <>
      <Shell
        view={page}
        nav={nav}
        plan={plan}
        situation={situation}
        sections={sections}
        demo={Boolean(demo)}
      >
        {notice && (
          <p className="notice" role="status">
            {notice}
            <button className="plain" onClick={() => setNotice(null)}>
              Close
            </button>
          </p>
        )}
        {page === "dashboard" && situation && plan && (
          <Dashboard
            situation={situation}
            plan={plan}
            onUpdate={() => setEditing(true)}
            onAction={setAsking}
            onAsk={ask}
            onGuide={setGuideId}
            onOpen={nav}
          />
        )}
        {pageProps && page === "housing" && <Housing {...pageProps} />}
        {pageProps && page === "admin" && <Admin {...pageProps} />}
        {pageProps && page === "market" && <Market {...pageProps} />}
        {pageProps && page === "community" && <Community {...pageProps} />}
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

const icons: Record<Section, string> = {
  housing: "⌂",
  admin: "✓",
  market: "▦",
  community: "◉",
};

/**
 * The original sidebar: My journey, then only the sections that fit the
 * current stage. The student's own name, no institution, and the stage
 * line instead of an invented percentage.
 */
function Shell({
  view,
  nav,
  plan,
  situation,
  sections,
  demo,
  children,
}: {
  view: View;
  nav: (v: View) => void;
  plan: Plan | null;
  situation: Situation | null;
  sections: Section[];
  demo: boolean;
  children: React.ReactNode;
}) {
  const name = displayName(situation?.name ?? "");
  const links: [View, string, string][] = [
    ["dashboard", "⌂", "My journey"],
    ...sections.map((x): [View, string, string] => [
      x,
      icons[x],
      sectionTitles[x],
    ]),
  ];
  const pct =
    plan && plan.progress.total
      ? Math.round((plan.progress.done / plan.progress.total) * 100)
      : 0;
  return (
    <main className="app">
      <aside>
        <button
          className="logo-home"
          onClick={() => nav("dashboard")}
          aria-label="My journey"
        >
          <Logo />
        </button>
        <div className="avatar" aria-hidden="true">
          {(name || "?").charAt(0).toUpperCase()}
        </div>
        <b className="name">
          {name || "Your plan"}
          <small>
            {demo ? "Sample student · not saved" : "Saved in this browser"}
          </small>
        </b>
        <nav>
          {links.map(([v, i, n]) => (
            <button
              onClick={() => nav(v)}
              className={view === v ? "active" : ""}
              aria-current={view === v ? "page" : undefined}
              key={v}
            >
              <span>{i}</span>
              {n}
            </button>
          ))}
        </nav>
        {plan && (
          <div className="mini">
            <small>Your stage</small>
            <b>{stageLine(plan)}</b>
            <div>
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
        <button
          className="help"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("taupe-context", { detail: {} }),
            )
          }
        >
          ? Need help?
        </button>
      </aside>
      <section className="content">{children}</section>
    </main>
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
