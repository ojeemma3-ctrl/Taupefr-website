// The "Tell us what you're looking for" answers, used on Find housing and
// in "Update my situation". Every answer is optional and can change later.

import { prefQuestions } from "../content/prefs.ts";
import type { HousingPrefs } from "../lib/situation.ts";

const keys = ["budget", "type", "roommate", "arrival", "campus"] as const;

export function PrefsFields({
  value,
  onChange,
}: {
  value: HousingPrefs;
  onChange: (next: HousingPrefs) => void;
}) {
  return (
    <div className="prefs-fields">
      {keys.map((k) => {
        const q = prefQuestions[k];
        if (k === "arrival")
          return (
            <label key={k} className="editor-row prefs-row">
              <b>{q.title}</b>
              <select
                value={value.arrival ?? ""}
                onChange={(e) =>
                  onChange({ ...value, arrival: e.target.value || undefined })
                }
              >
                <option value="">Choose a month</option>
                {q.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          );
        return (
          <fieldset key={k} className="editor-row prefs-row">
            <legend>{q.title}</legend>
            <div className="editor-options">
              {q.options.map((o) => {
                const on = value[k] === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    className={on ? "selected" : ""}
                    aria-pressed={on}
                    onClick={() =>
                      onChange({ ...value, [k]: on ? undefined : o.value })
                    }
                  >
                    {on ? "✓ " : ""}
                    {o.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
