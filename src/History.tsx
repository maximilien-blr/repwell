import { type Data, type Session } from "./types";
import { records, totals, num, clock } from "./math";
import { activity, streak } from "./stats";
import { Badge } from "./common";
import { Trophy, ChevronRight, Flame } from "lucide-react";
export function Awards({ list }: { list: ReturnType<typeof records> }) {
  return (
    <>
      {list.map((r) => (
        <small className="gold" key={r.label + r.id}>
          <Trophy size={15} /> {r.label} · {num(r.v)} kg
        </small>
      ))}
    </>
  );
}
export function Summary({
  w,
  d,
  awards,
  full = false,
  open,
}: {
  w: Session;
  d: Data;
  awards?: ReturnType<typeof records>;
  full?: boolean;
  open?: () => void;
}) {
  const stats = totals([w]),
    pr =
      awards ??
      records([...d.workouts.filter((x) => x.id !== w.id), w]).filter(
        (r) => r.w === w.id,
      );
  return (
    <section className={open ? "clickable" : ""} onClick={open}>
      {open && (
        <button
          className="line w-full text-left"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
        >
          <h3 className="grow">{w.title}</h3>
          <ChevronRight />
        </button>
      )}
      <small>{new Date(w.date).toLocaleString()}</small>
      <div className="line my-3 font-semibold">
        {clock(w.duration)} · {num(stats.volume)} kg · {stats.sets} sets{" "}
        {pr.length > 0 && (
          <span className="gold">
            <Trophy size={16} />
            {pr.length}
          </span>
        )}
      </div>
      {w.items.map((i) => {
        const e = d.exercises.find((x) => x.id === i.id)!,
          sets = i.sets.filter((s) => s.done);
        if (!sets.length) return null;
        return (
          <div key={i.id} className="entry">
            <div className="line">
              {full && <Badge e={e} />}
              <b>
                {sets.length} × {e.name}
              </b>
            </div>
            {full && (
              <>
                <small>
                  {[e.muscle, ...e.secondary].join(" · ")} · {e.equipment}
                </small>
                {sets.map((s, k) => (
                  <p key={k}>
                    {k + 1}. {s.kind} · {num(s.weight)} kg × {s.reps}
                  </p>
                ))}
                <p>{i.notes}</p>
                <Awards list={pr.filter((r) => r.id === i.id)} />
              </>
            )}
          </div>
        );
      })}
      {full && <p>{w.notes}</p>}
    </section>
  );
}
export function Home({
  d,
  open,
  start,
  exercise,
}: {
  d: Data;
  open: (w: Session) => void;
  start: () => void;
  exercise: (id: string) => void;
}) {
  const a = activity(d.workouts),
    t = a[11],
    all = records(d.workouts),
    recent = all.slice(0, 3);
  const grouped = new Map<string, typeof all>();
  for (const r of all) {
    if (!grouped.has(r.w)) grouped.set(r.w, []);
    grouped.get(r.w)!.push(r);
  }
  return (
    <>
      <h1>{d.name ? "Hi, " + d.name : "Home"}</h1>
      <section className="hero">
        <div className="line justify-between">
          <strong>This week</strong>
          <span className="line">
            <Flame size={18} />
            {streak(d.workouts)} week streak
          </span>
        </div>
        <div className="stats">
          <div>
            Workouts<b>{t.count}</b>
          </div>
          <div>
            Duration<b>{clock(t.duration)}</b>
          </div>
          <div>
            Volume<b>{num(t.volume)} kg</b>
          </div>
        </div>
        <div className="line justify-between">
          {"MTWTFSS".split("").map((l, i) => {
            const date = new Date();
            date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + i);
            return (
              <div
                className={
                  "day " +
                  (d.workouts.some(
                    (w) =>
                      new Date(w.date).toDateString() === date.toDateString(),
                  )
                    ? "trained"
                    : i === (new Date().getDay() + 6) % 7
                      ? "today"
                      : "")
                }
                key={i}
              >
                {l}
                <b>{date.getDate()}</b>
              </div>
            );
          })}
        </div>
      </section>
      <button className="wide primary" onClick={start}>
        {d.active ? "Resume workout" : "+ Start workout"}
      </button>
      {!!recent.length && (
        <>
          <h2>Recent records</h2>
          <section>
            {recent.map((r) => (
              <button
                className="line w-full justify-between"
                key={r.id + r.label + r.w}
                onClick={() => exercise(r.id)}
              >
                {d.exercises.find((e) => e.id === r.id)?.name}
                <Awards list={[r]} />
              </button>
            ))}
          </section>
        </>
      )}
      <h2>History</h2>
      {!d.workouts.length && (
        <section>
          <h3>Your first session starts here</h3>
          <p>
            Log a set and finish your workout to see your history and track
            personal bests.
          </p>
        </section>
      )}
      {d.workouts.map((w) => (
        <Summary
          awards={grouped.get(w.id) ?? []}
          key={w.id}
          d={d}
          w={w}
          open={() => open(w)}
        />
      ))}
    </>
  );
}
