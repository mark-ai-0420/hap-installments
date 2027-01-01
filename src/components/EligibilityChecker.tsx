"use client";

import { useState } from "react";
import {
  GraduationCap,
  Award,
  ShoppingBag,
  Smartphone,
  Plane,
  Building2,
  CheckCircle2,
  Clock,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  FileCheck,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildMessengerUrl } from "@/lib/messenger";
import { handleSelectionKeys } from "@/lib/selectionKeys";
import { dispatchCalculatorPrefill, eligibilityCategories, scrollToAndFocusCalculator } from "./calculator/prefill";

interface ExpenseOption {
  id: keyof typeof eligibilityCategories;
  title: string;
  subtitle: string;
  icon: typeof GraduationCap;
}

const EXPENSE_OPTIONS: ExpenseOption[] = [
  {
    id: "tuition",
    title: "College / University Tuition",
    subtitle: "Semestral tuition, midterm down-payments, and laboratory fees",
    icon: GraduationCap,
  },
  {
    id: "board-review",
    title: "Board Review / Certification",
    subtitle: "Licensure examination review centers and professional training",
    icon: Award,
  },
  {
    id: "appliances-furniture",
    title: "Home Appliances & Furniture",
    subtitle: "Brand-new air conditioners, refrigerators, cabinets, and home essentials",
    icon: ShoppingBag,
  },
  {
    id: "gadgets-tech",
    title: "Gadgets, Phones & Laptops",
    subtitle: "Smartphones, tablets, and laptops for school or work from accredited stores",
    icon: Smartphone,
  },
  {
    id: "flights",
    title: "Flights & Vacation Packages",
    subtitle: "Domestic and international airline tickets and travel packages",
    icon: Plane,
  },
  {
    id: "hotel-tour",
    title: "Hotel & Tour Bookings",
    subtitle: "Resort bookings, group itinerary packages, and registered tours",
    icon: Building2,
  },
];

type BillStatus = "ready" | "waiting";

export function EligibilityChecker() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseOption["id"] | null>(null);
  const [billStatus, setBillStatus] = useState<BillStatus | null>(null);

  const selectedExpenseObj = EXPENSE_OPTIONS.find(
    (opt) => opt.id === selectedExpense
  );

  const handleSelectExpense = (id: ExpenseOption["id"]) => {
    setSelectedExpense(id);
  };

  const handleSelectBillStatus = (status: BillStatus) => {
    setBillStatus(status);
  };

  const handleReset = () => {
    setStep(1);
    setSelectedExpense(null);
    setBillStatus(null);
  };

  const sampleComputationButton = (
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        if (!selectedExpense) return;
        dispatchCalculatorPrefill({ category: eligibilityCategories[selectedExpense] });
        scrollToAndFocusCalculator();
      }}
      className="w-full sm:w-auto h-auto whitespace-normal rounded-full px-6 py-3 min-h-[48px] font-semibold text-slate-700 border-slate-300 hover:bg-white transition-colors focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
    >
      See sample computation
    </Button>
  );

  return (
    <section
      id="eligibility"
      aria-labelledby="eligibility-heading"
      className="tabular-nums py-20 md:py-28 bg-white border-b border-surface-line"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2
            id="eligibility-heading"
            className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold text-brand-charcoal-dark tracking-[-0.02em] leading-[1.12] mb-4"
          >
            Check your eligibility in 15 seconds
          </h2>
          <p className="text-base sm:text-lg text-brand-charcoal-muted leading-relaxed">
            Answer two quick questions to see what to send before messaging us.
          </p>
        </div>

        {/* Step Progress Tracker */}
        <nav
          aria-label="Eligibility Checker Steps"
          className="mb-8 max-w-xl mx-auto"
        >
          <ol className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-600">
            <li className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors motion-reduce:transition-none ${
                  step === 1
                    ? "bg-brand-accent text-white ring-4 ring-brand-accent/15"
                    : step > 1
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {step > 1 ? "✓" : "1"}
              </span>
              <span
                className={step === 1 ? "font-bold text-brand-charcoal-dark" : "text-slate-600"}
              >
                Expense Type
              </span>
            </li>
            <li
              className={`flex-1 h-0.5 mx-3 sm:mx-4 transition-colors motion-reduce:transition-none ${
                step >= 2 ? "bg-emerald-500" : "bg-slate-200"
              }`}
              aria-hidden="true"
            />
            <li className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors motion-reduce:transition-none ${
                  step === 2
                    ? "bg-brand-accent text-white ring-4 ring-brand-accent/15"
                    : step > 2
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {step > 2 ? "✓" : "2"}
              </span>
              <span
                className={step === 2 ? "font-bold text-brand-charcoal-dark" : "text-slate-600"}
              >
                Quotation
              </span>
            </li>
            <li
              className={`flex-1 h-0.5 mx-3 sm:mx-4 transition-colors motion-reduce:transition-none ${
                step === 3 ? "bg-brand-accent" : "bg-slate-200"
              }`}
              aria-hidden="true"
            />
            <li className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors motion-reduce:transition-none ${
                  step === 3
                    ? "bg-brand-accent text-white ring-4 ring-brand-accent/15"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                3
              </span>
              <span
                className={step === 3 ? "font-bold text-brand-charcoal-dark" : "text-slate-600"}
              >
                Result
              </span>
            </li>
          </ol>
        </nav>

        {/* Interactive Surface */}
        <div className="rounded-2xl border border-surface-line bg-surface-bg p-6 sm:p-10">
          {/* STEP 1 */}
          {step === 1 && (
            <fieldset>
              <legend className="text-xl sm:text-2xl font-bold text-brand-charcoal tracking-tight mb-2">
                What do you need to pay?
              </legend>
              <p className="text-sm sm:text-base text-slate-600 mb-6 font-normal">
                Pick the option that best matches your bill or booking.
              </p>

              <div
                role="radiogroup"
                onKeyDown={handleSelectionKeys}
                aria-label="Expense type options"
                className="grid sm:grid-cols-2 gap-4 mb-8"
              >
                {EXPENSE_OPTIONS.map((option, index) => {
                  const Icon = option.icon;
                  const isSelected = selectedExpense === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={isSelected || (!selectedExpense && index === 0) ? 0 : -1}
                      onClick={() => handleSelectExpense(option.id)}
                      className={`flex items-start gap-4 p-5 rounded-2xl border text-left min-h-[56px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 motion-reduce:transition-none ${
                        isSelected
                          ? "bg-white border-brand-accent shadow-sm ring-1 ring-brand-accent"
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                      }`}
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors motion-reduce:transition-none ${
                          isSelected
                            ? "bg-blue-50 text-brand-accent"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-base font-bold text-brand-charcoal-dark">
                            {option.title}
                          </p>
                          <span
                            className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "border-brand-accent bg-brand-accent"
                                : "border-slate-300 bg-white"
                            }`}
                            aria-hidden="true"
                          >
                            {isSelected && (
                              <span className="h-1.5 w-1.5 rounded-full bg-white" />
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                          {option.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  disabled={!selectedExpense}
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto h-auto whitespace-normal bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-8 py-3 min-h-[48px] font-semibold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 motion-reduce:transition-none"
                >
                  <span>Continue to Step 2</span>
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </fieldset>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <fieldset>
              <legend className="text-xl sm:text-2xl font-bold text-brand-charcoal tracking-tight mb-2">
                Do you have your bill or quotation?
              </legend>
              <p className="text-sm sm:text-base text-slate-600 mb-6 font-normal">
                We pay schools, accredited stores, and travel agencies directly using your official bill or quote.
              </p>

              <div
                role="radiogroup"
                onKeyDown={handleSelectionKeys}
                aria-label="Billing document status"
                className="space-y-4 mb-8"
              >
                {/* Option Ready */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={billStatus === "ready"}
                  tabIndex={billStatus === "waiting" ? -1 : 0}
                  onClick={() => handleSelectBillStatus("ready")}
                  className={`w-full flex items-start gap-4 p-5 rounded-2xl border text-left min-h-[56px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 motion-reduce:transition-none ${
                    billStatus === "ready"
                      ? "bg-white border-brand-accent shadow-sm ring-1 ring-brand-accent"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors motion-reduce:transition-none ${
                      billStatus === "ready"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-base font-bold text-brand-charcoal-dark">
                        Yes, I have an assessment / quotation ready
                      </p>
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                          billStatus === "ready"
                            ? "border-brand-accent bg-brand-accent"
                            : "border-slate-300 bg-white"
                        }`}
                        aria-hidden="true"
                      >
                        {billStatus === "ready" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                      I have an official tuition assessment form, store
                      quotation/invoice, or formal travel reservation quote
                      showing the total payable.
                    </p>
                  </div>
                </button>

                {/* Option Waiting */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={billStatus === "waiting"}
                  tabIndex={billStatus === "waiting" ? 0 : -1}
                  onClick={() => handleSelectBillStatus("waiting")}
                  className={`w-full flex items-start gap-4 p-5 rounded-2xl border text-left min-h-[56px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 motion-reduce:transition-none ${
                    billStatus === "waiting"
                      ? "bg-white border-amber-500 shadow-sm ring-1 ring-amber-500"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors motion-reduce:transition-none ${
                      billStatus === "waiting"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Clock className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-base font-bold text-brand-charcoal-dark">
                        Still waiting for my bill / quotation
                      </p>
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                          billStatus === "waiting"
                            ? "border-amber-600 bg-amber-600"
                            : "border-slate-300 bg-white"
                        }`}
                        aria-hidden="true"
                      >
                        {billStatus === "waiting" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                      I am waiting for my school registrar, accredited store, or
                      travel agency to send the official assessment or quotation.
                    </p>
                  </div>
                </button>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto h-auto whitespace-normal rounded-full px-6 py-3 min-h-[48px] font-semibold text-brand-charcoal border-slate-300 hover:bg-white transition-all motion-reduce:transition-none"
                >
                  Back to Step 1
                </Button>
                <Button
                  type="button"
                  disabled={!billStatus}
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto h-auto whitespace-normal bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-8 py-3 min-h-[48px] font-semibold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 motion-reduce:transition-none"
                >
                  <span>See What to Send Next</span>
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </fieldset>
          )}

          {/* STEP 3 (RESULT) */}
          {step === 3 && (
            <div>
              {billStatus === "ready" ? (
                /* READY OUTCOME */
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Ready for Review
                    </span>
                    {selectedExpenseObj && (
                      <span className="text-xs font-semibold text-slate-600">
                        {selectedExpenseObj.title}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-brand-charcoal-dark tracking-tight mb-3">
                      You&apos;re ready for a quick review
                    </h3>
                    <p className="text-base text-slate-600 leading-relaxed font-normal">
                      With your official bill or quote ready, we can prepare your sample 3- or 6-month schedule and start review within 24 to 48 hours.
                    </p>
                  </div>

                  {/* Checklist */}
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-6">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-4">
                      Simple Requirements Checklist
                    </h4>
                    <ul
                      role="list"
                      className="space-y-3.5 text-sm sm:text-base text-slate-700"
                    >
                      <li className="flex items-start gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-bold text-brand-charcoal-dark">
                            1 Government Valid ID
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600">
                            Passport, UMID, Driver&apos;s License, PhilID, Postal
                            ID, or equivalent primary ID.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                          <FileCheck className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-bold text-brand-charcoal-dark">
                            Official Assessment, Invoice or Quotation
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600">
                            Clear photo or PDF copy of your tuition billing from
                            the registrar, store quotation/invoice, or travel
                            agency quote.
                          </p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 pt-2">
                    <Button
                      asChild
                      className="w-full sm:w-auto h-11 whitespace-normal bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-6 min-h-[44px] font-semibold shadow-sm transition-colors motion-reduce:transition-none"
                    >
                      <a
                        href={buildMessengerUrl(`elig_${selectedExpense ?? "general"}_ready`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center"
                      >
                        <span>Send Documents on Messenger</span>
                        <ExternalLink
                          className="ml-2 h-4 w-4"
                          aria-hidden="true"
                        />
                      </a>
                    </Button>
                    {sampleComputationButton}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      className="w-full sm:w-auto h-auto whitespace-normal rounded-full px-6 py-3 min-h-[48px] font-semibold text-slate-700 border-slate-300 hover:bg-white transition-colors motion-reduce:transition-none"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                      <span>Check Another Expense</span>
                    </Button>
                  </div>
                </div>
              ) : (
                /* WAITING OUTCOME */
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Document Needed
                    </span>
                    {selectedExpenseObj && (
                      <span className="text-xs font-semibold text-slate-600">
                        {selectedExpenseObj.title}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-brand-charcoal-dark tracking-tight mb-3">
                      No official bill yet? Message us anyway
                    </h3>
                    <p className="text-base text-slate-600 leading-relaxed font-normal">
                      We pay your school, store, or travel agency directly, so we need an official bill or quote before releasing payment. Send a portal screenshot or ask what to request, and we will guide you with zero pressure.
                    </p>
                  </div>

                  {/* Guidance Box */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-amber-900 mb-3">
                      What to do next:
                    </h4>
                    <ol className="space-y-3 text-sm sm:text-base text-slate-700 list-decimal list-inside">
                      <li className="font-medium">
                        <strong className="text-slate-900">
                          Request an Assessment Form:
                        </strong>{" "}
                        Visit your school registrar or student portal to download
                        your official semestral fee breakdown, or request a
                        written quotation from your travel agency or airline.
                      </li>
                      <li className="font-medium">
                        <strong className="text-slate-900">
                          Verify Payee Details:
                        </strong>{" "}
                        Ensure the statement shows the exact school/agency bank
                        account or merchant payment instructions.
                      </li>
                      <li className="font-medium">
                        <strong className="text-slate-900">
                          Message Us on Messenger:
                        </strong>{" "}
                        Send us the document once received, and we will review
                        your installment plan within 24 to 48 hours.
                      </li>
                    </ol>
                  </div>

                  {/* Consultation remains available before the official bill arrives. */}
                  <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 pt-2">
                    <Button
                      asChild
                      className="w-full sm:w-auto h-11 whitespace-normal bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-6 min-h-[44px] font-semibold shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
                    >
                      <a
                        href={buildMessengerUrl(`elig_${selectedExpense ?? "general"}_waiting`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center"
                      >
                        <span>Ask What to Request on Messenger</span>
                        <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                      </a>
                    </Button>
                    {sampleComputationButton}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      className="w-full sm:w-auto h-auto whitespace-normal rounded-full px-6 py-3 min-h-[48px] font-semibold text-slate-700 border-slate-300 hover:bg-white transition-colors motion-reduce:transition-none"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                      <span>Check Another Expense</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
