import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { castCrew, CREW } from "../src/lib/crew.ts";

test("nobody repeats until the whole crew is used, whatever the order", () => {
  const seeds = Array.from({ length: CREW.length }, (_, i) => `project-${i}`);
  const cast = castCrew(seeds);
  assert.equal(new Set(cast.values()).size, CREW.length);
  assert.deepEqual(castCrew([...seeds].reverse()), cast);
  assert.equal(castCrew([...seeds, "one-more"]).size, CREW.length + 1);
});

test("every character has both pictures", () => {
  for (const name of CREW.flatMap((c) => [c, `${c}-asleep`]))
    assert.ok(existsSync(new URL(`../public/crew/${name}.webp`, import.meta.url)), name);
});
