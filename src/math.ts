import type { Timer, Session, Block, Row } from "./types.ts";
export const left = (t: Timer, now = Date.now()) =>
  t.paused ?? Math.max(0, Math.ceil((t.end - now) / 1000));
export const elapsed = (w: Session) =>
  Math.max(0, Math.floor((Date.now() - w.date) / 1000));
export const clock = (sec: number) =>
  [
    ...(sec >= 3600 ? [Math.floor(sec / 3600)] : []),
    Math.floor(sec / 60) % 60,
    sec % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export const num = (n: number) =>
  n.toLocaleString(undefined, { maximumFractionDigits: 2 });
export const volume = (s: Row) => s.weight * s.reps;
export const totals = (ws: Session[]) => {
  const sets = ws.flatMap((w) =>
    w.items.flatMap((i) => i.sets.filter((s) => s.done)),
  );
  return {
    sets: sets.length,
    volume: sets.reduce((a, s) => a + volume(s), 0),
    reps: sets.reduce((a, s) => a + s.reps, 0),
    duration: ws.reduce((a, w) => a + w.duration, 0),
  };
};
export const metrics = [
  "Heaviest weight",
  "Estimated 1RM",
  "Best set volume",
  "Session volume",
];
export const estimate = (s: Row) => s.weight * (1 + s.reps / 30);
export function scores(i: Block) {
  const rows = i.sets.filter((s) => s.done && s.kind !== "Warm-up");
  return [
    Math.max(0, ...rows.map((s) => s.weight)),
    Math.max(0, ...rows.map(estimate)),
    Math.max(0, ...rows.map(volume)),
    Number(rows.reduce((a, s) => a + volume(s), 0).toFixed(6)),
  ];
}
export function records(ws: Session[]) {
  const best = new Map<string, number[]>();
  return [...ws]
    .sort((a, b) => a.date - b.date)
    .flatMap((w) =>
      w.items.flatMap((i) => {
        const values = scores(i),
          prev = best.get(i.id);
        if (!values[3]) return [];
        best.set(
          i.id,
          values.map((v, k) => Math.max(v, prev?.[k] ?? 0)),
        );
        return values.flatMap((v, k) =>
          prev && v - prev[k] > 1e-9
            ? [{ id: i.id, w: w.id, date: w.date, label: metrics[k], v }]
            : [],
        );
      }),
    )
    .reverse();
}
export const previous = (ws: Session[], w: Session, id: string) =>
  ws
    .find((x) => x.date < w.date && x.items.some((i) => i.id === id))
    ?.items.find((i) => i.id === id);
