"use client";

import { useId, useState } from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { PlanTier } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import {
  exposureRatio,
  protectedRevenue,
  recommendPlan,
} from "@/lib/value-model";

const TIER_LABELS: Record<PlanTier, string> = {
  essential: "Essential",
  continuity: "Continuity",
  legacy: "Legacy",
};

interface ValueSliderProps {
  /** Called when the recommended tier changes — lets billing highlight it. */
  onRecommendation?: (tier: PlanTier) => void;
}

export function ValueSlider({ onRecommendation }: ValueSliderProps) {
  const id = useId();
  const [monthlyRevenue, setMonthlyRevenue] = useState(80_000);
  const [dailyLoss, setDailyLoss] = useState(3_700);
  const [coverageDays, setCoverageDays] = useState(5);

  const inputs = { monthlyRevenue, dailyLoss, coverageDays };
  const protectedAmount = protectedRevenue(inputs);
  const recommended = recommendPlan(inputs);
  const shareOfMonth = Math.round(exposureRatio(inputs) * 100);

  function handleDays(next: number) {
    setCoverageDays(next);
    onRecommendation?.(recommendPlan({ ...inputs, coverageDays: next }));
  }

  return (
    <Card>
      <CardContent className="space-y-8 p-6">
        <div className="space-y-1">
          <h3 className="text-foreground text-lg font-semibold tracking-tight">
            What is uninterrupted operation worth to your business?
          </h3>
          <p className="text-foreground-muted text-sm">
            Move the sliders to see what coverage protects.
          </p>
        </div>

        <div className="space-y-6">
          <SliderRow
            id={`${id}-revenue`}
            label="Monthly revenue"
            readout={formatCurrency(monthlyRevenue)}
            value={monthlyRevenue}
            min={10_000}
            max={500_000}
            step={5_000}
            onChange={setMonthlyRevenue}
            valueText={`${formatCurrency(monthlyRevenue)} per month`}
          />
          <SliderRow
            id={`${id}-loss`}
            label="Estimated daily loss during closure"
            readout={formatCurrency(dailyLoss)}
            value={dailyLoss}
            min={200}
            max={10_000}
            step={100}
            onChange={setDailyLoss}
            valueText={`${formatCurrency(dailyLoss)} per day`}
          />
          <SliderRow
            id={`${id}-days`}
            label="Days of coverage desired"
            readout={`${coverageDays} ${coverageDays === 1 ? "day" : "days"}`}
            value={coverageDays}
            min={1}
            max={30}
            step={1}
            onChange={handleDays}
            valueText={`${coverageDays} ${coverageDays === 1 ? "day" : "days"} of coverage`}
          />
        </div>

        <div className="border-border grid gap-4 rounded-lg border p-4 sm:grid-cols-3">
          <Output
            label="Estimated closure cost"
            value={formatCurrency(protectedAmount)}
          />
          <Output
            label="Share of monthly revenue at risk"
            value={`${shareOfMonth}%`}
          />
          <Output label="Recommended plan" value={TIER_LABELS[recommended]} />
        </div>

        <div className="space-y-2">
          <p className="text-foreground text-sm">
            Preventing {coverageDays} {coverageDays === 1 ? "day" : "days"} of
            closure may protect approximately {formatCurrency(protectedAmount)}{" "}
            in revenue.
          </p>
          {/* The arithmetic, shown — a recommendation the owner cannot check is
              not explainable (ruleset §59, §64). */}
          <details className="group">
            <summary className="text-foreground-muted hover:text-foreground flex min-h-11 cursor-pointer list-none items-center text-xs font-medium">
              How this is calculated
              <span className="ml-1 inline-block transition-transform group-open:rotate-90">
                ›
              </span>
            </summary>
            <div className="text-foreground-muted mt-2 space-y-1 text-xs">
              <p>
                {formatCurrency(dailyLoss)} lost per day × {coverageDays}{" "}
                {coverageDays === 1 ? "day" : "days"} ={" "}
                {formatCurrency(protectedAmount)} of exposure.
              </p>
              <p>
                That is {shareOfMonth}% of {formatCurrency(monthlyRevenue)}{" "}
                monthly revenue. Orion recommends Essential below 15%,
                Continuity below 50%, and Legacy above it.
              </p>
              <p>
                Your figures, not Orion&rsquo;s: these are the numbers you
                entered above. Projections are estimates and illustrative only,
                and are not financial advice or an insurance product.
              </p>
            </div>
          </details>
        </div>
      </CardContent>
    </Card>
  );
}

interface SliderRowProps {
  id: string;
  label: string;
  readout: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}

function SliderRow({
  id,
  label,
  readout,
  valueText,
  value,
  min,
  max,
  step,
  onChange,
}: SliderRowProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        <span className="text-foreground text-sm font-medium tabular-nums">
          {readout}
        </span>
      </div>
      {/* Radix primitives directly: shadcn's <Slider> renders its own thumbs and
          cannot forward aria-label/aria-valuetext to the role="slider" element. */}
      <SliderPrimitive.Root
        // py-3: Radix accepts pointer input across the whole root, so the row —
        // not the 16px thumb — is the 44px target (§56).
        className="relative flex w-full touch-none items-center py-3 select-none"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next ?? min)}
      >
        <SliderPrimitive.Track className="bg-muted relative h-1.5 w-full grow overflow-hidden rounded-full">
          <SliderPrimitive.Range className="bg-primary absolute h-full" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          id={id}
          aria-label={label}
          aria-valuetext={valueText}
          className="border-primary ring-ring/50 block size-4 shrink-0 rounded-full border bg-white shadow-sm transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden"
        />
      </SliderPrimitive.Root>
    </div>
  );
}

function Output({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-foreground-muted text-xs">{label}</p>
      <p className="text-foreground text-lg font-semibold tracking-tight tabular-nums">
        {value}
      </p>
    </div>
  );
}
