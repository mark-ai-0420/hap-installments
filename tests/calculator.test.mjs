import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./load-ts.mjs";
const {
  calculateInstallmentPlan,
  MONTHLY_ADD_ON_RATE,
  MIN_AMOUNT,
  MAX_AMOUNT,
  AMOUNT_STEP,
  AVAILABLE_TENURES,
} = loadTsModule("src/lib/calculator.ts");

test("preserves existing plan limits and rates", () => {
  assert.equal(MONTHLY_ADD_ON_RATE, 0.03);
  assert.equal(MIN_AMOUNT, 5000);
  assert.equal(MAX_AMOUNT, 100000);
  assert.equal(AMOUNT_STEP, 1000);
  assert.deepEqual(AVAILABLE_TENURES, [3, 6]);
});

// [amount, tenure, option, effective amount, total repayment, monthly, final month, upfront, cash out]
const samples = [
  [5000, 3, "A", 5000, 5450, 1817, 1816, 1817, 5450],
  [17000, 6, "A", 17000, 20060, 3344, 3340, 3344, 20060],
  [12345.67, 3, "B", 12346, 13457, 4486, 4485, 370, 13827],
  [55555, 6, "B", 55555, 65555, 10926, 10925, 1667, 67222],
  [100000, 6, "A", 100000, 118000, 19667, 19665, 19667, 118000],
];

for (const [amount, tenure, option, effective, total, monthly, final, upfront, cashOut] of samples) {
  test("calculates PHP " + amount + " over " + tenure + " months with option " + option, () => {
    const plan = calculateInstallmentPlan(amount, tenure, option);
    assert.deepEqual(
      [plan.effectiveAmount, plan.totalRepayment, plan.monthlyPayment, plan.finalMonthPayment, plan.upfrontDue, plan.totalCashOut],
      [effective, total, monthly, final, upfront, cashOut],
    );
  });
}

test("clamps out-of-range amounts and rounds to whole pesos", () => {
  const cases = [
    [-100, 5000], [0, 5000], [1, 5000], [4999, 5000], [5000, 5000],
    [10000.49, 10000], [10000.5, 10001], [100000, 100000], [100001, 100000],
    [Number.MAX_SAFE_INTEGER, 100000], [NaN, 5000], [Infinity, 100000], [-Infinity, 5000],
  ];
  for (const [input, expected] of cases) {
    assert.equal(calculateInstallmentPlan(input, 6, "A").effectiveAmount, expected, String(input));
  }
});

test("keeps equal payments when the total divides evenly", () => {
  const plan = calculateInstallmentPlan(30000, 3, "B");
  assert.equal(plan.totalRepayment, 32700);
  assert.deepEqual(plan.rows.map((row) => row.payment), [10900, 10900, 10900]);
  assert.equal(plan.hasFinalAdjustment, false);
});

test("marks only the first month as upfront under option A", () => {
  for (const tenure of [3, 6]) {
    const a = calculateInstallmentPlan(17000, tenure, "A");
    const b = calculateInstallmentPlan(17000, tenure, "B");
    assert.deepEqual(a.rows.map((row) => row.isUpfront), Array.from({ length: tenure }, (_, i) => i === 0));
    assert.ok(b.rows.every((row) => row.isUpfront === false));
    assert.equal(a.oneMonthInterest, 510);
    assert.equal(b.totalCashOut - a.totalCashOut, 510);
  }
});

test("schedule rows reconcile to exact totals across the supported range", () => {
  const amounts = new Set([5000, 5001, 9999, 10001, 12346, 99999, 100000]);
  for (let amount = 5000; amount <= 100000; amount += 257) amounts.add(amount);

  for (const amount of amounts) {
    for (const tenure of [3, 6]) {
      for (const option of ["A", "B"]) {
        const plan = calculateInstallmentPlan(amount, tenure, option);
        assert.equal(plan.rows.length, tenure);
        assert.equal(plan.addOnRate, 0.03 * tenure);
        assert.equal(plan.rows.reduce((sum, row) => sum + row.payment, 0), plan.totalRepayment);
        assert.equal(plan.rows.reduce((sum, row) => sum + row.principal, 0), amount);
        assert.ok(plan.rows.every((row) => Number.isInteger(row.payment) && Number.isInteger(row.principal)));
        assert.equal(plan.rows.at(-1).isFinalAdjusted, plan.hasFinalAdjustment);
        assert.ok(plan.rows.slice(0, -1).every((row) => !row.isFinalAdjusted));
      }
    }
  }
});
