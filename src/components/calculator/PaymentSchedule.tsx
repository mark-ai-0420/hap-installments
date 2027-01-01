import { currency, type Schedule } from "./helpers";

export function PaymentSchedule({ schedule }: { schedule: Schedule }) {
  const { effectiveAmount, upfrontOption, tenure } = schedule;
  return (
    <>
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
    </>
  );
}
