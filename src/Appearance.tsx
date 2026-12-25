import { useState } from "react";
import { Sun, Moon, Monitor, Check } from "lucide-react";
const options = [
  ["light", "Light", Sun],
  ["dark", "Dark", Moon],
  ["system", "System default", Monitor],
] as const;
type Preference = (typeof options)[number][0];
declare global {
  interface Window {
    repwellAppearance: {
      get: () => Preference;
      set: (value: Preference) => boolean;
    };
  }
}
export function Appearance() {
  const [choice, choose] = useState(window.repwellAppearance.get);
  const [saved, persisted] = useState(true);
  return (
    <section>
      <fieldset>
        <legend className="text-lg font-bold mb-1">Appearance</legend>
        {options.map(([value, label, Icon]) => (
          <label key={value} className="appearance-option">
            <input
              type="radio"
              name="appearance"
              value={value}
              checked={choice === value}
              onChange={() => {
                choose(value);
                persisted(window.repwellAppearance.set(value));
              }}
            />
            <Icon size={20} />
            <span className="grow">{label}</span>
            {choice === value && <Check size={20} />}
          </label>
        ))}
        {!saved && (
          <small>
            Storage unavailable. This appearance will last until reload.
          </small>
        )}
      </fieldset>
    </section>
  );
}
