import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useState } from "react";
import { num } from "./math";
export function Chart({
  rows,
  options,
  title,
}: {
  rows: { name: string; [key: string]: number | string }[];
  options: Record<string, string>;
  title: string;
}) {
  const [key, set] = useState(Object.keys(options)[0]);
  return (
    <section>
      <h3>{title}</h3>
      {Object.keys(options).length > 1 && (
        <select
          className="my-3"
          aria-label="Chart metric"
          value={key}
          onChange={(e) => set(e.target.value)}
        >
          {Object.entries(options).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      )}
      {rows.some((r) => r[key]) ? (
        <ResponsiveContainer width="100%" height={185}>
          <BarChart data={rows}>
            <CartesianGrid vertical={false} stroke="#eef1f7" />
            <XAxis
              dataKey="name"
              minTickGap={18}
              tickLine={false}
              axisLine={false}
              fontSize={11}
            />
            <YAxis
              width={47}
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tickFormatter={(v) => num(v)}
            />
            <Tooltip formatter={(v) => num(Number(v))} />
            <Bar
              name={options[key]}
              dataKey={key}
              fill="#2360ed"
              radius={[5, 5, 2, 2]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p>No {options[key].toLowerCase()} recorded yet.</p>
      )}
    </section>
  );
}
