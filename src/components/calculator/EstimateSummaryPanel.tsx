"use client";

import { Check, Copy, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { currency } from "./helpers";
import type { CalculatorState } from "./useInstallmentCalculator";

type Props = Pick<CalculatorState,
  "tenure"
  | "upfrontOption"
  | "schedule"
  | "selectedCategory"
  | "referenceCode"
  | "copiedSummary"
  | "toastMessage"
  | "sendButtonRef"
  | "handleCopySummary"
  | "handleInquiryOpenChange"
>;

export function EstimateSummaryPanel({
  tenure,
  upfrontOption,
  schedule,
  selectedCategory,
  referenceCode,
  copiedSummary,
  toastMessage,
  sendButtonRef,
  handleCopySummary,
  handleInquiryOpenChange,
}: Props) {
  return (
    <div
      role="region"
      aria-label="Live estimate summary"
      className="rounded-2xl bg-brand-charcoal-dark text-white p-6 sm:p-7 lg:sticky lg:top-28 shadow-[0_18px_48px_-16px_rgba(21,30,38,0.28)]"
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/15">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
          Estimate Summary
        </span>
        <span className="font-mono text-xs text-brand-accent-light">
          {referenceCode}
        </span>
      </div>

      <div className="py-5 border-b border-white/15">
        <p className="text-xs font-semibold text-slate-300">
          Monthly Payment
        </p>
        <p className="mt-1 font-display text-4xl sm:text-[2.75rem] font-semibold tracking-tight leading-none text-white tabular-nums">
          {currency.format(schedule.monthlyPayment)}
        </p>
        {schedule.hasFinalAdjustment && (
          <p className="mt-2 text-xs text-slate-300 tabular-nums">
            Month {tenure} adjusted: {currency.format(schedule.finalMonthPayment)}
          </p>
        )}
      </div>

      <dl className="py-5 space-y-3 text-sm border-b border-white/15">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-slate-300">Category</dt>
          <dd className="font-semibold text-white text-right">
            {selectedCategory.label}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-slate-300">
            {upfrontOption === "A"
              ? "1st Month Upfront"
              : "Day 0 Service Fee (3%)"}
          </dt>
          <dd className="font-bold text-amber-300 tabular-nums">
            {currency.format(schedule.upfrontDue)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-slate-300">
            {upfrontOption === "B" ? "Total Installments" : "Total Repayment"}
          </dt>
          <dd className="font-semibold text-white tabular-nums">
            {currency.format(schedule.totalRepayment)}
          </dd>
        </div>
        {upfrontOption === "B" && (
          <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-white/15">
            <dt className="font-semibold text-amber-200">
              Total Cash Out (incl. fee)
            </dt>
            <dd className="font-bold text-amber-300 text-base tabular-nums">
              {currency.format(schedule.totalCashOut)}
            </dd>
          </div>
        )}
      </dl>

      <div className="pt-5 space-y-2.5">
        <Button
          ref={sendButtonRef}
          onClick={() => handleInquiryOpenChange(true)}
          type="button"
          className="w-full min-h-[44px] h-11 rounded-full bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold px-5 text-sm shadow-sm transition-colors motion-reduce:transition-none"
        >
          <MessageSquare className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Send This Breakdown</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleCopySummary}
          className="w-full min-h-[44px] rounded-full border-white/25 bg-transparent hover:bg-white/10 text-white hover:text-white font-semibold px-5 text-sm transition-colors motion-reduce:transition-none"
        >
          {copiedSummary ? (
            <>
              <Check className="mr-2 h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Copy Summary</span>
            </>
          )}
        </Button>
      </div>

      {toastMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs font-medium text-emerald-200 text-center"
        >
          {toastMessage}
        </p>
      )}
    </div>
  );
}
