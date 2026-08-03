// run: pnpm check:unit  (node --experimental-strip-types, no extra deps)
import assert from "node:assert/strict";

import { fuzzyScore } from "./fuzzy.ts";

// Empty query matches everything, at the top.
assert.equal(fuzzyScore("Continuity", ""), 0);

// Direct substring wins, ranked by position.
assert.equal(fuzzyScore("Continuity", "cont"), 0);
assert.equal(fuzzyScore("Assign backup closer", "backup"), 7);

// A prefix match must outrank a later substring match.
assert.ok(fuzzyScore("Partners", "part")! < fuzzyScore("Add partner", "part")!);

// Scattered subsequence still matches, but always below any substring hit.
const scattered = fuzzyScore("Assign backup closer", "abc");
assert.ok(scattered !== null && scattered > 1000);
assert.ok(scattered > fuzzyScore("Assign backup closer", "closer")!);

// Tighter scatter ranks better than looser scatter.
assert.ok(fuzzyScore("abcxxxxx", "abc")! < fuzzyScore("axbxcxxx", "abc")!);

// No match at all.
assert.equal(fuzzyScore("Operations", "zzz"), null);

// Case-insensitive both ways.
assert.equal(fuzzyScore("OPERATIONS", "oper"), 0);

console.log("fuzzy ok");
