import { ask } from "./dialog";
import { useState } from "react";
import {
  ChevronRight,
  ChartNoAxesColumn,
  Scale,
  CalendarDays,
  Dumbbell,
  Settings2,
} from "lucide-react";
import type { ProfileProps } from "./App";
import { num, clock, totals, scores, metrics, records } from "./math";
import { day, streak, activity } from "./stats";
import { Body, Diagram } from "./Body";
import { Chart } from "./Chart";
import { Summary, Awards } from "./History";
import { Settings } from "./Settings";
import { Numeric } from "./common";
export function Profile(props: ProfileProps) {
  const { d, page, go, id, open } = props,
    ws = d.workouts,
    t = totals(ws),
    weeks = activity(ws);
  if (page === "Settings") return <Settings {...props} />;
  if (page === "Calendar") return <Calendar {...props} />;
  if (page === "Measurements") return <Measurements {...props} />;
  if (page === "Exercise") {
    const e = d.exercises.find((x) => x.id === id)!;
    const history = ws.flatMap((w) =>
      w.items.filter((i) => i.id === id).map((i) => ({ i, w })),
    );
    const rows = history
      .map(({ i, w }) => ({
        name: day(w.date),
        ...Object.fromEntries(scores(i).map((v, k) => [metrics[k], v])),
      }))
      .reverse();
    const awards = records(ws).filter((r) => r.id === id);
    return (
      <>
        <h1>{e.name}</h1>
        <section>
          <div className="map">
            <Diagram e={e} />
          </div>
          <h3>
            {e.muscle} · {e.equipment}
          </h3>
          <p>Secondary · {e.secondary.join(", ") || "—"}</p>
          <p>{e.cue || "Custom exercise"}</p>
          <small>{rows.length} sessions</small>
        </section>
        <Chart
          title="Progress · kg"
          options={Object.fromEntries(metrics.map((x) => [x, x]))}
          rows={rows}
        />
        <h2>Personal bests</h2>
        <section>
          {metrics.map((m, k) => (
            <p key={m}>
              {m} · {num(Math.max(0, ...history.map((x) => scores(x.i)[k])))} kg
            </p>
          ))}
          <small>
            Working sets only. First session establishes your baseline.
          </small>
        </section>
        <h2>History</h2>
        {history.map(({ i, w }) => (
          <section key={w.id}>
            <button onClick={() => open(w)}>
              {day(w.date)} · {w.title}
            </button>
            {i.sets.map((s, k) => (
              <p key={k}>
                {s.kind} · {s.weight} kg × {s.reps}
              </p>
            ))}
            <p>{i.notes}</p>
            <Awards list={awards.filter((r) => r.w === w.id)} />
          </section>
        ))}
      </>
    );
  }
  const chart = (
    <Chart
      title="Last 12 weeks"
      rows={weeks.map((w) => ({ ...w, duration: w.duration / 60 }))}
      options={{
        duration: "Duration (min)",
        volume: "Volume (kg)",
        sets: "Sets",
        reps: "Repetitions",
        count: "Workouts",
      }}
    />
  );
  if (page === "Statistics") {
    const counts: Record<string, number> = {},
      dist = new Map<string, number>();
    for (const w of ws)
      for (const i of w.items) {
        const m = d.exercises.find((e) => e.id === i.id)!.muscle,
          n = i.sets.filter((s) => s.done).length;
        counts[m] = (counts[m] || 0) + n;
        dist.set(i.id, (dist.get(i.id) || 0) + n);
      }
    return (
      <>
        <h1>Statistics</h1>
        {chart}
        <section>
          <h3>Sets by primary muscle</h3>
          <div className="map">
            <Body counts={counts} />
          </div>
          {Object.entries(counts).map(([m, n]) => (
            <p key={m}>
              {m} · {n}
            </p>
          ))}
        </section>
        <section>
          <h3>Exercise distribution</h3>
          {[...dist]
            .sort((a, b) => b[1] - a[1])
            .map(([id, n]) => (
              <p key={id}>
                {d.exercises.find((e) => e.id === id)?.name} · {n} sets (
                {Math.round((100 * n) / t.sets)}%)
              </p>
            ))}
        </section>
      </>
    );
  }
  return (
    <>
      <h1>{d.name || "Profile"}</h1>
      <section>
        <h3>{ws.length} workouts</h3>
        <p>
          {clock(t.duration)} total · {num(t.volume)} kg
        </p>
        <p>
          {streak(ws)} week streak · {weeks[11].count} this week
        </p>
      </section>
      {chart}
      <section>
        {[ChartNoAxesColumn, Dumbbell, Scale, CalendarDays, Settings2].map(
          (Icon, i) => {
            const label = [
              "Statistics",
              "Exercises",
              "Measurements",
              "Calendar",
              "Settings",
            ][i];
            return (
              <button
                key={i}
                className="entry line w-full"
                onClick={() => go(label)}
              >
                <Icon />
                <span className="grow text-left">{label}</span>
                <ChevronRight />
              </button>
            );
          },
        )}
      </section>
    </>
  );
}
function Measurements({ d, save }: ProfileProps) {
  const [date, setDate] = useState(day(Date.now())),
    [weight, set] = useState(d.weights[0]?.weight || 0),
    [edit, index] = useState(-1);
  return (
    <>
      <h1>Body weight</h1>
      <Chart
        title="Weight · kg"
        options={{ weight: "Weight (kg)" }}
        rows={d.weights.map((x) => ({ ...x, name: day(x.date) })).reverse()}
      />
      <section>
        <input
          aria-label="Measurement date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <label className="line">
          <Numeric decimal label="Body weight" value={weight} set={set} />
          kg
        </label>
        <button
          disabled={!weight || !date}
          onClick={() => {
            if (
              save({
                weights: [
                  ...d.weights.filter((_, k) => k !== edit),
                  { date: +new Date(date + "T12:00"), weight },
                ].sort((a, b) => b.date - a.date),
              })
            )
              index(-1);
          }}
        >
          {edit < 0 ? "Add measurement" : "Save measurement"}
        </button>
        {edit >= 0 && <button onClick={() => index(-1)}>Cancel</button>}
      </section>
      {d.weights.map((x, k) => (
        <div className="line" key={k}>
          <span className="grow">
            {day(x.date)} · {x.weight} kg
          </span>
          <button
            onClick={() => {
              index(k);
              setDate(day(x.date));
              set(x.weight);
            }}
          >
            Edit
          </button>
          <button
            className="danger"
            onClick={async () => {
              if (
                (await ask("Remove measurement?")) &&
                save({ weights: d.weights.filter((i) => i !== x) })
              )
                index(-1);
            }}
          >
            Remove
          </button>
        </div>
      ))}
    </>
  );
}
function Calendar({ d, open }: ProfileProps) {
  const [date, set] = useState(new Date()),
    y = date.getFullYear(),
    m = date.getMonth();
  return (
    <>
      <h1>Calendar</h1>
      <p>{streak(d.workouts)} week streak</p>
      <section>
        <div className="line justify-between">
          <button onClick={() => set(new Date(y, m - 1, 1))}>‹</button>
          {date.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
          <button onClick={() => set(new Date(y, m + 1, 1))}>›</button>
        </div>
        <div className="grid grid-cols-7 text-center">
          {"MTWTFSS".split("").map((l, k) => (
            <small key={k}>{l}</small>
          ))}
          {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, k) => {
            const x = new Date(y, m, k + 1);
            return (
              <button
                key={k}
                style={{ gridColumn: ((x.getDay() + 6) % 7) + 1 }}
                className={
                  day(+x) === day(+date)
                    ? "primary"
                    : d.workouts.some((w) => day(w.date) === day(+x))
                      ? "marked"
                      : ""
                }
                onClick={() => set(x)}
              >
                {k + 1}
              </button>
            );
          })}
        </div>
      </section>
      {d.workouts
        .filter((w) => day(w.date) === day(+date))
        .map((w) => (
          <Summary key={w.id} d={d} w={w} open={() => open(w)} />
        ))}
    </>
  );
}
