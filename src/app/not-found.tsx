import Link from "next/link";
import { ArrowLeft, Home, Calculator, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoLink } from "@/components/LogoLink";
import { buildMessengerUrl } from "@/lib/messenger";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-bg flex flex-col justify-between text-brand-charcoal">
      {/* Header */}
      <header className="border-b border-surface-line bg-surface-bg/92 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <LogoLink className="transition-opacity hover:opacity-85 motion-reduce:transition-none" />
          <Link
            href="/"
            className="min-h-[44px] min-w-[44px] inline-flex items-center gap-2 text-sm font-semibold text-brand-charcoal-muted hover:text-brand-accent transition-colors motion-reduce:transition-none"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main id="main" tabIndex={-1} className="container mx-auto px-4 sm:px-6 py-20 my-auto text-center max-w-2xl scroll-mt-20">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-brand-accent mb-4">
          Error 404
        </p>

        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-brand-charcoal-dark tracking-[-0.02em] mb-4">
          Looking for an installment calculation?
        </h1>
        
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal mb-8 text-balance">
          The link you followed may be broken or the page may have moved. You can return to our homepage, calculate your monthly plans, or talk directly with our team on Messenger.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button asChild className="w-full sm:w-auto min-h-[44px] h-11 px-6 bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold rounded-full shadow-sm transition-colors">
            <Link href="/" className="inline-flex items-center justify-center gap-2">
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Return to Home</span>
            </Link>
          </Button>

          <Button asChild variant="outline" className="w-full sm:w-auto min-h-[44px] h-11 px-6 border-surface-line bg-white text-brand-charcoal-dark hover:bg-surface-well font-semibold rounded-full transition-colors">
            <Link href="/#sample-computation" className="inline-flex items-center justify-center gap-2">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>Try Calculator</span>
            </Link>
          </Button>

          <Button asChild variant="outline" className="w-full sm:w-auto min-h-[44px] h-11 px-6 border-brand-accent/30 text-brand-accent bg-brand-accent-subtle hover:bg-white font-semibold rounded-full transition-colors">
            <a
              href={buildMessengerUrl("404_cta")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Ask on Messenger</span>
            </a>
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} HAP Installments. Simple, transparent installments for tuition, travel, and essentials.</p>
      </footer>
    </div>
  );
}
