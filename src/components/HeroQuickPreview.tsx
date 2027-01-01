"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { handleSelectionKeys } from "@/lib/selectionKeys";
import { calculateInstallmentPlan, type Tenure, type UpfrontOption } from "@/lib/calculator";
import { dispatchCalculatorPrefill, heroCategories, scrollToAndFocusCalculator } from "./calculator/prefill";

const SLIP_PRESETS: Array<{
  id: keyof typeof heroCategories;
  label: string;
  amount: number;
  tenure: Tenure;
  option: UpfrontOption;
  payeeLabel: string;
}> = [
  {
    id: "tuition",
    label: "Tuition",
    amount: 17000,
    tenure: 6,
    option: "A",
    payeeLabel: "School registrar",
  },
  {
    id: "appliance",
    label: "Appliance",
    amount: 28000,
    tenure: 6,
    option: "B",
    payeeLabel: "Accredited store",
  },
  {
    id: "gadget",
    label: "Gadget",
    amount: 20000,
    tenure: 3,
    option: "A",
    payeeLabel: "Tech retailer",
  },
  {
    id: "travel",
    label: "Travel",
    amount: 24000,
    tenure: 6,
    option: "A",
    payeeLabel: "Airline / agency",
  },
];

const formatPHP = (value: number) => `₱${value.toLocaleString("en-PH")}`;

export function HeroQuickPreview() {
  const [activeId, setActiveId] = useState(SLIP_PRESETS[0].id);
  const preset = SLIP_PRESETS.find((item) => item.id === activeId) ?? SLIP_PRESETS[0];
  const plan = calculateInstallmentPlan(preset.amount, preset.tenure, preset.option);
  const refCode = `HAP-${Math.round(preset.amount / 1000)}K-${preset.tenure}M-OPT${preset.option}`;

  return (
    <div
      role="group"
      aria-label="Interactive sample remittance slip"
      className="w-full max-w-md mx-auto lg:ml-auto lg:mr-0 rounded-2xl bg-white border border-surface-line shadow-[0_18px_48px_-16px_rgba(21,30,38,0.14)] overflow-hidden text-left"
    >
      {/* Top Dark Ink Voucher Header */}
      <div className="bg-brand-charcoal-dark px-6 py-4 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-wide text-slate-200">
          Sample Payment Slip
        </span>
        <span className="font-mono text-[11px] font-medium text-brand-accent-light">
          {refCode}
        </span>
      </div>

      {/* Category Switcher Tabs */}
      <div
        role="tablist"
        onKeyDown={handleSelectionKeys}
        aria-label="Sample expense presets"
        className="grid grid-cols-4 border-b border-surface-line bg-surface-well/60"
      >
        {SLIP_PRESETS.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              id={`slip-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              aria-controls="slip-tabpanel"
              onClick={() => setActiveId(item.id)}
              className={`min-h-[44px] px-1 sm:px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-accent motion-reduce:transition-none ${
                isActive
                  ? "bg-white text-brand-accent shadow-[inset_0_-2px_0_#145E7D]"
                  : "text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-white/60"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Slip Body — Flat hairline-divided ledger rows (zero nested boxes) */}
      <div
        id="slip-tabpanel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`slip-tab-${activeId}`}
        className="p-6 space-y-5"
      >
        <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-dashed border-surface-line">
          <div>
            <p className="text-xs font-semibold text-brand-charcoal-muted">
              Sample monthly payment
            </p>
            <p className="mt-1 font-display text-4xl font-semibold tracking-tight text-brand-charcoal-dark tabular-nums">
              {formatPHP(plan.monthlyPayment)}
              <span className="font-sans text-sm font-medium text-brand-charcoal-muted ml-1">
                / mo
              </span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-semibold text-brand-charcoal-muted">Plan term</p>
            <p className="mt-1 text-sm font-bold text-brand-charcoal-dark tabular-nums">
              {preset.tenure} Months
            </p>
            <p className="text-xs font-semibold text-brand-accent">
              Option {preset.option}
            </p>
          </div>
        </div>

        <dl className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-brand-charcoal-muted">Sample bill amount</dt>
            <dd className="font-semibold text-brand-charcoal-dark tabular-nums">
              {formatPHP(preset.amount)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-brand-charcoal-muted">
              {preset.option === "A" ? "1st month upfront" : "Day 0 service fee (3%)"}
            </dt>
            <dd className="font-bold text-brand-amber tabular-nums">
              {formatPHP(plan.upfrontDue)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-brand-charcoal-muted">
              {preset.option === "B" ? "Total cash out (incl. fee)" : "Total installments"}
            </dt>
            <dd className="font-bold text-brand-charcoal-dark tabular-nums">
              {formatPHP(plan.totalCashOut)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-surface-line">
            <dt className="text-brand-charcoal-muted">Direct payee</dt>
            <dd className="inline-flex items-center gap-1.5 font-semibold text-brand-charcoal-dark">
              <ShieldCheck className="w-4 h-4 text-brand-accent shrink-0" aria-hidden="true" />
              <span>{preset.payeeLabel}</span>
            </dd>
          </div>
        </dl>

        <div className="pt-1 flex items-center justify-between gap-3">
          <p className="text-xs leading-snug text-brand-charcoal-muted">
            {plan.hasFinalAdjustment
              ? `Sample · Final month ${formatPHP(plan.finalMonthPayment)}`
              : "Sample · Fixed 3% monthly add-on"}
          </p>
          <Link
            href="#sample-computation"
            onClick={(event) => {
              // Leave modified clicks (new tab/window) to the browser's normal anchor behavior.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              dispatchCalculatorPrefill({
                category: heroCategories[preset.id],
                amount: preset.amount,
                tenure: preset.tenure,
                upfrontOption: preset.option,
              });
              scrollToAndFocusCalculator();
            }}
            className="min-h-[44px] inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:text-brand-accent-hover hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent rounded-md px-1"
          >
            <span>Try your amount</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
