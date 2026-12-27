"use client";

import { useState } from "react";
import { ChevronDown, MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildMessengerUrl } from "@/lib/messenger";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do you release cash directly to clients?",
    answer:
      "No. We never release cash loans. We pay your accredited school registrar, retail store, or travel agency directly.",
  },
  {
    question: "What are the requirements to apply?",
    answer:
      "Just two items: one valid government ID and an official school assessment, store quote/invoice, or travel quotation. No credit card needed.",
  },
  {
    question: "Are there hidden charges or late fees?",
    answer:
      "No hidden charges. The fixed rate is 3% per month on the original amount financed. Under Option B, the Day 0 one-time 3% service fee is included in Total Cash Out. A 3-day grace period applies before a flat ₱300 late fee, with no compounding daily interest.",
  },
  {
    question: "How fast is the verification and approval process?",
    answer:
      "Evaluation typically takes 24 to 48 hours once complete and clear documents are submitted via Facebook Messenger.",
  },
  {
    question: "What repayment methods do you accept?",
    answer:
      "We accept payments through GCash, Maya, online bank transfers (BDO, BPI, UnionBank, and any InstaPay-enabled bank), and over-the-counter channels.",
  },
  {
    question: "Can I pay off my balance early?",
    answer:
      "Yes. You can settle your remaining balance early at any time with zero pre-termination penalties.",
  },
  {
    question: "Can I finance tuition, appliances, gadgets, or travel from any school or store?",
    answer:
      "Yes, provided the university, college, review center, retail store, airline, or travel agency can issue an official assessment, invoice, or quotation and accept direct bank or merchant payment.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 md:py-28 bg-surface-bg border-b border-surface-line"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="grid lg:grid-cols-[0.82fr_1.18fr] gap-12 lg:gap-16 items-start">
          {/* Sticky Editorial Left Column */}
          <div className="lg:sticky lg:top-28">
            <h2
              id="faq-heading"
              className="font-display text-3xl sm:text-4xl md:text-[2.6rem] font-semibold text-brand-charcoal-dark tracking-[-0.02em] leading-[1.12]"
            >
              Common questions, answered plainly
            </h2>
            <p className="mt-4 text-base text-brand-charcoal-muted leading-relaxed max-w-md">
              Straight answers about direct payments, documents, fees, and repayment schedules.
            </p>

            <div className="mt-8 pt-6 border-t border-surface-line">
              <p className="text-sm font-semibold text-brand-charcoal-dark">
                Have a specific assessment or quote?
              </p>
              <p className="mt-1 text-sm text-brand-charcoal-muted leading-relaxed">
                Send it on Messenger and we will reply with a clear sample schedule.
              </p>
              <Button
                asChild
                className="mt-5 bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-5 h-11 min-h-[44px] text-sm font-semibold shadow-sm transition-colors motion-reduce:transition-none"
              >
                <a
                  href={buildMessengerUrl("faq_cta")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Ask About My Bill</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>

          {/* Right Column — Clean Hairline Accordion Ledger */}
          <div className="border-t border-brand-charcoal-dark/25 divide-y divide-surface-line">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index;
              const triggerId = `faq-trigger-${index}`;
              const panelId = `faq-panel-${index}`;

              return (
                <div key={item.question}>
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(index)}
                      className="w-full text-left py-5 sm:py-6 flex items-center justify-between gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-bg rounded-md min-h-[52px]"
                    >
                      <span className="font-display text-xl sm:text-[1.35rem] font-medium text-brand-charcoal-dark group-hover:text-brand-accent transition-colors leading-snug motion-reduce:transition-none">
                        {item.question}
                      </span>
                      <span
                        className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 motion-reduce:transition-none ${
                          isOpen
                            ? "bg-brand-accent text-white rotate-180"
                            : "bg-surface-well text-brand-charcoal group-hover:bg-surface-line"
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-6 text-base text-brand-charcoal-muted leading-relaxed max-w-[62ch]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
