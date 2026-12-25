import { useState } from "react";
import { gear, muscles, uid, type Exercise, type Data } from "./types";
import { Badge } from "./common";
import { Check, ChevronRight } from "lucide-react";
export function Library({
  d,
  add,
  show,
  exclude = [],
  single = false,
  custom,
}: {
  d: Data;
  add?: (ids: string[]) => void;
  show: (id: string) => void;
  exclude?: string[];
  single?: boolean;
  custom: (e: Exercise) => boolean;
}) {
  const [search, q] = useState(""),
    [m, muscle] = useState(""),
    [g, equipment] = useState(""),
    [chosen, choose] = useState<string[]>([]),
    [creating, create] = useState(false);
  const recent = [
    ...new Set(d.workouts.flatMap((w) => w.items.map((i) => i.id))),
  ].slice(0, 5);
  const list = d.exercises
    .filter(
      (e) =>
        (!m || e.muscle === m) &&
        (!g || e.equipment === g) &&
        e.name.toLowerCase().includes(search.toLowerCase()) &&
        !exclude.includes(e.id),
    )
    .sort(
      (a, b) =>
        Number(recent.includes(b.id)) - Number(recent.includes(a.id)) ||
        a.name.localeCompare(b.name),
    );
  return (
    <>
      <h1>Exercises</h1>
      <input
        type="search"
        placeholder="Search exercises"
        value={search}
        onChange={(e) => q(e.target.value)}
      />
      <div className="line my-3">
        <select
          aria-label="Muscle"
          value={m}
          onChange={(e) => muscle(e.target.value)}
        >
          <option value="">All muscles</option>
          {muscles.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Equipment"
          value={g}
          onChange={(e) => equipment(e.target.value)}
        >
          <option value="">All equipment</option>
          {gear.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <button onClick={() => create(!creating)}>
        {creating ? "Cancel" : "+ Custom exercise"}
      </button>
      {creating && (
        <section>
          <p>Choose muscle and equipment above.</p>
          <input
            placeholder="Exercise name"
            value={search}
            onChange={(e) => q(e.target.value)}
          />
          <button
            disabled={!search.trim() || !m || !g}
            onClick={() => {
              const e = {
                id: uid(),
                name: search.trim(),
                muscle: m as Exercise["muscle"],
                equipment: g as Exercise["equipment"],
                secondary: [],
                cue: "",
              };
              if (custom(e)) create(false);
            }}
          >
            Create
          </button>
        </section>
      )}
      {add && (
        <button
          className="primary wide sticky top-2 z-10"
          disabled={!chosen.length}
          onClick={() => add(chosen)}
        >
          {single ? "Replace" : "Add selected"} ({chosen.length})
        </button>
      )}
      <section>
        {!list.length && "No matches"}
        {list.map((e) => (
          <button
            className="line entry w-full text-left"
            key={e.id}
            onClick={() =>
              add
                ? choose(
                    chosen.includes(e.id)
                      ? chosen.filter((i) => i !== e.id)
                      : single
                        ? [e.id]
                        : [...chosen, e.id],
                  )
                : show(e.id)
            }
          >
            <Badge e={e} />
            <span className="grow">
              {e.name}
              <small>
                {e.muscle} · {e.equipment}
                {recent.includes(e.id) && " · Recent"}
              </small>
            </span>
            {add ? chosen.includes(e.id) ? <Check /> : "+" : <ChevronRight />}
          </button>
        ))}
      </section>
    </>
  );
}
