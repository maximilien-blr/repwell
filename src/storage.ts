import { schema, type Data } from "./types.ts";
import { catalog } from "./library.ts";
export const fresh = (): Data => ({
  version: 1,
  name: "",
  rest: 90,
  exercises: catalog,
  workouts: [],
  routines: [],
  active: null,
  timer: null,
  weights: [],
});
export function decode(raw: string): Data {
  const obj = JSON.parse(raw);
  switch (obj?.version) {
    case 1: {
      const d = schema.parse(obj);
      const ids = new Set(d.exercises.map((e) => e.id));
      d.exercises.push(...catalog.filter((e) => !ids.has(e.id)));
      return d;
    }
    default:
      throw Error("Unsupported backup version");
  }
}
export const encode = (d: Data) => JSON.stringify(d);
export const persist = (
  store: Pick<Storage, "setItem">,
  key: string,
  d: Data,
) => store.setItem(key, encode(d));
