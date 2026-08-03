import type { PlanTier } from "@/lib/types";

export interface ValueInputs {
  /** Monthly revenue in dollars. */
  monthlyRevenue: number;
  /** Estimated revenue lost per day of closure. */
  dailyLoss: number;
  /** Days of coverage desired. */
  coverageDays: number;
}

/** Revenue protected by covering `coverageDays` of closure. */
export function protectedRevenue({ dailyLoss, coverageDays }: ValueInputs) {
  return dailyLoss * coverageDays;
}

/** Exposure as a share of monthly revenue (0–1+). */
export function exposureRatio(inputs: ValueInputs) {
  return protectedRevenue(inputs) / inputs.monthlyRevenue;
}

/** Low exposure -> Essential, mid -> Continuity, high -> Legacy. */
export function recommendPlan(inputs: ValueInputs): PlanTier {
  const ratio = exposureRatio(inputs);
  if (ratio < 0.15) return "essential";
  if (ratio < 0.5) return "continuity";
  return "legacy";
}
