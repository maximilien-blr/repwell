import { z } from "zod";
export const muscles = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Quadriceps",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Abdominals",
  "Forearms",
  "Other",
] as const;
export const gear = [
  "Barbell",
  "Dumbbell",
  "Machine",
  "Cable",
  "Bodyweight",
  "Kettlebell",
  "Other",
] as const;
export const kinds = ["Normal", "Warm-up", "Drop set", "Failure"] as const;
const id = z.string().regex(/^[\w-]+$/),
  n = z.number().finite().nonnegative(),
  time = n.int().max(253402300799999),
  rest = n.int().max(3600);
const exercise = z.object({
  id,
  name: z.string().trim().min(1),
  muscle: z.enum(muscles),
  secondary: z.array(z.enum(muscles)),
  equipment: z.enum(gear),
  cue: z.string(),
});
const row = z
  .object({
    weight: n.max(9999),
    reps: n.int().max(9999),
    done: z.boolean(),
    kind: z.enum(kinds),
  })
  .refine((s) => !s.done || s.reps > 0);
const block = z.object({ id, notes: z.string(), rest, sets: z.array(row) });
const session = z.object({
  id,
  title: z.string(),
  date: time,
  duration: n.int(),
  notes: z.string(),
  items: z.array(block),
});
const timer = z.object({ end: time, total: n, paused: n.nullable() });
export const schema = z
  .object({
    version: z.literal(1),
    name: z.string(),
    rest,
    exercises: z.array(exercise),
    workouts: z.array(session),
    routines: z.array(session),
    active: session.nullable(),
    timer: timer.nullable(),
    weights: z.array(z.object({ date: time, weight: n.positive().max(9999) })),
  })
  .refine((d) => {
    const unique = (xs: { id: string }[]) =>
      xs.length === new Set(xs.map((x) => x.id)).size;
    const all = [...d.workouts, ...d.routines, ...(d.active ? [d.active] : [])];
    const exerciseIds = new Set(d.exercises.map((e) => e.id));
    return (
      unique(all) &&
      unique(d.exercises) &&
      all.every(
        (w) =>
          unique(w.items) &&
          w.items.every((i) => exerciseIds.has(i.id)),
      ) &&
      (!d.timer || !!d.active) &&
      d.routines.every((w) =>
        w.items.every((i) => i.sets.every((s) => !s.done)),
      ) &&
      d.workouts.every((w) => w.items.some((i) => i.sets.some((s) => s.done)))
    );
  });
export type Data = z.infer<typeof schema>;
export type Exercise = z.infer<typeof exercise>;
export type Session = z.infer<typeof session>;
export type Block = z.infer<typeof block>;
export type Row = z.infer<typeof row>;
export type Timer = z.infer<typeof timer>;
export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
export const blank = (): Session => ({
  id: uid(),
  title: "Workout",
  date: Date.now(),
  duration: 0,
  notes: "",
  items: [],
});
export const copy = (w: Session): Session => ({
  ...structuredClone(w),
  id: uid(),
  date: Date.now(),
  duration: 0,
  items: w.items.map((i) => ({
    ...i,
    sets: i.sets.map((s) => ({ ...s, done: false })),
  })),
});
export const newBlock = (id: string, rest: number): Block => ({
  id,
  rest,
  notes: "",
  sets: Array.from({ length: 3 }, () => ({
    weight: 0,
    reps: 8,
    done: false,
    kind: "Normal",
  })),
});
