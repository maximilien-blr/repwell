import { ask, inform } from "./dialog";
import { useState, useEffect, useRef } from "react";
import { House, Dumbbell, UserRound, ChevronLeft } from "lucide-react";
import { brand } from "./config/brand";
import { blank, copy, newBlock, type Session, type Data } from "./types";
import { useStore } from "./useStore";
import { elapsed, previous } from "./math";
import { Watch, Rest } from "./common";
import { Logger, type Mode } from "./Logger";
import { Home, Summary } from "./History";
import { Library } from "./LibraryView";
import { Workout, Finish } from "./Workout";
import { lazy, Suspense } from "react";
const Profile = lazy(() =>
  import("./Profile").then((m) => ({ default: m.Profile })),
);
const tabs = ["Home", "Workout", "Profile"];
export default function App() {
  const [demo, switchDemo] = useState(false);
  return (
    <Shell key={String(demo)} demo={demo} swap={() => switchDemo(!demo)} />
  );
}
function Shell({ demo, swap }: { demo: boolean; swap: () => void }) {
  const { d, save, error, raw } = useStore(demo);
  const [stack, route] = useState(["Home"]),
    page = stack[stack.length - 1];
  const go = (p: string) => route([...stack, p]),
    root = (p: string) => route([p]),
    back = () => route(stack.slice(0, -1));
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  const [draft, setDraft] = useState(blank),
    [mode, setMode] = useState<Mode>("live"),
    [replace, setReplace] = useState<string>(),
    [id, select] = useState(""),
    [wid, view] = useState("");
  const [toast, msg] = useState(""),
    timeout = useRef<number>();
  function notify(s: string) {
    msg(s);
    clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => msg(""), 3000);
  }
  const w = mode === "live" && d.active ? d.active : draft;
  const detail = d.workouts.find((x) => x.id === wid);
  function open(x: Session) {
    view(x.id);
    go("Details");
  }
  function show(x: string) {
    select(x);
    go("Exercise");
  }
  function change(next: Session, rest?: number) {
    if (mode !== "live") {
      setDraft(next);
      return;
    }
    save({
      active: next,
      timer:
        rest === undefined
          ? d.timer
          : rest
            ? { end: Date.now() + rest * 1000, total: rest, paused: null }
            : null,
    });
  }
  function start(x?: Session) {
    if (!d.active) {
      const session = x ? copy(x) : blank();
      if (x && !d.routines.includes(x) && !d.workouts.includes(x))
        session.items.forEach((i) => (i.rest = d.rest));
      if (!save({ active: session })) return;
    }
    setMode("live");
    root("Log");
  }
  function edit(x: Session, m: Mode = "routine") {
    setDraft(x);
    setMode(m);
    go("Log");
  }
  async function discard() {
    if (
      !(await ask(
        mode === "edit" ? "Discard your changes?" : "Discard this workout?",
      ))
    )
      return;
    if (mode === "edit" || save({ active: null, timer: null })) root("Home");
  }
  function finish() {
    if (mode === "routine") {
      if (
        !w.title.trim() ||
        !w.items.length ||
        w.items.some((i) => !i.sets.length || i.sets.some((s) => !s.reps))
      )
        return inform(
          "Add a name and at least one set with repetitions per exercise.",
        );
      if (save({ routines: [w, ...d.routines.filter((x) => x.id !== w.id)] }))
        root("Workout");
    } else {
      if (mode === "live" && !save({ active: { ...w, duration: elapsed(w) } }))
        return;
      go("Finish");
    }
  }
  function commit() {
    const completed = {
      ...w,
      items: w.items
        .map((i) => ({ ...i, sets: i.sets.filter((s) => s.done) }))
        .filter((i) => i.sets.length),
    };
    if (
      save({
        workouts: [completed, ...d.workouts.filter((x) => x.id !== w.id)].sort(
          (a, b) => b.date - a.date,
        ),
        ...(mode === "live" ? { active: null, timer: null } : {}),
      })
    ) {
      root("Home");
      notify(mode === "live" ? "🎉 Workout saved!" : "Workout updated");
    }
  }
  function add(ids: string[]) {
    const blocks = ids.map((x) => {
      const last = previous(d.workouts, w, x);
      return last && mode === "live"
        ? { ...last, sets: last.sets.map((s) => ({ ...s, done: false })) }
        : newBlock(x, d.rest);
    });
    change({
      ...w,
      items: replace
        ? w.items.map((i) => (i.id === replace ? blocks[0] : i))
        : [...w.items, ...blocks],
    });
    back();
  }
  const logging = stack.includes("Log");
  return (
    <main>
      {demo && (
        <button className="wide" onClick={swap}>
          Demo mode · Return to personal data
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {toast && (
        <div className="toast animate-bounceIn" role="status">
          {toast}
        </div>
      )}
      {tabs.includes(page) ? (
        <div className="brand line">
          <img width="30" src="./icon-192.png" alt="" />
          {brand}
        </div>
      ) : (
        !["Log", "Finish"].includes(page) && (
          <button onClick={back}>
            <ChevronLeft /> Back
          </button>
        )
      )}
      {page === "Home" ? (
        <Home d={d} open={open} start={() => start()} exercise={show} />
      ) : page === "Workout" ? (
        <Workout d={d} start={start} save={save} edit={edit} />
      ) : page === "Log" ? (
        <Logger
          {...{ w, d, mode, change, finish, notify, discard }}
          detail={show}
          close={async () => {
            if (mode === "live") root("Workout");
            else if (await ask("Leave without saving changes?")) back();
          }}
          pick={(x) => {
            setReplace(x);
            go("Pick");
          }}
        />
      ) : page === "Finish" ? (
        <Finish {...{ w, d, commit, back, discard }} update={change} />
      ) : page === "Pick" || page === "Exercises" ? (
        <Library
          d={d}
          show={show}
          add={page === "Pick" ? add : undefined}
          single={page === "Pick" && !!replace}
          exclude={page === "Pick" ? w.items.map((i) => i.id) : []}
          custom={(e) => save({ exercises: [e, ...d.exercises] })}
        />
      ) : page === "Details" && detail ? (
        <>
          <h1>{detail.title}</h1>
          <Summary full d={d} w={detail} />
          <button className="wide" onClick={() => edit(detail, "edit")}>
            Edit workout
          </button>
          <button
            className="wide"
            disabled={!!d.active}
            onClick={() => start(detail)}
          >
            Duplicate as new workout
          </button>
          <button className="wide" onClick={() => edit(copy(detail))}>
            Save as routine
          </button>
          <button
            className="wide danger"
            onClick={async () =>
              (await ask("Delete workout permanently?")) &&
              save({ workouts: d.workouts.filter((x) => x !== detail) }) &&
              root("Home")
            }
          >
            Delete workout
          </button>
        </>
      ) : (
        <Suspense fallback={<p>Loading profile…</p>}>
          <Profile
            {...{ d, save, page, go, id, open, demo, swap, raw, notify }}
          />
        </Suspense>
      )}
      <footer>
        {d.timer && <Rest t={d.timer} set={(timer) => save({ timer })} />}
        {!logging && d.active && (
          <button className="resume line" onClick={() => start()}>
            <span className="truncate grow text-left">{d.active.title}</span>
            <Watch w={d.active} /> · Resume
          </button>
        )}
        {!logging && (
          <nav>
            {[House, Dumbbell, UserRound].map((Icon, k) => (
              <button
                key={k}
                aria-current={stack[0] === tabs[k] ? "page" : undefined}
                onClick={() => root(tabs[k])}
              >
                <Icon />
                {tabs[k]}
              </button>
            ))}
          </nav>
        )}
      </footer>
    </main>
  );
}
export type ProfileProps = {
  d: Data;
  save: (p: Partial<Data>, restore?: boolean) => boolean;
  page: string;
  go: (p: string) => void;
  id: string;
  open: (x: Session) => void;
  demo: boolean;
  swap: () => void;
  raw: string | null;
  notify: (s: string) => void;
};
