import type { Metadata } from "next";
import Link from "next/link";
import { LogoLink } from "@/components/LogoLink";
import { MobileNav } from "@/components/MobileNav";
import { HeroQuickPreview } from "@/components/HeroQuickPreview";
import { SampleInstallmentCalculator } from "@/components/SampleInstallmentCalculator";
import { PaymentChannelsRibbon } from "@/components/PaymentChannelsRibbon";
import { CompatibleProviders } from "@/components/CompatibleProviders";
import { ScenarioCards } from "@/components/ScenarioCards";
import { EligibilityChecker } from "@/components/EligibilityChecker";
import { FaqSection } from "@/components/FaqSection";
import { FloatingMessengerButton } from "@/components/FloatingMessengerButton";
import { Button } from "@/components/ui/button";
import { buildMessengerUrl } from "@/lib/messenger";
import { CheckCircle2, MessageSquare, ArrowRight, Calculator } from "lucide-react";

const COVERAGE_ITEMS = [
  {
    tag: "Academic",
    title: "Tuition & School Fees",
    description:
      "We pay universities, colleges, and board review centers directly so students stay enrolled on time.",
    specs: [
      { label: "Disbursement", value: "Directly to school registrar" },
      { label: "Requirement", value: "Assessment form + 1 Valid ID" },
      { label: "Plan term", value: "Fixed 3 or 6 months" },
    ],
  },
  {
    tag: "Home & Tech",
    title: "Appliances, Furniture & Gadgets",
    description:
      "Buy brand-new air conditioners, cabinets, phones, or study laptops on a fixed monthly schedule.",
    specs: [
      { label: "Disbursement", value: "Directly to accredited retailer" },
      { label: "Requirement", value: "Store quote / invoice + 1 Valid ID" },
      { label: "Plan term", value: "Fixed 3 or 6 months" },
    ],
  },
  {
    tag: "Travel & Flights",
    title: "Travel & Flight Bookings",
    description:
      "Reserve flights, hotels, and tour packages before promo fares expire, paid monthly.",
    specs: [
      { label: "Disbursement", value: "Directly to airline or agency" },
      { label: "Requirement", value: "Booking quote + 1 Valid ID" },
      { label: "Plan term", value: "Fixed 3 or 6 months" },
    ],
  },
];

const STEPS = [
  {
    step: "01",
    title: "Send your bill or quote",
    desc: "Share your tuition assessment, store invoice, or travel quote on Messenger so we can verify the total.",
  },
  {
    step: "02",
    title: "Pick 3 or 6 months",
    desc: "Choose Option A or Option B. Review every due date and peso amount before you confirm.",
  },
  {
    step: "03",
    title: "We pay the provider",
    desc: "Once approved, we remit directly to your school, store, or agency. You pay fixed monthly installments.",
  },
];

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen font-sans text-brand-charcoal bg-surface-bg overflow-x-clip">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-surface-line bg-surface-bg/92 backdrop-blur-md transition-colors motion-reduce:transition-none">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl h-20 flex items-center justify-between gap-4">
          <LogoLink className="transition-opacity hover:opacity-85 motion-reduce:transition-none shrink-0" />
          <div className="hidden xl:flex items-center gap-1 lg:gap-2">
            <Button asChild variant="ghost" className="min-h-[44px] text-sm font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
              <Link href="#about-us">Coverage</Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-[44px] text-sm font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
              <Link href="#providers">Providers</Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-[44px] text-sm font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
              <Link href="#how-it-works">How It Works</Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-[44px] text-sm font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
              <Link href="#sample-computation">Calculator</Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-[44px] text-sm font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
              <Link href="#eligibility">Eligibility</Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-[44px] text-sm font-semibold text-brand-charcoal-muted hover:text-brand-charcoal-dark hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
              <Link href="#faq">FAQ</Link>
            </Button>
            <Button asChild className="ml-2 bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-5 h-11 min-h-[44px] text-sm font-semibold shadow-sm transition-colors motion-reduce:transition-none">
              <a href={buildMessengerUrl("nav_cta")} target="_blank" rel="noopener noreferrer">
                Message Us on Messenger
              </a>
            </Button>
          </div>
          <MobileNav />
        </div>
      </nav>

      <main id="main" tabIndex={-1} className="flex-1 scroll-mt-20">
        {/* Hero Section — Asymmetric Editorial Split */}
        <section className="relative bg-surface-bg pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-14 items-center">
              {/* Left Column — Authoritative Editorial Message */}
              <div className="text-center lg:text-left">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] leading-[1.06] text-brand-charcoal-dark max-w-[17ch] sm:max-w-[10.3785em] mx-auto lg:mx-0">
                  Tuition, travel &amp; home essentials,{" "}
                  <span className="text-brand-accent font-semibold">
                    paid monthly.
                  </span>
                </h1>

                <p className="mt-5 text-base sm:text-lg text-brand-charcoal-muted leading-relaxed max-w-[54ch] mx-auto lg:mx-0">
                  Split school fees, appliances, gadgets, and travel into fixed 3- or 6-month payments. We pay your school, accredited store, or travel agency directly.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <Button asChild className="w-full sm:w-auto min-h-[44px] h-11 text-sm sm:text-[15px] bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-6 font-semibold shadow-sm transition-colors motion-reduce:transition-none">
                    <a href={buildMessengerUrl("hero_cta")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2">
                      <span>Send My Quote on Messenger</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="w-full sm:w-auto min-h-[44px] h-11 text-sm sm:text-[15px] rounded-full px-6 font-semibold text-brand-charcoal-dark border-surface-line bg-white hover:bg-surface-well/70 transition-colors motion-reduce:transition-none">
                    <Link href="#sample-computation" className="inline-flex items-center justify-center gap-2">
                      <Calculator className="w-4 h-4 text-brand-accent" aria-hidden="true" />
                      <span>Preview Monthly Plan</span>
                    </Link>
                  </Button>
                </div>

                {/* Hairline Trust Ledger Strip */}
                <ul
                  role="list"
                  className="mt-9 pt-5 border-t border-surface-line flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-sm font-semibold text-brand-charcoal"
                >
                  <li className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">3% fixed monthly add-on</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" aria-hidden="true" />
                    <span>Direct school or store payment</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" aria-hidden="true" />
                    <span>Zero pressure before confirming</span>
                  </li>
                </ul>
              </div>

              {/* Right Column — Interactive Sample Remittance Slip */}
              <div>
                <HeroQuickPreview />
              </div>
            </div>
          </div>
        </section>

        {/* Payment Channels Ledger Strip */}
        <PaymentChannelsRibbon />

        {/* Coverage Section — Architectural 3-Column Editorial Index */}
        <section id="about-us" className="py-20 md:py-28 bg-white border-b border-surface-line">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
            <div className="max-w-2xl mb-14 md:mb-16">
              <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold text-brand-charcoal-dark tracking-[-0.02em] leading-[1.12]">
                What you can finance
              </h2>
              <p className="mt-4 text-base sm:text-lg text-brand-charcoal-muted leading-relaxed">
                We pay accredited schools, stores, and travel agencies directly so you can budget in fixed monthly amounts.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-10 lg:gap-12">
              {COVERAGE_ITEMS.map((item) => (
                <article
                  key={item.title}
                  className="pt-6 border-t-2 border-brand-charcoal-dark flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-accent">
                      {item.tag}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-brand-charcoal-dark tracking-[-0.015em] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-base text-brand-charcoal-muted leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <dl className="mt-6 pt-4 border-t border-surface-line space-y-2.5 text-sm">
                    {item.specs.map((spec) => (
                      <div key={spec.label} className="flex items-baseline justify-between gap-4">
                        <dt className="text-brand-charcoal-muted shrink-0">{spec.label}</dt>
                        <dd className="font-semibold text-brand-charcoal-dark text-right tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Institutions, Stores & Travel Providers */}
        <CompatibleProviders />

        {/* How It Works — High-Contrast Deep Ink Band */}
        <section id="how-it-works" className="py-20 md:py-28 bg-brand-charcoal-dark text-white">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
                  How your payment gets settled in 3 steps
                </h2>
              </div>
              <p className="text-base text-slate-300 leading-relaxed max-w-sm">
                We pay the school or store directly. Review your full schedule before you confirm anything.
              </p>
            </div>

            <ol className="grid md:grid-cols-3 gap-10 lg:gap-12">
              {STEPS.map((feature) => (
                <li
                  key={feature.step}
                  className="pt-6 border-t border-white/20 flex flex-col"
                >
                  <span className="font-display text-5xl font-medium text-brand-accent-light tracking-tight leading-none tabular-nums">
                    {feature.step}
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-white tracking-[-0.01em]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-base text-slate-300 leading-relaxed">
                    {feature.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Sample Payment Scenarios */}
        <ScenarioCards />

        {/* Interactive Calculator Workbench */}
        <SampleInstallmentCalculator />

        {/* Interactive Eligibility Checker */}
        <EligibilityChecker />

        {/* Editorial 2-Column FAQ */}
        <FaqSection />

        {/* Closing Call to Action */}
        <section className="py-20 md:py-28 bg-brand-charcoal text-white border-t border-white/10">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl text-center">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.02em] leading-[1.1] text-white">
              Have a bill or quote ready to check?
            </h2>
            <p className="mt-5 text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
              Send your tuition assessment, store quote, or travel quote on Messenger. We walk you through the numbers with zero pressure.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild className="w-full sm:w-auto h-12 min-h-[48px] text-[15px] sm:text-base bg-brand-accent hover:bg-brand-accent-hover text-white border border-white/15 rounded-full px-7 font-semibold shadow-md transition-colors motion-reduce:transition-none">
                <a href={buildMessengerUrl("bottom_cta")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2">
                  <MessageSquare className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  <span>Send My Quote on Messenger</span>
                </a>
              </Button>
            </div>
            <p className="mt-5 text-sm text-slate-300">
              Review in 24 to 48 hours · Direct payment to schools, stores &amp; travel agencies
            </p>
          </div>
        </section>
      </main>

      {/* Structured Editorial Footer */}
      <footer className="bg-brand-charcoal-dark text-slate-300 py-16">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr] gap-10 pb-12 border-b border-white/15">
            <div className="space-y-4 max-w-sm">
              <LogoLink
                variant="inverted"
                className="opacity-95 hover:opacity-100 transition-opacity inline-block motion-reduce:transition-none"
              />
              <p className="text-sm text-slate-300 leading-relaxed">
                Fixed 3- and 6-month installment plans in the Philippines with direct remittance to schools, stores, and travel agencies.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-200 mb-3">
                Explore
              </h3>
              <nav aria-label="Footer Navigation" className="flex flex-col items-start">
                <Link href="#about-us" className="min-h-[44px] inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">Coverage</Link>
                <Link href="#providers" className="min-h-[44px] inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">Providers</Link>
                <Link href="#how-it-works" className="min-h-[44px] inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">How it works</Link>
                <Link href="#sample-computation" className="min-h-[44px] inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">Calculator</Link>
              </nav>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-200 mb-3">
                Support &amp; Legal
              </h3>
              <div className="flex flex-col items-start">
                <Link href="#eligibility" className="min-h-[44px] inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">Eligibility check</Link>
                <Link href="#faq" className="min-h-[44px] inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">FAQ</Link>
                <a href={buildMessengerUrl("footer_contact")} target="_blank" rel="noopener noreferrer" className="min-h-[44px] inline-flex items-center text-sm text-brand-accent-light hover:text-white font-semibold transition-colors motion-reduce:transition-none">Message Us on Messenger</a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-300">
            <p className="tabular-nums">© {new Date().getFullYear()} HAP Installments. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/privacy-policy" className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">Privacy Policy</Link>
              <Link href="/terms-of-service" className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-white transition-colors motion-reduce:transition-none">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Persistent Floating Messenger Action Pill */}
      <FloatingMessengerButton />
    </div>
  );
}
