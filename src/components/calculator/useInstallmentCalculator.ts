"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildQuoteSummary, buildReferenceCode } from "@/lib/quoteSummary";
import {
  EXPENSE_CATEGORIES,
  MAX_AMOUNT,
  MIN_AMOUNT,
  calculateInstallmentPlan,
  type ExpenseCategoryId,
  type Tenure,
  type UpfrontOption,
} from "@/lib/calculator";
import { addMonths, copyToClipboard, dueDateFormatter, useIsClient, type Schedule } from "./helpers";
import { CALCULATOR_PREFILL, type CalculatorPrefillDetail } from "./prefill";

export function useInstallmentCalculator() {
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

  useEffect(() => {
    function handlePrefill(event: Event) {
      const { category, amount, tenure, upfrontOption } =
        (event as CustomEvent<CalculatorPrefillDetail>).detail ?? {};
      if (category !== undefined) setCategory(category);
      if (amount !== undefined) setAmount(amount);
      if (tenure !== undefined) setTenure(tenure);
      if (upfrontOption !== undefined) setUpfrontOption(upfrontOption);
    }

    window.addEventListener(CALCULATOR_PREFILL, handlePrefill);
    return () => window.removeEventListener(CALCULATOR_PREFILL, handlePrefill);
  }, []);

  const isBelowMin = amount < MIN_AMOUNT;
  const isAboveMax = amount > MAX_AMOUNT;
  const selectedCategory =
    EXPENSE_CATEGORIES.find((item) => item.id === category) ?? EXPENSE_CATEGORIES[0];

  const schedule = useMemo<Schedule>(() => {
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

  return {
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
    selectedCategory,
    referenceCode,
    inquirySummaryMessage,
    messengerRef,
    copiedSummary,
    modalCopyState,
    isInquiryModalOpen,
    setIsInquiryModalOpen,
    toastMessage,
    sendButtonRef,
    handleCopySummary,
    handleCopyQuote,
    handleInquiryOpenChange,
    handleResetDefaults,
  };
}

export type CalculatorState = ReturnType<typeof useInstallmentCalculator>;
