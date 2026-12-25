import test from "node:test";
import assert from "node:assert/strict";
import { left, totals, estimate, records } from "../src/math.ts";
import { blank, newBlock } from "../src/types.ts";
const w = blank(),
  i = newBlock("bench", 90);
w.items = [i];
Object.assign(i.sets[0], { weight: 60, reps: 10, done: true });
i.sets[1].weight = 100;
test("volume, Epley and strict records", () => {
  assert.equal(totals([w]).volume, 600);
  assert.equal(estimate(i.sets[0]), 80);
  const next = structuredClone(w);
  next.date++;
  next.id = "second";
  assert.equal(records([w, next]).length, 0);
  next.items[0].sets[0].weight++;
  assert.equal(records([next, w]).length, 4);
  next.items[0].sets[0].kind = "Warm-up";
  assert.equal(records([w, next]).length, 0);
});
test("rest survives suspension and pause", () => {
  assert.equal(left({ end: 10000, paused: null }, 2500), 8);
  assert.equal(left({ end: 10000, paused: null }, 11000), 0);
  assert.equal(left({ end: 10000, paused: 5 }, 11000), 5);
});
test("editing or deleting the previous record recalculates medals", () => {
  const second = structuredClone(w);
  second.date++;
  second.id = "second";
  second.items[0].sets[0].weight = 55;
  assert.equal(records([w, second]).length, 0);
  const first = structuredClone(w);
  first.items[0].sets[0].weight = 50;
  assert.equal(records([first, second]).length, 4);
  assert.equal(records([second]).length, 0);
});
