// run: pnpm check:unit  (node --experimental-strip-types, no extra deps)
import assert from "node:assert/strict";

import { lowerFirst } from "./utils.ts";

// The bug this exists to prevent: `String.toLowerCase()` was used to splice a
// sentence-cased fact mid-sentence, which rendered "Northstar" as "northstar".
assert.equal(
  lowerFirst("Five miles away, and has worked four shifts at Northstar"),
  "five miles away, and has worked four shifts at Northstar",
);

// Only the first character changes; everything else is untouched.
assert.equal(lowerFirst("P&L management"), "p&L management");
assert.equal(lowerFirst("already lower"), "already lower");
assert.equal(lowerFirst(""), "");

console.log("text ok");
