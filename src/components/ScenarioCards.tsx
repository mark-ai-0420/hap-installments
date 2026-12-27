import { CheckCircle2 } from "lucide-react";

interface Scenario {
  id: string;
  tag: string;
  title: string;
  billAmount: string;
  term: string;
  monthlyPayment: string;
  scheduleNote: string;
  highlight: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "university-tuition",
    tag: "Academic · Sample Tuition",
    title: "University Midterm Down-Payment",
    billAmount: "₱32,000",
    term: "6 Months · Option A",
    monthlyPayment: "₱6,294",
    scheduleNote: "Final month ₱6,290 · Total ₱37,760",
    highlight: "Direct university registrar payment helps prevent enrollment holds.",
  },
  {
    id: "inverter-ac",
    tag: "Home · Sample Appliance",
    title: "Inverter Air Conditioner Upgrade",
    billAmount: "₱28,000",
    term: "6 Months · Option B",
    monthlyPayment: "₱5,507",
    scheduleNote: "Day 0 fee ₱840 · Final month ₱5,505 · Cash out ₱33,880",
    highlight: "We pay the store directly for a brand-new unit, spread over 6 fixed months.",
  },
  {
    id: "student-tech",
    tag: "Tech · Sample Gadget",
    title: "Student Phone & Laptop Upgrade",
    billAmount: "₱20,000",
    term: "3 Months · Option A",
    monthlyPayment: "₱7,267",
    scheduleNote: "Final month ₱7,266 · Total ₱21,800",
    highlight: "Fixed 3-month split settled directly with an accredited tech retailer.",
  },
  {
    id: "family-flights",
    tag: "Travel · Sample Booking",
    title: "Family Holiday Flights",
    billAmount: "₱24,000",
    term: "6 Months · Option A",
    monthlyPayment: "₱4,720",
    scheduleNote: "Exact 6 equal payments · Total ₱28,320",
    highlight: "Book promo fares early and spread the cost across 6 fixed monthly payments.",
  },
];

export function ScenarioCards() {
  return (
    <section
      id="real-world-scenarios"
      aria-labelledby="scenarios-heading"
      className="py-20 md:py-28 bg-surface-bg border-b border-surface-line"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div className="max-w-2xl">
            <h2
              id="scenarios-heading"
              className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold text-brand-charcoal-dark tracking-[-0.02em] leading-[1.12]"
            >
              Sample payment scenarios
            </h2>
          </div>
          <p className="text-base text-brand-charcoal-muted leading-relaxed max-w-md">
            See how the fixed 3% monthly add-on splits across real sample bills for tuition, appliances, gadgets, and flights.
          </p>
        </div>

        {/* Flat Editorial Payment Slips — Zero Nested Card Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {SCENARIOS.map((scenario) => (
            <article
              key={scenario.id}
              className="bg-white rounded-2xl p-6 sm:p-8 border border-surface-line flex flex-col justify-between transition-shadow duration-200 hover:shadow-[0_12px_32px_-12px_rgba(21,30,38,0.12)] motion-reduce:transition-none"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-surface-line">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-accent">
                      {scenario.tag}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold text-brand-charcoal-dark tracking-[-0.015em]">
                      {scenario.title}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-brand-charcoal-muted">
                      Monthly
                    </p>
                    <p className="font-display text-3xl font-semibold text-brand-charcoal-dark tabular-nums leading-none mt-1">
                      {scenario.monthlyPayment}
                    </p>
                  </div>
                </div>

                <dl className="py-4 border-b border-dashed border-surface-line space-y-2 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-brand-charcoal-muted">Sample amount</dt>
                    <dd className="font-semibold text-brand-charcoal-dark tabular-nums">
                      {scenario.billAmount}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-brand-charcoal-muted">Plan term</dt>
                    <dd className="font-semibold text-brand-charcoal-dark tabular-nums">
                      {scenario.term}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-brand-charcoal-muted">Breakdown</dt>
                    <dd className="font-semibold text-brand-amber tabular-nums text-right">
                      {scenario.scheduleNote}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 flex items-start gap-2.5 text-sm text-brand-charcoal-muted">
                <CheckCircle2
                  className="w-4 h-4 text-brand-accent shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{scenario.highlight}</span>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 text-sm text-brand-charcoal-muted text-center max-w-[62ch] mx-auto leading-relaxed">
          Sample estimates at a fixed 3% monthly add-on rate. Final schedules are confirmed after document review and remitted directly to the provider.
        </p>
      </div>
    </section>
  );
}
