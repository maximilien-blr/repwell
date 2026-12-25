import { ask } from "./dialog";
import { useState } from "react";
import { Check, ChevronDown, Ellipsis, Plus, Trash2 } from "lucide-react";
import { type Session, type Data, type Block, kinds, newBlock } from "./types";
import { clock, num, totals, previous, records } from "./math";
import { Watch, Numeric, Badge } from "./common";
export type Mode = "live" | "routine" | "edit";
export function Logger({
  w,
  d,
  mode,
  change,
  close,
  finish,
  pick,
  notify,
  discard,
  detail,
}: {
  w: Session;
  d: Data;
  mode: Mode;
  change: (w: Session, rest?: number) => void;
  close: () => void;
  finish: () => void;
  pick: (id?: string) => void;
  notify: (s: string) => void;
  discard: () => void;
  detail: (id: string) => void;
}) {
  const [menu, toggle] = useState("");
  const live = mode === "live",
    routine = mode === "routine",
    stats = totals([w]);
  const history = d.workouts.filter((x) => x.id !== w.id);
  function move(k: number, delta: number) {
    const items = w.items.slice();
    items.splice(k + delta, 0, ...items.splice(k, 1));
    change({ ...w, items });
  }
  return (
    <>
      <header>
        <button aria-label={live ? "Minimize" : "Cancel"} onClick={close}>
          {live ? <ChevronDown /> : "Cancel"}
        </button>
        <strong>
          {live ? "In progress" : routine ? "Routine" : "Edit workout"}
        </strong>
        <button className="primary" onClick={finish}>
          {routine ? "Save" : "Finish"}
        </button>
      </header>
      <input
        className="title"
        aria-label="Title"
        value={w.title}
        placeholder="Name"
        onFocus={(e) => e.target.select()}
        onChange={(e) => change({ ...w, title: e.target.value })}
      />
      {!routine && (
        <div className="stats">
          <div>
            Duration<b>{live ? <Watch w={w} /> : clock(w.duration)}</b>
          </div>
          <div>
            Volume<b>{num(stats.volume)} kg</b>
          </div>
          <div>
            Sets<b>{stats.sets}</b>
          </div>
        </div>
      )}
      {w.items.map((item, k) => {
        const e = d.exercises.find((e) => e.id === item.id)!,
          prev = previous(history, w, item.id);
        function update(p: Partial<Block>, rest?: number) {
          const next = {
            ...w,
            items: w.items.map((i) => (i === item ? { ...i, ...p } : i)),
          };
          if (
            live &&
            rest !== undefined &&
            records([...history, next]).some(
              (r) =>
                r.w === w.id &&
                r.id === item.id &&
                !records([...history, w]).some(
                  (old) =>
                    old.w === r.w &&
                    old.id === r.id &&
                    old.label === r.label &&
                    old.v >= r.v,
                ),
            )
          )
            notify("🏅 New record · " + e.name);
          change(next, rest);
        }
        return (
          <section key={item.id}>
            <div className="line">
              <Badge e={e} />
              <button
                className="grow text-left block"
                onClick={() => detail(e.id)}
              >
                {e.name}
                <small>{e.equipment}</small>
              </button>
              <button
                aria-label="Exercise menu"
                onClick={() => toggle(menu === item.id ? "" : item.id)}
              >
                <Ellipsis />
              </button>
            </div>
            {menu === item.id && (
              <div className="flex flex-wrap">
                <button disabled={!k} onClick={() => move(k, -1)}>
                  ↑ Up
                </button>
                <button
                  disabled={k === w.items.length - 1}
                  onClick={() => move(k, 1)}
                >
                  ↓ Down
                </button>
                <button
                  onClick={async () => {
                    if (await ask("Replace exercise and reset its sets?"))
                      pick(item.id);
                  }}
                >
                  Replace
                </button>
                <button
                  className="danger"
                  onClick={async () =>
                    (await ask("Remove exercise?")) &&
                    change({ ...w, items: w.items.filter((i) => i !== item) })
                  }
                >
                  Remove
                </button>
              </div>
            )}
            <div className="line my-3">
              <input
                placeholder="Exercise notes"
                value={item.notes}
                onChange={(e) => update({ notes: e.target.value })}
              />
              <label className="line">
                Rest{" "}
                <Numeric
                  label="Rest seconds"
                  max={3600}
                  value={item.rest}
                  set={(rest) => update({ rest })}
                />
                s
              </label>
            </div>
            <div className={"row labels " + (routine ? "template" : "")}>
              <span>Set</span>
              {!routine && <span>Previous</span>}
              <span>kg</span>
              <span>Reps</span>
              {!routine && <Check size={16} />}
            </div>
            {item.sets.map((s, j) => {
              const last = prev?.sets[j];
              const patch = (p: Partial<typeof s>, rest?: number) =>
                update(
                  {
                    sets: item.sets.map((x) => (x === s ? { ...x, ...p } : x)),
                  },
                  rest,
                );
              return (
                <div
                  className={
                    "row " +
                    (s.done ? "done " : "") +
                    (routine ? "template" : "")
                  }
                  key={j}
                >
                  <label className="relative">
                    {s.kind === "Normal" ? j + 1 : s.kind[0]}
                    <select
                      aria-label="Set type"
                      className="absolute inset-0 opacity-0"
                      value={s.kind}
                      onChange={(e) =>
                        patch({ kind: e.target.value as typeof s.kind })
                      }
                    >
                      {kinds.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  {!routine && (
                    <button
                      disabled={!last}
                      onClick={() =>
                        patch({ weight: last!.weight, reps: last!.reps })
                      }
                    >
                      {last ? num(last.weight) + " × " + last.reps : "—"}
                    </button>
                  )}
                  <Numeric
                    decimal
                    label="Weight"
                    value={s.weight}
                    set={(weight) => patch({ weight })}
                  />
                  <Numeric
                    label="Reps"
                    value={s.reps}
                    set={(reps) => patch({ reps, done: s.done && reps > 0 })}
                  />
                  {!routine && (
                    <button
                      role="checkbox"
                      aria-label="Complete set"
                      aria-checked={s.done}
                      disabled={!s.reps}
                      onClick={() =>
                        patch(
                          { done: !s.done },
                          !s.done && live ? item.rest : undefined,
                        )
                      }
                    >
                      <Check size={19} />
                    </button>
                  )}
                  <button
                    aria-label="Remove set"
                    onClick={async () => {
                      if (!s.done || (await ask("Remove completed set?")))
                        update({ sets: item.sets.filter((x) => x !== s) });
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
            <button
              className="wide"
              onClick={() =>
                update({
                  sets: [
                    ...item.sets,
                    {
                      ...(item.sets[item.sets.length - 1] ??
                        newBlock("", 0).sets[0]),
                      done: false,
                    },
                  ],
                })
              }
            >
              <Plus /> Add set
            </button>
          </section>
        );
      })}
      <button className="primary wide" onClick={() => pick()}>
        + Add exercises
      </button>
      <small className="text-center my-3">
        Tap a set number for warm-up, drop or failure. Rest 0 disables the
        timer.
      </small>
      {live && (
        <button className="wide danger" onClick={discard}>
          Discard workout
        </button>
      )}
    </>
  );
}
