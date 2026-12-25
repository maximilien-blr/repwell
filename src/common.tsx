import { useEffect, useState } from "react";
import { clock, elapsed, left } from "./math";
import type { Session, Timer, Exercise } from "./types";
import { Pause, Play } from "lucide-react";
function useTick() {
  const [, tick] = useState(0);
  useEffect(() => {
    const update = () => tick((n) => n + 1);
    const id = setInterval(update, 500);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
}
export function Watch({ w }: { w: Session }) {
  useTick();
  return <>{clock(elapsed(w))}</>;
}
export function Rest({ t, set }: { t: Timer; set: (t: Timer | null) => void }) {
  useTick();
  const n = left(t);
  function adjust(delta: number) {
    const value = Math.max(0, n + delta);
    set(
      value
        ? {
            end: Date.now() + value * 1000,
            total: Math.max(value, t.total + delta),
            paused: t.paused === null ? null : value,
          }
        : null,
    );
  }
  return (
    <aside>
      <div className="flex items-center justify-between">
        <b>{n ? clock(n) : "Ready"}</b>
        {n > 0 && (
          <>
            <button onClick={() => adjust(-15)}>−15s</button>
            <button
              aria-label={t.paused ? "Resume rest" : "Pause rest"}
              onClick={() =>
                set({
                  ...t,
                  paused: t.paused ? null : n,
                  end: Date.now() + n * 1000,
                })
              }
            >
              {t.paused ? <Play /> : <Pause />}
            </button>
            <button onClick={() => adjust(15)}>+15s</button>
          </>
        )}
        <button onClick={() => set(null)}>{n ? "Skip" : "Done"}</button>
      </div>
      <progress max={t.total || 1} value={n} />
    </aside>
  );
}
export function Numeric({
  value,
  set,
  label,
  decimal = false,
  max = 9999,
}: {
  value: number;
  set: (n: number) => void;
  label: string;
  decimal?: boolean;
  max?: number;
}) {
  const [draft, edit] = useState<string>();
  return (
    <input
      aria-label={label}
      inputMode={decimal ? "decimal" : "numeric"}
      value={draft ?? String(value)}
      onFocus={(e) => e.target.select()}
      onBlur={() => edit(undefined)}
      onChange={(e) => {
        const s = e.target.value.replace(",", ".");
        if (
          (decimal ? /^\d*(\.\d{0,3})?$/ : /^\d*$/).test(s) &&
          Number(s || 0) <= max
        ) {
          edit(s);
          set(Number(s || 0));
        }
      }}
    />
  );
}
export function Badge({ e }: { e: Exercise }) {
  return (
    <span className="badge">
      <Diagram e={e} />
    </span>
  );
}

import { Diagram } from "./Body";
