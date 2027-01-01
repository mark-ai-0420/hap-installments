import type { ExpenseCategoryId, Tenure, UpfrontOption } from "@/lib/calculator";

export interface CalculatorPrefillDetail {
  category?: ExpenseCategoryId;
  amount?: number;
  tenure?: Tenure;
  upfrontOption?: UpfrontOption;
}

export const CALCULATOR_PREFILL = "hap:calculator-prefill";

export const heroCategories = {
  tuition: "tuition",
  appliance: "appliances",
  gadget: "gadgets",
  travel: "travel",
} satisfies Record<string, ExpenseCategoryId>;

export const eligibilityCategories = {
  tuition: "tuition",
  "board-review": "tuition",
  "appliances-furniture": "appliances",
  "gadgets-tech": "gadgets",
  flights: "travel",
  "hotel-tour": "travel",
} satisfies Record<string, ExpenseCategoryId>;

export function dispatchCalculatorPrefill(detail: CalculatorPrefillDetail) {
  window.dispatchEvent(new CustomEvent(CALCULATOR_PREFILL, { detail }));
}

export function scrollToAndFocusCalculator() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("sample-computation")?.scrollIntoView({
    behavior: reducedMotion ? "instant" : "smooth",
  });
  document.getElementById("calculator-heading")?.focus({ preventScroll: true });
}
