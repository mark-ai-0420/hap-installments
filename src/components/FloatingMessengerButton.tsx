"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { buildMessengerUrl } from "@/lib/messenger";

export function FloatingMessengerButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isDismissed) {
    return null;
  }

  return (
    <aside
      aria-label="Messenger floating inquiry shortcut"
      inert={!isVisible}
      aria-hidden={!isVisible}
      className={`fixed bottom-4 right-4 z-40 flex items-center bg-brand-charcoal-dark hover:bg-brand-charcoal text-white rounded-full shadow-[0_12px_32px_-8px_rgba(21,30,38,0.4)] border border-white/15 transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none ${
        isVisible
          ? "translate-y-0 opacity-100 pointer-events-auto visible"
          : "translate-y-4 opacity-0 pointer-events-none invisible"
      }`}
    >
      <a
        href={buildMessengerUrl("floating_cta")}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isVisible ? undefined : -1}
        aria-label="Message HAP Installments on Facebook Messenger (opens in a new tab)"
        className="flex items-center gap-2 pl-4 pr-2.5 py-2 text-sm font-semibold min-h-[44px] rounded-l-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-charcoal-dark transition-colors motion-reduce:transition-none"
      >
        {/* Official Messenger Icon */}
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current shrink-0"
          aria-hidden="true"
        >
          <path d="M12 2C6.477 2 2 6.145 2 11.26c0 2.913 1.45 5.518 3.727 7.152V22l3.411-1.874c.907.252 1.87.387 2.862.387 5.523 0 10-4.145 10-9.253C22 6.145 17.523 2 12 2zm1.066 12.443l-2.731-2.912-5.328 2.912 5.86-6.223 2.796 2.913 5.263-2.913-5.86 6.223z" />
        </svg>
        <div className="flex flex-col text-left">
          <span className="leading-tight">Message Us</span>
          <span className="hidden sm:flex text-xs font-normal text-slate-300 items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            Replies in 24 to 48 hrs
          </span>
        </div>
      </a>

      <div className="h-5 w-px bg-white/30" aria-hidden="true" />

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        tabIndex={isVisible ? undefined : -1}
        aria-label="Dismiss Messenger shortcut"
        className="pr-3.5 pl-2.5 py-2 rounded-r-full text-white/80 hover:text-white hover:bg-white/10 min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-charcoal-dark transition-colors motion-reduce:transition-none"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </aside>
  );
}
