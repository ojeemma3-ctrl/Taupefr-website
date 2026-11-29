// "Update my situation": one panel with every answer pre-filled, a live
// preview of the plan, and Cancel / Save changes. The sign-up questions
// are only for first-time students (docs/DECISIONS.md, round 2).

import { useState } from "react";
import { previewLine } from "../lib/journey.ts";
import { finishSituation, visibleQuestions } from "../lib/profile-questions.ts";
import type { HousingPrefs, Situation } from "../lib/situation.ts";
import { PrefsFields } from "./PrefsFields.tsx";

export function SituationEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: Situation;
  onSave: (s: Situation) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Situation>(initial);
  const [name, setName] = useState(initial.name ?? "");
  const [prefs, setPrefs] = useState<HousingPrefs>(initial.prefs ?? {});
  // The same rules as sign-up decide which rows show (visa status only if a
  // visa is needed; travel only once the visa is sorted and not in Bordeaux).
  const rows = visibleQuestions(draft, "update");
  const result = { ...finishSituation(draft, name), prefs };
  return (
    <div className="editor-backdrop" onClick={onCancel}>
      <aside
        className="editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <div>
            <p className="eyebrow">Update my situation</p>
            <h2 id="editor-title">Change what’s different.</h2>
          </div>
          <button onClick={onCancel} aria-label="Close">
            ×
          </button>
        </header>
        <div className="editor-rows">
          <label className="editor-row">
            <b>Your first name (optional)</b>
            <input
              className="name-input"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your first name"
            />
          </label>
          {rows.map((q) => (
            <fieldset key={q.id} className="editor-row">
              <legend>{q.title}</legend>
              <div className="editor-options">
                {q.options.map((o) => {
                  const on = draft[q.field] === o.value;
                  return (
                    <button
                      key={o.label}
                      className={on ? "selected" : ""}
                      aria-pressed={on}
                      onClick={() =>
                        setDraft((d) => ({ ...d, [q.field]: o.value }))
                      }
                    >
                      {on ? "✓ " : ""}
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <div className="editor-prefs">
            <p className="eyebrow">What you’re looking for (housing)</p>
            <PrefsFields value={prefs} onChange={setPrefs} />
          </div>
        </div>
        <footer>
          <p className="editor-preview" role="status">
            {previewLine(result)}
          </p>
          <div>
            <button className="plain" onClick={onCancel}>
              Cancel
            </button>
            <button className="mark" onClick={() => onSave(result)}>
              Save changes
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
