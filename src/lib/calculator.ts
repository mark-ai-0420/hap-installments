export const MONTHLY_ADD_ON_RATE = 0.03;
export const MIN_AMOUNT = 5000;
export const MAX_AMOUNT = 100000;
export const AMOUNT_STEP = 1000;
export const AVAILABLE_TENURES = [3, 6] as const;

export type Tenure = (typeof AVAILABLE_TENURES)[number];
export type UpfrontOption = "A" | "B";

export const EXPENSE_CATEGORIES = [
  { id: "tuition", label: "Tuition & Review" },
  { id: "appliances", label: "Appliances & Furniture" },
  { id: "gadgets", label: "Gadgets & Tech" },
  { id: "travel", label: "Travel & Flights" },
] as const;

export type ExpenseCategoryId = (typeof EXPENSE_CATEGORIES)[number]["id"];

export interface InstallmentRow {
  month: number;
  principal: number;
  payment: number;
  isUpfront: boolean;
  isFinalAdjusted: boolean;
}

export interface InstallmentPlanResult {
  effectiveAmount: number;
  tenure: Tenure;
  upfrontOption: UpfrontOption;
  addOnRate: number;
  totalRepayment: number;
  monthlyPayment: number;
  finalMonthPayment: number;
  monthlyPrincipal: number;
  finalMonthPrincipal: number;
  oneMonthInterest: number;
  upfrontDue: number;
  totalCashOut: number;
  hasFinalAdjustment: boolean;
  rows: InstallmentRow[];
}

/**
 * Computes a sample fixed add-on installment plan where:
 * - Monthly rows sum exactly to `totalRepayment` (final month absorbs any peso rounding delta)
 * - Principal rows sum exactly to `effectiveAmount`
 * - `totalCashOut` includes the Option B Day 0 one-time 3% service fee
 */
export function calculateInstallmentPlan(
  amount: number,
  tenure: Tenure,
  upfrontOption: UpfrontOption,
): InstallmentPlanResult {
  const effectiveAmount = Math.max(
    MIN_AMOUNT,
    Math.min(MAX_AMOUNT, Math.round(amount) || MIN_AMOUNT),
  );

  const addOnRate = MONTHLY_ADD_ON_RATE * tenure;
  const totalRepayment = Math.round(effectiveAmount * (1 + addOnRate));
  const monthlyPayment = Math.ceil(totalRepayment / tenure);
  const finalMonthPayment = totalRepayment - monthlyPayment * (tenure - 1);

  const monthlyPrincipal = Math.ceil(effectiveAmount / tenure);
  const finalMonthPrincipal = effectiveAmount - monthlyPrincipal * (tenure - 1);

  const oneMonthInterest = Math.round(effectiveAmount * MONTHLY_ADD_ON_RATE);
  const upfrontDue = upfrontOption === "A" ? monthlyPayment : oneMonthInterest;
  const totalCashOut =
    upfrontOption === "A" ? totalRepayment : totalRepayment + oneMonthInterest;

  const hasFinalAdjustment = finalMonthPayment !== monthlyPayment;

  const rows: InstallmentRow[] = Array.from({ length: tenure }, (_, index) => {
    const isFinal = index === tenure - 1;
    return {
      month: index + 1,
      principal: isFinal ? finalMonthPrincipal : monthlyPrincipal,
      payment: isFinal ? finalMonthPayment : monthlyPayment,
      isUpfront: upfrontOption === "A" && index === 0,
      isFinalAdjusted: isFinal && hasFinalAdjustment,
    };
  });

  return {
    effectiveAmount,
    tenure,
    upfrontOption,
    addOnRate,
    totalRepayment,
    monthlyPayment,
    finalMonthPayment,
    monthlyPrincipal,
    finalMonthPrincipal,
    oneMonthInterest,
    upfrontDue,
    totalCashOut,
    hasFinalAdjustment,
    rows,
  };
}
