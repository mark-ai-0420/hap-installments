import type { InstallmentPlanResult } from "./calculator";

export function buildReferenceCode({ effectiveAmount, tenure, upfrontOption }: InstallmentPlanResult) {
  return `HAP-${Math.round(effectiveAmount / 1000)}K-${tenure}M-OPT${upfrontOption}`;
}

export function buildQuoteSummary(categoryLabel: string, plan: InstallmentPlanResult) {
  const { effectiveAmount, tenure, upfrontOption } = plan;
  const formatPesos = (value: number) => value.toLocaleString("en-PH");
  const lines = [
    "HAP INSTALLMENTS INQUIRY SUMMARY",
    `Reference Code: ${buildReferenceCode(plan)}`,
    `Category: ${categoryLabel}`,
    `Amount Financed: ₱${formatPesos(effectiveAmount)}`,
    `Tenure: ${tenure} Months`,
    `Plan: Option ${upfrontOption} (${upfrontOption === "A" ? "1st Month Upfront" : "1-Month Service Fee Upfront"})`,
    `Monthly Payment: ₱${formatPesos(plan.monthlyPayment)}/mo`,
  ];
  if (plan.hasFinalAdjustment) {
    lines.push(`Final Month (Month ${tenure}): ₱${formatPesos(plan.finalMonthPayment)} (rounded adjustment)`);
  }
  lines.push(
    `Upfront Due: ₱${formatPesos(plan.upfrontDue)}`,
    `Total Installments: ₱${formatPesos(plan.totalRepayment)}`,
  );
  if (upfrontOption === "B") {
    lines.push(`Total Cash Out (incl. Day 0 fee): ₱${formatPesos(plan.totalCashOut)}`);
  }
  return lines.join("\n");
}

/**
 * Existing site wording (calculator "Plan terms"), appended only to the automated
 * Messenger reply so a business-issued breakdown keeps its sample-estimate label.
 * The clipboard summary itself is unchanged.
 */
export const SAMPLE_ESTIMATE_NOTICE =
  "All figures are sample estimates subject to document review and approval.";

export function buildMessengerQuoteReply(categoryLabel: string, plan: InstallmentPlanResult) {
  return `${buildQuoteSummary(categoryLabel, plan)}

${SAMPLE_ESTIMATE_NOTICE}`;
}
