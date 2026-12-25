import { ask } from "./dialog";
import { blank, copy, type Session, type Data } from "./types";
import { starters } from "./library";
import { Summary } from "./History";
import { totals } from "./math";
export function Workout({
  d,
  start,
  edit,
  save,
}: {
  d: Data;
  start: (w?: Session) => void;
  edit: (w: Session) => void;
  save: (p: Partial<Data>) => boolean;
}) {
  return (
    <>
      <h1>Workout</h1>
      <button className="wide primary" onClick={() => start()}>
        {d.active ? "Resume active workout" : "+ Start empty workout"}
      </button>
      <h2>My routines</h2>
      <button
        className="wide"
        onClick={() => edit({ ...blank(), title: "New routine" })}
      >
        + Create new routine
      </button>
      {[d.routines, starters].map((xs, k) => (
        <div key={k}>
          {k === 1 && <h2>Starter routines</h2>}
          {xs.map((w) => (
            <section key={w.id}>
              <div className="line">
                <h3 className="grow">{w.title}</h3>
                <button disabled={!!d.active} onClick={() => start(w)}>
                  Start
                </button>
              </div>
              <p>
                {w.items
                  .map((i) => d.exercises.find((e) => e.id === i.id)?.name)
                  .join(" · ")}
              </p>
              <div className="line">
                <button
                  onClick={() =>
                    edit(
                      k
                        ? {
                            ...copy(w),
                            items: w.items.map((i) => ({ ...i, rest: d.rest })),
                          }
                        : w,
                    )
                  }
                >
                  {k ? "Customize" : "Edit"}
                </button>
                {!k && (
                  <>
                    <button
                      onClick={() =>
                        save({
                          routines: [
                            { ...copy(w), title: w.title + " copy" },
                            ...xs,
                          ],
                        })
                      }
                    >
                      Duplicate
                    </button>
                    <button
                      className="danger"
                      onClick={async () =>
                        (await ask("Delete routine?")) &&
                        save({ routines: xs.filter((x) => x !== w) })
                      }
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </section>
          ))}
        </div>
      ))}
    </>
  );
}
export function Finish({
  w,
  d,
  update,
  commit,
  back,
  discard,
}: {
  w: Session;
  d: Data;
  update: (s: Session) => void;
  commit: () => void;
  back: () => void;
  discard: () => void;
}) {
  return (
    <>
      <h1>Workout summary</h1>
      <label>
        Title
        <input
          value={w.title}
          onChange={(e) => update({ ...w, title: e.target.value })}
        />
      </label>
      <Summary d={d} w={w} full />
      <textarea
        placeholder="Workout notes"
        value={w.notes}
        onChange={(e) => update({ ...w, notes: e.target.value })}
      />
      <p>Only checked sets will be saved.</p>
      <button
        className="primary wide"
        disabled={!w.title.trim() || !totals([w]).sets}
        onClick={commit}
      >
        Save workout
      </button>
      <button className="wide" onClick={back}>
        Continue editing
      </button>
      <button className="danger wide" onClick={discard}>
        Discard workout
      </button>
    </>
  );
}
