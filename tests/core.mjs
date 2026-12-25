import test from "node:test";
import assert from "node:assert/strict";
import { fresh, decode, encode, persist } from "../src/storage.ts";
import { copy } from "../src/types.ts";
import { starters } from "../src/library.ts";
test("independent routine and active recovery", () => {
  const d = fresh();
  d.routines = starters;
  d.active = copy(starters[0]);
  d.active.items[0].sets[0].weight = 50;
  assert.equal(starters[0].items[0].sets[0].weight, 0);
  const store = new Map();
  persist({ setItem: store.set.bind(store) }, "test", d);
  assert.deepEqual(decode(store.get("test")), d);
  assert.throws(() => decode(encode({ ...d, version: 2 })));
  assert.throws(() =>
    decode(encode({ ...d, routines: [starters[0], starters[0]] })),
  );
});
test("bad backup values and dangling references are rejected", () => {
  const d = fresh();
  d.active = copy(starters[1]);
  const i = d.active.items[0];
  i.sets[0].weight = -1;
  assert.throws(() => decode(encode(d)));
  i.sets[0].weight = 1;
  i.id = "missing";
  assert.throws(() => decode(encode(d)));
  assert.throws(() => decode("{"));
});
test("storage failure leaves previous active snapshot intact", () => {
  const d = fresh();
  d.active = copy(starters[2]);
  const before = encode(d);
  const store = {
    value: before,
    setItem() {
      throw Error("quota");
    },
  };
  assert.throws(() => persist(store, "test", { ...d, active: null }));
  assert.deepEqual(decode(store.value).active, d.active);
});
