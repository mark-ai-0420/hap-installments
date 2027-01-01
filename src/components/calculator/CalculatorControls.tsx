"use client";

import { AlertCircle, ArrowLeftRight, ChevronDown, ChevronUp, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { handleSelectionKeys } from "@/lib/selectionKeys";
import { AMOUNT_STEP, AVAILABLE_TENURES, EXPENSE_CATEGORIES, MAX_AMOUNT, MIN_AMOUNT } from "@/lib/calculator";
import { currency, formatPesos } from "./helpers";
import type { CalculatorState } from "./useInstallmentCalculator";

type Props = Pick<CalculatorState,
  "category"
  | "setCategory"
  | "amount"
  | "setAmount"
  | "tenure"
  | "setTenure"
  | "upfrontOption"
  | "setUpfrontOption"
  | "showComparison"
  | "setShowComparison"
  | "isBelowMin"
  | "isAboveMax"
  | "canDecrease"
  | "canIncrease"
  | "schedule"
  | "effectiveAmount"
  | "handleResetDefaults"
>;

export function CalculatorControls({
  category,
  setCategory,
  amount,
  setAmount,
  tenure,
  setTenure,
  upfrontOption,
  setUpfrontOption,
  showComparison,
  setShowComparison,
  isBelowMin,
  isAboveMax,
  canDecrease,
  canIncrease,
  schedule,
  effectiveAmount,
  handleResetDefaults,
}: Props) {
  return (
    <div className="rounded-2xl border border-surface-line bg-surface-bg p-6 sm:p-8 space-y-7">
      {/* 1. Expense Category */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-charcoal-muted mb-3">
          Expense category
        </p>
        <div
          role="radiogroup"
          onKeyDown={handleSelectionKeys}
          aria-label="Expense category"
          className="flex flex-wrap gap-2"
        >
          {EXPENSE_CATEGORIES.map((item) => {
            const isSelected = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setCategory(item.id)}
                className={`min-h-[44px] rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none ${
                  isSelected
                    ? "bg-brand-charcoal-dark text-white"
                    : "bg-white border border-surface-line text-brand-charcoal hover:bg-surface-well"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Amount Financed + Range Slider + Steppers + Presets */}
      <div className="pt-6 border-t border-surface-line">
        <div className="flex items-center justify-between gap-4 mb-3">
          <label
            htmlFor="amount-financed"
            className="text-xs font-bold uppercase tracking-[0.12em] text-brand-charcoal-muted"
          >
            Amount financed (PHP)
          </label>
          <span id="amount-range" className="text-xs font-semibold text-brand-charcoal-muted tabular-nums">
            ₱5,000 – ₱100,000
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            aria-label="Decrease amount"
            disabled={!canDecrease}
            onClick={() => setAmount(Math.max(MIN_AMOUNT, effectiveAmount - AMOUNT_STEP))}
            className="h-11 w-11 shrink-0 rounded-full border-surface-line bg-white p-0 text-brand-charcoal-dark hover:bg-surface-well focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </Button>
          <input
            id="amount-financed"
            type="number"
            inputMode="numeric"
            enterKeyHint="done"
            min={MIN_AMOUNT}
            max={MAX_AMOUNT}
            step={1}
            aria-label="Amount Financed in Philippine Pesos"
            aria-invalid={isBelowMin || isAboveMax}
            aria-describedby={
              isBelowMin
                ? "amount-range amount-min-helper"
                : isAboveMax
                ? "amount-range amount-max-helper"
                : "amount-range"
            }
            value={amount === 0 ? "" : Number.isFinite(amount) ? amount : effectiveAmount}
            onBlur={() => setAmount(effectiveAmount)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            onPaste={(event) => {
              const text = event.clipboardData.getData("text").trim();
              if (!/^₱?\s*(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text)) return;
              if (!/[₱,\s]/.test(text)) return;
              event.preventDefault();
              setAmount(Number(text.replace(/[₱,]/g, "")));
            }}
            onChange={(event) => {
              const val = event.target.value;
              if (val === "") {
                setAmount(0);
                return;
              }
              const nextAmount = Number(val);
              if (!Number.isNaN(nextAmount)) {
                setAmount(nextAmount);
              }
            }}
            className="w-full min-w-0 rounded-xl border border-surface-line bg-white px-2 sm:px-4 py-2.5 font-display text-xl sm:text-3xl font-semibold tabular-nums text-brand-charcoal-dark outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 motion-reduce:transition-none"
          />
          <Button
            type="button"
            variant="outline"
            aria-label="Increase amount"
            disabled={!canIncrease}
            onClick={() => setAmount(Math.min(MAX_AMOUNT, effectiveAmount + AMOUNT_STEP))}
            className="h-11 w-11 shrink-0 rounded-full border-surface-line bg-white p-0 text-brand-charcoal-dark hover:bg-surface-well focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Synchronized Tactile Range Slider */}
        <div className="mt-2">
          <input
            type="range"
            aria-label="Slide to adjust amount financed"
            aria-valuetext={currency.format(effectiveAmount)}
            min={MIN_AMOUNT}
            max={MAX_AMOUNT}
            step={AMOUNT_STEP}
            value={effectiveAmount}
            onChange={(event) => setAmount(Number(event.target.value))}
            className="hap-slider w-full"
          />
        </div>

        {isBelowMin && (
          <p
            id="amount-min-helper"
            className="mt-1 text-xs font-bold text-brand-amber flex items-center gap-1.5"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Minimum financing amount is ₱5,000</span>
          </p>
        )}
        {isAboveMax && (
          <p
            id="amount-max-helper"
            className="mt-1 text-xs font-bold text-brand-amber flex items-center gap-1.5"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Maximum sample financing amount is ₱100,000</span>
          </p>
        )}

        {/* Quick Presets & Reset */}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-brand-charcoal-muted mr-1">
            Quick fill:
          </span>
          {[10000, 20000, 35000, 50000].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(preset)}
              className={`min-h-[44px] min-w-[58px] rounded-lg px-3 py-2 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none ${
                amount === preset
                  ? "bg-brand-accent text-white"
                  : "bg-white border border-surface-line text-brand-charcoal hover:bg-surface-well"
              }`}
            >
              ₱{(preset / 1000).toFixed(0)}k
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetDefaults}
            title="Reset to default ₱17,000 / 6 months / Option A"
            className="min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark border border-dashed border-surface-line bg-white hover:bg-surface-well transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent inline-flex items-center gap-1.5 motion-reduce:transition-none"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 3. Tenure & Upfront Option */}
      <div className="pt-6 border-t border-surface-line grid sm:grid-cols-2 gap-6">
        <div>
          <p
            id="tenure-label"
            className="text-xs font-bold uppercase tracking-[0.12em] text-brand-charcoal-muted mb-3"
          >
            Plan term
          </p>
          <div
            role="radiogroup"
            onKeyDown={handleSelectionKeys}
            aria-labelledby="tenure-label"
            className="grid grid-cols-2 gap-2"
          >
            {AVAILABLE_TENURES.map((months) => (
              <Button
                key={months}
                type="button"
                role="radio"
                aria-checked={tenure === months}
                tabIndex={tenure === months ? 0 : -1}
                variant={tenure === months ? "default" : "outline"}
                onClick={() => setTenure(months)}
                className={`min-h-[48px] rounded-xl text-sm sm:text-base font-semibold motion-reduce:transition-none ${
                  tenure === months
                    ? "bg-brand-charcoal-dark text-white hover:bg-brand-charcoal"
                    : "border-surface-line bg-white text-brand-charcoal-dark hover:bg-surface-well"
                }`}
              >
                {months} months
              </Button>
            ))}
          </div>
        </div>

        <div>
          <p
            id="upfront-label"
            className="text-xs font-bold uppercase tracking-[0.12em] text-brand-charcoal-muted mb-3"
          >
            Upfront option
          </p>
          <div
            role="radiogroup"
            onKeyDown={handleSelectionKeys}
            aria-labelledby="upfront-label"
            className="grid grid-cols-2 gap-2"
          >
            {(["A", "B"] as const).map((option) => (
              <Button
                key={option}
                type="button"
                role="radio"
                aria-checked={upfrontOption === option}
                tabIndex={upfrontOption === option ? 0 : -1}
                variant={upfrontOption === option ? "default" : "outline"}
                onClick={() => setUpfrontOption(option)}
                className={`min-h-[48px] rounded-xl text-sm sm:text-base font-semibold motion-reduce:transition-none ${
                  upfrontOption === option
                    ? "bg-brand-accent text-white hover:bg-brand-accent-hover"
                    : "border-surface-line bg-white text-brand-charcoal-dark hover:bg-surface-well"
                }`}
              >
                Option {option}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Option A vs B Expandable Comparison */}
      <div className="pt-5 border-t border-surface-line">
        <button
          type="button"
          id="toggle-comparison-helper"
          aria-expanded={showComparison}
          aria-controls={showComparison ? "comparison-breakdown-panel" : undefined}
          onClick={() => setShowComparison((prev) => !prev)}
          className="flex w-full min-h-[44px] items-center justify-between rounded-lg py-2 text-sm font-semibold text-brand-accent hover:text-brand-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent transition-colors motion-reduce:transition-none"
        >
          <span className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Compare Option A vs Option B</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-brand-charcoal-muted">
            <span>{showComparison ? "Hide" : "Show"}</span>
            {showComparison ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {showComparison && (
          <div
            id="comparison-breakdown-panel"
            role="region"
            aria-label="Side-by-side comparison of Upfront Option A and Option B"
            className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <button
              type="button"
              aria-pressed={upfrontOption === "A"}
              onClick={() => setUpfrontOption("A")}
              className={`text-left rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none ${
                upfrontOption === "A"
                  ? "border-brand-accent bg-brand-accent-subtle"
                  : "border-surface-line bg-white hover:bg-surface-well/60"
              }`}
            >
              <p className="text-sm font-bold text-brand-charcoal-dark">
                Option A · 1st Month Upfront
              </p>
              <p className="mt-1.5 text-xs text-brand-charcoal-muted tabular-nums">
                Upfront: <strong className="text-brand-amber">₱{formatPesos(schedule.monthlyPayment)}</strong> · {tenure - 1} months left
              </p>
              <p className="mt-1 text-xs text-brand-charcoal">
                Pay month 1 upfront, leaving {tenure - 1} monthly payments.
              </p>
            </button>

            <button
              type="button"
              aria-pressed={upfrontOption === "B"}
              onClick={() => setUpfrontOption("B")}
              className={`text-left rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none ${
                upfrontOption === "B"
                  ? "border-brand-accent bg-brand-accent-subtle"
                  : "border-surface-line bg-white hover:bg-surface-well/60"
              }`}
            >
              <p className="text-sm font-bold text-brand-charcoal-dark">
                Option B · 1-Month Service Fee
              </p>
              <p className="mt-1.5 text-xs text-brand-charcoal-muted tabular-nums">
                Upfront: <strong className="text-brand-amber">₱{formatPesos(schedule.oneMonthInterest)}</strong> · full {tenure} months
              </p>
              <p className="mt-1 text-xs text-brand-charcoal">
                Lowest cash due on Day 0, followed by {tenure} full monthly payments.
              </p>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
