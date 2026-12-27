import React from "react";
import { ShieldCheck } from "lucide-react";

const CHANNELS = [
  { name: "GCash", dotClass: "bg-[#005CE6]" },
  { name: "Maya", dotClass: "bg-[#00A854]" },
  { name: "BDO", dotClass: "bg-[#002B7F]" },
  { name: "BPI", dotClass: "bg-[#B11116]" },
  { name: "UnionBank", dotClass: "bg-[#D95B16]" },
  { name: "7-Eleven / InstaPay", dotClass: "bg-[#007A5B]" },
];

export function PaymentChannelsRibbon() {
  return (
    <section
      aria-label="Accepted Repayment Channels"
      className="border-y border-surface-line bg-surface-well/65 py-5"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-charcoal shrink-0">
            <ShieldCheck className="w-4 h-4 text-brand-accent shrink-0" aria-hidden="true" />
            <span>Pay monthly via</span>
          </div>

          <ul
            role="list"
            aria-label="Payment channels list"
            className="flex flex-wrap items-center justify-center lg:justify-end gap-x-7 gap-y-2.5 text-sm font-semibold text-brand-charcoal-dark"
          >
            {CHANNELS.map((channel) => (
              <li key={channel.name} className="inline-flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${channel.dotClass} shrink-0`}
                  aria-hidden="true"
                />
                <span>{channel.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
