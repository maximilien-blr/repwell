import { ask, inform } from "./dialog";
import { Appearance } from "./Appearance";
import type { ProfileProps } from "./App";
import { Numeric } from "./common";
import { decode, encode } from "./storage";
import { day } from "./stats";
export function Settings({ d, save, swap, demo, raw, notify }: ProfileProps) {
  function download() {
    const url = URL.createObjectURL(
      new Blob([raw ?? encode(d)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "repwell-" + (demo ? "demo-" : "") + day(Date.now()) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function restore(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      inform("Backup exceeds the 10 MiB import limit. Data unchanged.");
      return;
    }
    try {
      const next = decode(await file.text());
      next.workouts.sort((a, b) => b.date - a.date);
      if (
        (await ask(
          "Replace all " +
            (demo ? "demo" : "personal") +
            " data, including any active workout, with this backup of " +
            next.workouts.length +
            " workouts?",
        )) &&
        save(next, true)
      )
        notify("Backup restored");
    } catch {
      inform("Invalid or unsupported backup. Data unchanged.");
    }
  }
  return (
    <>
      <h1>Settings</h1>
      <Appearance />
      <section>
        <label>
          Display name
          <input
            value={d.name}
            onChange={(e) => save({ name: e.target.value })}
          />
        </label>
        <label>
          Default rest in seconds
          <Numeric
            max={3600}
            label="Default rest"
            value={d.rest}
            set={(rest) => save({ rest })}
          />
        </label>
        <p>Metric · kilograms</p>
      </section>
      <section>
        <h3>Local data</h3>
        <p>
          Stored only on this device. Save a backup before clearing site data or
          changing devices.
        </p>
        <button className="wide" onClick={download}>
          Export JSON backup
        </button>
        <label>
          Import JSON backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void restore(f);
              e.target.value = "";
            }}
          />
        </label>
      </section>
      <button className="wide" onClick={swap}>
        {demo ? "Exit demo" : "Explore separate demo"}
      </button>
      <p>Repwell 1.0 · Offline workout log</p>
      <small>
        Rest is recalculated when you return. No background alarms. Warm-ups
        count toward totals but never earn medals.
      </small>
    </>
  );
}
