// The situation questions, for the first sign-up and for "Update my
// situation". The questions and their rules live in app/lib/profile-questions.ts.

import { useState } from "react";
import {
  finishSituation,
  questions,
  settledQuestion,
  visibleQuestions,
  type Question,
} from "../lib/profile-questions.ts";
import { emptySituation, type Situation } from "../lib/situation.ts";

export function Profile({
  initial,
  mode,
  onDone,
  onCancel,
  logo,
}: {
  initial: Situation | null;
  mode: "new" | "update";
  onDone: (s: Situation) => void;
  onCancel: () => void;
  logo: React.ReactNode;
}) {
  const [draft, setDraft] = useState<Situation>(initial ?? emptySituation);
  // Which questions the student has answered on this run (so nothing is pre-picked at sign-up).
  const [answered, setAnswered] = useState<Set<string>>(
    () =>
      new Set(
        mode === "update"
          ? [...questions, settledQuestion].map((q) => q.id)
          : [],
      ),
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [step, setStep] = useState(0);

  const visible = visibleQuestions(draft, mode);
  // Step 0 is the optional name; then one step per visible question.
  const total = visible.length + 1;
  const index = Math.min(step, total - 1);
  const q = index === 0 ? null : visible[index - 1];
  const isLast = index === total - 1;

  const finish = () => onDone(finishSituation(draft, name));
  const next = () => (isLast ? finish() : setStep(index + 1));
  const back = () => (index === 0 ? onCancel() : setStep(index - 1));

  const pick = (question: Question, value: string | boolean) => {
    setDraft((d) => ({ ...d, [question.field]: value }));
    setAnswered((a) => new Set(a).add(question.id));
  };
  const selected = (question: Question, value: string | boolean) =>
    answered.has(question.id) && draft[question.field] === value;

  return (
    <main className="onboard">
      <header>
        {logo}
        <b>
          Step {index + 1} of {total}
        </b>
        <div className="bar">
          <i style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
      </header>
      <section>
        <p className="eyebrow">
          {mode === "update"
            ? "Update my situation"
            : "Let’s make this personal"}
        </p>
        {q === null ? (
          <>
            <h1>What should we call you?</h1>
            <p>
              Optional. It’s only used to greet you, and stays in this browser.
            </p>
            <input
              className="name-input"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && next()}
              placeholder="Your first name"
              aria-label="Your first name (optional)"
            />
          </>
        ) : (
          <>
            <h1>{q.title}</h1>
            <p>
              {q.help ??
                "Choose the option that best fits your situation. You can change it later."}
            </p>
            <div className="choices">
              {q.options.map((o) => (
                <button
                  onClick={() => pick(q, o.value)}
                  className={selected(q, o.value) ? "selected" : ""}
                  key={o.label}
                >
                  {selected(q, o.value) ? "✓" : "○"} <span>{o.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <footer>
          <button className="plain" onClick={back}>
            {index === 0 && mode === "update" ? "Cancel" : "← Back"}
          </button>
          <button disabled={q !== null && !answered.has(q.id)} onClick={next}>
            {q === null && !name.trim()
              ? "Skip →"
              : isLast
                ? mode === "update"
                  ? "Save →"
                  : "See my plan →"
                : "Continue →"}
          </button>
        </footer>
      </section>
    </main>
  );
}
