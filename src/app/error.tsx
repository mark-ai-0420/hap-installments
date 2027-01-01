"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildMessengerUrl } from "@/lib/messenger";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception to local telemetry or monitoring sink
    console.error("Route exception captured by ErrorBoundary:", error);
  }, [error]);

  return (
    <div id="main" tabIndex={-1} className="min-h-screen bg-surface-bg flex flex-col justify-center items-center px-4 sm:px-6 py-16 text-center text-brand-charcoal">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl border border-surface-line">
        <div className="w-12 h-12 rounded-xl bg-brand-amber-subtle border border-brand-amber/20 text-brand-amber flex items-center justify-center mx-auto mb-5">
          <AlertCircle className="w-6 h-6" aria-hidden="true" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-brand-charcoal-dark tracking-[-0.015em] mb-3">
          Something went wrong
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal mb-8">
          We encountered an unexpected issue while rendering this section. Your inputs have not been lost.
        </p>

        <div className="flex flex-col gap-3">
          <Button
            onClick={() => reset()}
            className="w-full min-h-[48px] bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold rounded-full shadow-sm inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </Button>

          <Button
            asChild
            variant="outline"
            className="w-full min-h-[48px] border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-xl"
          >
            <Link href="/" className="inline-flex items-center justify-center gap-2">
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to Homepage</span>
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            className="w-full min-h-[44px] text-slate-500 hover:text-slate-800 text-xs font-semibold"
          >
            <a
              href={buildMessengerUrl("error_cta")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Contact Support on Messenger</span>
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
