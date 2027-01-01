"use client";

import { Info } from "lucide-react";
import { CalculatorControls } from "./calculator/CalculatorControls";
import { EstimateSummaryPanel } from "./calculator/EstimateSummaryPanel";
import { InquiryDialog } from "./calculator/InquiryDialog";
import { PaymentSchedule } from "./calculator/PaymentSchedule";
import { useInstallmentCalculator } from "./calculator/useInstallmentCalculator";

export function SampleInstallmentCalculator() {
  const calculator = useInstallmentCalculator();

  return (
    <section
      id="sample-computation"
      aria-labelledby="calculator-heading"
      className="tabular-nums bg-white py-20 md:py-28 border-b border-surface-line"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="max-w-2xl mb-10 md:mb-12">
          <h2
            id="calculator-heading"
            tabIndex={-1}
            className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-[-0.02em] leading-[1.12] text-brand-charcoal-dark"
          >
            Preview a sample payment plan
          </h2>
          <p className="mt-3 text-base sm:text-lg text-brand-charcoal-muted leading-relaxed">
            Pick a category, slide the amount, and compare Option A and Option B with rounded monthly totals.
          </p>
        </div>

        {/* Main Workbench Split: Controls + Dark-Ink Estimate Ledger */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_0.7fr] items-start">
          <CalculatorControls {...calculator} />
          <EstimateSummaryPanel {...calculator} />
        </div>

        <PaymentSchedule schedule={calculator.schedule} />

        {/* Terms Note */}
        <p className="mt-6 flex items-start gap-2.5 text-sm text-brand-charcoal-muted leading-relaxed max-w-4xl">
          <Info className="w-4 h-4 text-brand-accent shrink-0 mt-1" aria-hidden="true" />
          <span>
            <strong className="text-brand-charcoal-dark">Plan terms:</strong> Fixed 3% monthly add-on on the original amount financed. Any rounding difference adjusts the final month so rows sum exactly. Under Option B, the Day 0 one-time 3% service fee is included in Total Cash Out. A 3-day grace period applies before a flat ₱300 late fee, and early payoff has zero pre-termination penalty. All figures are sample estimates subject to document review and approval.
          </span>
        </p>
      </div>

      <InquiryDialog {...calculator} />
    </section>
  );
}
