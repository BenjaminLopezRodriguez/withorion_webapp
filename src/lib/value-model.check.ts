// run: pnpm check:unit  (node --experimental-strip-types, no extra deps)
import assert from "node:assert/strict";

import { protectedRevenue, recommendPlan } from "./value-model.ts";

const base = { monthlyRevenue: 100_000, dailyLoss: 1_000, coverageDays: 5 };

assert.equal(protectedRevenue(base), 5_000);
assert.equal(recommendPlan(base), "essential"); // 0.05 exposure
assert.equal(recommendPlan({ ...base, coverageDays: 20 }), "continuity"); // 0.20
assert.equal(
  recommendPlan({ ...base, coverageDays: 30, dailyLoss: 5_000 }),
  "legacy",
); // 1.5
console.log("value-model ok");
