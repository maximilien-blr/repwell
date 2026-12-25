import type { Session } from "./types.ts";
import { totals } from "./math.ts";
export const day = (t: number) => new Date(t).toLocaleDateString("sv-SE");
export function week(offset = 0, now = Date.now()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7);
  return +d;
}
export function activity(ws: Session[]) {
  return Array.from({ length: 12 }, (_, i) => {
    const start = week(i - 11),
      end = week(i - 10),
      list = ws.filter((w) => w.date >= start && w.date < end);
    return { name: day(start).slice(5), count: list.length, ...totals(list) };
  });
}
export function streak(ws: Session[]) {
  const weeks = new Set(ws.map((w) => week(0, w.date)));
  let k = weeks.has(week()) ? 0 : -1,
    n = 0;
  while (weeks.has(week(k--))) n++;
  return n;
}
