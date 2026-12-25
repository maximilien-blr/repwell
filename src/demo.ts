import { fresh } from "./storage";
import { starters } from "./library";
import { copy } from "./types";
export function sample() {
  const d = fresh();
  d.name = "Alex";
  d.workouts = Array.from({ length: 18 }, (_, k) => {
    const w = copy(starters[k % 3]);
    w.date -= (1 + 3 * k) * 86400000;
    w.duration = 2400 + k * 45;
    w.items.forEach((i, j) =>
      i.sets.forEach((s) => {
        s.done = true;
        s.weight = 60 - j * 10 - k * 1.25;
      }),
    );
    return w;
  });
  return d;
}
