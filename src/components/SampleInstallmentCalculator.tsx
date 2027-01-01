"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Info,
  MessageSquare,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { handleSelectionKeys } from "@/lib/selectionKeys";
import { buildMessengerUrl } from "@/lib/messenger";
import { buildQuoteSummary, buildReferenceCode } from "@/lib/quoteSummary";
import {
  AMOUNT_STEP,
  AVAILABLE_TENURES,
  EXPENSE_CATEGORIES,
  MAX_AMOUNT,
  MIN_AMOUNT,
  calculateInstallmentPlan,
  type ExpenseCategoryId,
  type Tenure,
  type UpfrontOption,
} from "@/lib/calculator";

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

const manilaPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

const dueDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function addMonths(date: Date, months: number) {
  const parts = manilaPartsFormatter.formatToParts(date);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);

  const targetMonthStart = new Date(Date.UTC(year, month - 1 + months, 1));
  const targetYear = targetMonthStart.getUTCFullYear();
  const targetMonth = targetMonthStart.getUTCMonth();
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();

  return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDayOfTargetMonth)));
}

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function formatPesos(val: number): string {
  return val.toLocaleString("en-PH");
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    try {
      const result = await Promise.race([
        navigator.clipboard.writeText(text).then(() => true),
        new Promise<false>((resolve) => setTimeout(() => resolve(false), 300)),
      ]);
      if (result) {
        return true;
      }
    } catch {
      // fallback below
    }
  }

  if (typeof document !== "undefined") {
    const focused = document.activeElement;
    const textarea = document.createElement("textarea");
    try {
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "0";
      textarea.setAttribute("readonly", "");
      const container = focused?.closest('[role="dialog"]') ?? document.body;
      container.appendChild(textarea);
      textarea.focus({ preventScroll: true });
      textarea.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
      if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    }
  }
  return false;
}

export function SampleInstallmentCalculator() {
  const [category, setCategory] = useState<ExpenseCategoryId>("tuition");
  const [amount, setAmount] = useState(17000);
  const [tenure, setTenure] = useState<Tenure>(6);
  const [upfrontOption, setUpfrontOption] = useState<UpfrontOption>("A");
  const [showComparison, setShowComparison] = useState(false);

  const [copiedSummary, setCopiedSummary] = useState(false);
  const [modalCopyState, setModalCopyState] = useState<"idle" | "copied" | "fallback">("idle");
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isClient = useIsClient();
  const anchorDate = useMemo(() => (isClient ? new Date() : null), [isClient]);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendButtonRef = useRef<HTMLButtonElement>(null);
  const modalCopyRequest = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isBelowMin = amount < MIN_AMOUNT;
  const isAboveMax = amount > MAX_AMOUNT;
  const selectedCategory =
    EXPENSE_CATEGORIES.find((item) => item.id === category) ?? EXPENSE_CATEGORIES[0];

  const schedule = useMemo(() => {
    const plan = calculateInstallmentPlan(amount, tenure, upfrontOption);

    return {
      ...plan,
      rows: plan.rows.map((row, index) => ({
        ...row,
        dueDate: anchorDate
          ? dueDateFormatter.format(addMonths(anchorDate, index + 1))
          : `Month ${index + 1} due`,
      })),
    };
  }, [amount, tenure, upfrontOption, anchorDate]);

  const effectiveAmount = schedule.effectiveAmount;

  const referenceCode = buildReferenceCode(schedule);
  const inquirySummaryMessage = useMemo(
    () => buildQuoteSummary(selectedCategory.label, schedule),
    [selectedCategory.label, schedule],
  );

  const [signedRef, setSignedRef] = useState<{ query: string; ref: string } | null>(null);
  const query = new URLSearchParams({
    category,
    amount: String(effectiveAmount),
    tenure: String(tenure),
    option: upfrontOption,
  }).toString();
  const messengerRef = signedRef?.query === query ? signedRef.ref : `calc_${referenceCode}`;

  useEffect(() => {
    if (!isInquiryModalOpen) return;

    const controller = new AbortController();
    async function loadRef() {
      try {
        const response = await fetch(`/api/messenger/ref?${query}`, { signal: controller.signal });
        if (!response.ok) return;
        const result = await response.json();
        if (!controller.signal.aborted && result?.enabled === true &&
          typeof result.ref === "string" && /^q1-[A-Za-z0-9_-]{1,97}$/.test(result.ref)) {
          setSignedRef({ query, ref: result.ref });
        }
      } catch {
        // Keep the original Messenger link if the request fails or is cancelled.
      }
    }
    void loadRef();
    return () => {
      controller.abort();
      setSignedRef(null);
    };
  }, [isInquiryModalOpen, query]);

  const handleCopySummary = useCallback(async () => {
    const ok = await copyToClipboard(inquirySummaryMessage);
    setCopiedSummary(ok);
    setToastMessage(ok ? "Summary copied to clipboard!" : "Open the inquiry summary to copy manually.");

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopiedSummary(false);
    }, 2500);

    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, [inquirySummaryMessage]);

  const handleCopyQuote = useCallback(async () => {
    const request = ++modalCopyRequest.current;
    const ok = await copyToClipboard(inquirySummaryMessage);
    if (request === modalCopyRequest.current) {
      setModalCopyState(ok ? "copied" : "fallback");
    }
  }, [inquirySummaryMessage]);

  function handleInquiryOpenChange(open: boolean) {
    setIsInquiryModalOpen(open);
    if (open) {
      setModalCopyState("idle");
      void handleCopyQuote();
    }
  }

  const handleResetDefaults = useCallback(() => {
    setCategory("tuition");
    setAmount(17000);
    setTenure(6);
    setUpfrontOption("A");
    setToastMessage("Reset to ₱17,000, 6 months, Option A.");

    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const canDecrease = effectiveAmount > MIN_AMOUNT;
  const canIncrease = effectiveAmount < MAX_AMOUNT;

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
          {/* Left: Clean Hairline-Divided Controls Surface */}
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

          {/* Right: Dark-Ink Live Estimate Ledger */}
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
        </div>

        {/* Desktop Tabular Schedule View */}
        <div className="mt-10 hidden overflow-hidden rounded-2xl border border-surface-line bg-white md:block">
          <div
            tabIndex={0}
            role="region"
            aria-label="Monthly installment payment schedule"
            className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
          >
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="bg-surface-well text-brand-charcoal-dark border-b border-surface-line">
                  {["Month", "Due Date", "Principal", "Monthly Payment"].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-6 py-4 text-center text-xs font-bold uppercase tracking-[0.12em]"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-line">
                {upfrontOption === "B" && (
                  <tr className="bg-brand-amber-subtle/60">
                    <td className="px-6 py-4 text-center text-sm font-bold text-brand-charcoal-dark">
                      Day 0
                      <span className="ml-2 inline-flex items-center rounded-full bg-brand-amber-subtle border border-brand-amber/25 px-2.5 py-0.5 text-xs font-semibold text-brand-amber">
                        upfront fee
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-medium text-brand-charcoal">
                      Day of Release (Day 0)
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-brand-charcoal-muted">
                      1-month service fee
                    </td>
                    <td className="px-6 py-4 text-center text-base font-bold tabular-nums text-brand-amber">
                      {currency.format(schedule.oneMonthInterest)}
                    </td>
                  </tr>
                )}

                {schedule.rows.map((row) => (
                  <tr key={row.month} className="bg-white">
                    <td className="px-6 py-4 text-center text-sm font-bold text-brand-charcoal-dark">
                      Month {row.month}
                      {row.isUpfront && (
                        <span className="ml-2 inline-flex items-center rounded-full bg-brand-amber-subtle border border-brand-amber/25 px-2.5 py-0.5 text-xs font-semibold text-brand-amber">
                          upfront
                        </span>
                      )}
                      {row.isFinalAdjusted && (
                        <span className="ml-2 inline-flex items-center rounded-full bg-surface-well px-2.5 py-0.5 text-xs font-semibold text-brand-charcoal">
                          final adjusted
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-medium text-brand-charcoal tabular-nums">
                      {row.dueDate}
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-semibold tabular-nums text-brand-charcoal">
                      {currency.format(row.principal)}
                    </td>
                    <td
                      className={`px-6 py-4 text-center text-base font-bold tabular-nums ${
                        row.isUpfront ? "text-brand-amber" : "text-brand-accent"
                      }`}
                    >
                      {currency.format(row.payment)}
                    </td>
                  </tr>
                ))}

                <tr className="bg-surface-bg border-t-2 border-surface-line">
                  <th
                    scope="row"
                    className="px-6 py-4 text-center text-sm font-bold text-brand-charcoal-dark"
                  >
                    {upfrontOption === "B" ? "Total Installments" : "Total"}
                  </th>
                  <td className="px-6 py-4 text-center text-xs font-medium text-brand-charcoal-muted">
                    {schedule.hasFinalAdjustment
                      ? "Exact sum (final month adjusted)"
                      : upfrontOption === "B"
                      ? "Fixed Repayment Plan"
                      : "All installments"}
                  </td>
                  <td className="px-6 py-4 text-center text-base font-bold tabular-nums text-brand-charcoal-dark">
                    {currency.format(effectiveAmount)}
                  </td>
                  <td className="px-6 py-4 text-center text-base font-bold tabular-nums text-brand-accent">
                    {currency.format(schedule.totalRepayment)}
                  </td>
                </tr>

                {upfrontOption === "B" && (
                  <tr className="bg-brand-amber-subtle/75">
                    <th
                      scope="row"
                      colSpan={3}
                      className="px-6 py-4 text-right text-sm font-bold text-brand-amber"
                    >
                      Total Cash Out (Installments + Day 0 One-Time Service Fee):
                    </th>
                    <td className="px-6 py-4 text-center text-lg font-bold tabular-nums text-brand-amber">
                      {currency.format(schedule.totalCashOut)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Responsive Card List Schedule View */}
        <div className="mt-8 space-y-3 md:hidden">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-lg font-semibold text-brand-charcoal-dark">
              Payment Schedule
            </h3>
            <span className="rounded-full bg-surface-well px-3 py-1 text-xs font-bold text-brand-charcoal tabular-nums">
              {tenure} Months
            </span>
          </div>

          <div className="space-y-3" role="feed" aria-label="Monthly installment payment schedule cards">
            {upfrontOption === "B" && (
              <article
                aria-label="Day 0 1-Month Service Fee details"
                className="rounded-2xl border border-brand-amber/30 bg-brand-amber-subtle/60 p-4"
              >
                <div className="flex items-center justify-between border-b border-brand-amber/20 pb-2.5 gap-2">
                  <span className="text-sm font-bold text-brand-charcoal-dark">
                    Day 0 · 1-Month Service Fee
                  </span>
                  <span className="text-xs font-medium text-brand-charcoal-muted">
                    Release Day
                  </span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-xs text-brand-charcoal-muted">Advance Service Fee (3%)</span>
                  <span className="text-base font-bold tabular-nums text-brand-amber">
                    {currency.format(schedule.oneMonthInterest)}
                  </span>
                </div>
              </article>
            )}

            {schedule.rows.map((row) => (
              <article
                key={row.month}
                aria-label={`Month ${row.month} payment details`}
                className="rounded-2xl border border-surface-line bg-white p-4"
              >
                <div className="flex items-center justify-between border-b border-surface-line/70 pb-2.5 gap-2">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="text-sm font-bold text-brand-charcoal-dark">
                      Month {row.month}
                    </span>
                    {row.isUpfront && (
                      <span className="inline-flex items-center rounded-full bg-brand-amber-subtle px-2 py-0.5 text-xs font-semibold text-brand-amber">
                        upfront
                      </span>
                    )}
                    {row.isFinalAdjusted && (
                      <span className="inline-flex items-center rounded-full bg-surface-well px-2 py-0.5 text-xs font-semibold text-brand-charcoal">
                        final adjusted
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-brand-charcoal-muted tabular-nums">
                    {row.dueDate}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-brand-charcoal-muted">Principal</p>
                    <p className="font-semibold tabular-nums text-brand-charcoal-dark">
                      {currency.format(row.principal)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-brand-charcoal-muted">Payment</p>
                    <p
                      className={`font-bold tabular-nums ${
                        row.isUpfront ? "text-brand-amber" : "text-brand-accent"
                      }`}
                    >
                      {currency.format(row.payment)}
                    </p>
                  </div>
                </div>
              </article>
            ))}

            <div className="rounded-2xl bg-brand-charcoal-dark text-white p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-300">Total Principal</p>
                  <p className="text-base font-bold tabular-nums">
                    {currency.format(effectiveAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-300">
                    {upfrontOption === "B" ? "Total Installments" : "Total Repayment"}
                  </p>
                  <p className="text-lg font-bold tabular-nums text-brand-accent-light">
                    {currency.format(schedule.totalRepayment)}
                  </p>
                </div>
              </div>
              {upfrontOption === "B" && (
                <div className="flex items-center justify-between border-t border-white/15 pt-2.5">
                  <span className="text-xs font-semibold text-amber-200">
                    Total Cash Out (incl. Day 0 fee)
                  </span>
                  <span className="text-base font-bold tabular-nums text-amber-300">
                    {currency.format(schedule.totalCashOut)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Terms Note */}
        <p className="mt-6 flex items-start gap-2.5 text-sm text-brand-charcoal-muted leading-relaxed max-w-4xl">
          <Info className="w-4 h-4 text-brand-accent shrink-0 mt-1" aria-hidden="true" />
          <span>
            <strong className="text-brand-charcoal-dark">Plan terms:</strong> Fixed 3% monthly add-on on the original amount financed. Any rounding difference adjusts the final month so rows sum exactly. Under Option B, the Day 0 one-time 3% service fee is included in Total Cash Out. A 3-day grace period applies before a flat ₱300 late fee, and early payoff has zero pre-termination penalty. All figures are sample estimates subject to document review and approval.
          </span>
        </p>
      </div>

      {/* Inquiry Confirmation Modal */}
      <Dialog open={isInquiryModalOpen} onOpenChange={handleInquiryOpenChange}>
        <DialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            sendButtonRef.current?.focus({ preventScroll: true });
          }}
          className="max-w-lg grid-cols-1 bg-white border-surface-line p-4 sm:p-7"
        >
          <DialogHeader className="pr-12">
            <DialogTitle className="font-display text-2xl font-semibold text-brand-charcoal-dark">
              Review your plan summary
            </DialogTitle>
            <DialogDescription className="text-brand-charcoal-muted">
              Check these sample figures before pasting them into Facebook Messenger.
            </DialogDescription>
          </DialogHeader>

          <dl className="divide-y divide-surface-line border-y border-surface-line text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-xs font-bold uppercase tracking-wider text-brand-charcoal-muted">
                Reference Code
              </dt>
              <dd className="font-mono text-xs font-semibold text-brand-accent">
                {referenceCode}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-brand-charcoal-muted">Category</dt>
              <dd className="font-semibold text-brand-charcoal-dark">{selectedCategory.label}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-brand-charcoal-muted">Amount Financed</dt>
              <dd className="font-semibold tabular-nums text-brand-charcoal-dark">
                ₱{formatPesos(effectiveAmount)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-brand-charcoal-muted">Plan term</dt>
              <dd className="font-semibold tabular-nums text-brand-charcoal-dark">
                {tenure} Months · Option {upfrontOption}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-brand-charcoal-muted">Monthly Payment</dt>
              <dd className="font-bold tabular-nums text-brand-accent">
                ₱{formatPesos(schedule.monthlyPayment)} / mo
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-brand-charcoal-muted">Upfront Due</dt>
              <dd className="font-bold tabular-nums text-brand-amber">
                ₱{formatPesos(schedule.upfrontDue)}
              </dd>
            </div>
            {upfrontOption === "B" && (
              <div className="flex items-center justify-between py-2.5">
                <dt className="font-semibold text-brand-amber">Total Cash Out (incl. Day 0 fee)</dt>
                <dd className="font-bold tabular-nums text-brand-amber">
                  ₱{formatPesos(schedule.totalCashOut)}
                </dd>
              </div>
            )}
          </dl>

          <div>
            <p className="mb-1 text-xs font-bold text-brand-charcoal-muted">
              Summary to paste in Messenger:
            </p>
            <pre className="rounded-xl border border-surface-line bg-surface-bg p-3 text-xs font-mono text-brand-charcoal whitespace-pre-wrap wrap-anywhere leading-relaxed select-all">
              {inquirySummaryMessage}
            </pre>
          </div>

          <div>
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyQuote}
              className="w-full rounded-full border-brand-accent font-semibold text-brand-accent hover:bg-brand-accent-subtle hover:text-brand-accent-hover"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy quote summary
            </Button>
            <p role="status" aria-live="polite" className="mt-2 text-center text-sm font-medium text-brand-charcoal">
              {modalCopyState === "copied" && "Quote summary copied to clipboard."}
              {modalCopyState === "fallback" && "Couldn’t copy the quote summary. Select the text above and copy it manually."}
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsInquiryModalOpen(false)}
              className="min-h-[44px] h-11 rounded-full border-surface-line font-semibold text-brand-charcoal hover:bg-surface-well focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
            >
              Cancel
            </Button>
            <Button
              asChild
              className="min-h-[44px] h-auto rounded-full bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold whitespace-normal text-center px-2 sm:px-6 shadow-sm focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
            >
              <a
                href={buildMessengerUrl(messengerRef)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsInquiryModalOpen(false)}
                className="inline-flex items-center justify-center gap-1 sm:gap-2"
              >
                <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Open Facebook Messenger</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80 shrink-0" aria-hidden="true" />
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
