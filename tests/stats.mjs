import { activity, streak, week } from "../src/stats.ts";
import { blank } from "../src/types.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("Monday weeks and streak", () => {
  const ws = [0, 0, -1, -3].map((i) => ({
    ...blank(),
    date: week(i),
    duration: 60,
  }));
  assert.equal(streak(ws), 2);
  assert.equal(activity(ws)[11].duration, 120);
});
