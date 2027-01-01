"use client";

import { Copy, ExternalLink, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildMessengerUrl } from "@/lib/messenger";
import { formatPesos } from "./helpers";
import type { CalculatorState } from "./useInstallmentCalculator";

type Props = Pick<CalculatorState,
  "tenure"
  | "upfrontOption"
  | "schedule"
  | "effectiveAmount"
  | "selectedCategory"
  | "referenceCode"
  | "inquirySummaryMessage"
  | "messengerRef"
  | "modalCopyState"
  | "isInquiryModalOpen"
  | "setIsInquiryModalOpen"
  | "sendButtonRef"
  | "handleCopyQuote"
  | "handleInquiryOpenChange"
>;

export function InquiryDialog({
  tenure,
  upfrontOption,
  schedule,
  effectiveAmount,
  selectedCategory,
  referenceCode,
  inquirySummaryMessage,
  messengerRef,
  modalCopyState,
  isInquiryModalOpen,
  setIsInquiryModalOpen,
  sendButtonRef,
  handleCopyQuote,
  handleInquiryOpenChange,
}: Props) {
  return (
    <Dialog open={isInquiryModalOpen} onOpenChange={handleInquiryOpenChange}>
      <DialogContent
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          sendButtonRef.current?.focus({ preventScroll: true });
        }}
        className="max-w-lg grid-cols-1 bg-white border-surface-line p-4 sm:p-7"
      >
        <DialogHeader className="pr-12">
          <DialogTitle className="font-display text-2xl font-semibold text-brand-charcoal-dark">
            Review your plan summary
          </DialogTitle>
          <DialogDescription className="text-brand-charcoal-muted">
            Check these sample figures before pasting them into Facebook Messenger.
          </DialogDescription>
        </DialogHeader>

        <dl className="divide-y divide-surface-line border-y border-surface-line text-sm">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-xs font-bold uppercase tracking-wider text-brand-charcoal-muted">
              Reference Code
            </dt>
            <dd className="font-mono text-xs font-semibold text-brand-accent">
              {referenceCode}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-brand-charcoal-muted">Category</dt>
            <dd className="font-semibold text-brand-charcoal-dark">{selectedCategory.label}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-brand-charcoal-muted">Amount Financed</dt>
            <dd className="font-semibold tabular-nums text-brand-charcoal-dark">
              ₱{formatPesos(effectiveAmount)}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-brand-charcoal-muted">Plan term</dt>
            <dd className="font-semibold tabular-nums text-brand-charcoal-dark">
              {tenure} Months · Option {upfrontOption}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-brand-charcoal-muted">Monthly Payment</dt>
            <dd className="font-bold tabular-nums text-brand-accent">
              ₱{formatPesos(schedule.monthlyPayment)} / mo
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-brand-charcoal-muted">Upfront Due</dt>
            <dd className="font-bold tabular-nums text-brand-amber">
              ₱{formatPesos(schedule.upfrontDue)}
            </dd>
          </div>
          {upfrontOption === "B" && (
            <div className="flex items-center justify-between py-2.5">
              <dt className="font-semibold text-brand-amber">Total Cash Out (incl. Day 0 fee)</dt>
              <dd className="font-bold tabular-nums text-brand-amber">
                ₱{formatPesos(schedule.totalCashOut)}
              </dd>
            </div>
          )}
        </dl>

        <div>
          <p className="mb-1 text-xs font-bold text-brand-charcoal-muted">
            Summary to paste in Messenger:
          </p>
          <pre className="rounded-xl border border-surface-line bg-surface-bg p-3 text-xs font-mono text-brand-charcoal whitespace-pre-wrap wrap-anywhere leading-relaxed select-all">
            {inquirySummaryMessage}
          </pre>
        </div>

        <div>
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyQuote}
            className="w-full rounded-full border-brand-accent font-semibold text-brand-accent hover:bg-brand-accent-subtle hover:text-brand-accent-hover"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy quote summary
          </Button>
          <p role="status" aria-live="polite" className="mt-2 text-center text-sm font-medium text-brand-charcoal">
            {modalCopyState === "copied" && "Quote summary copied to clipboard."}
            {modalCopyState === "fallback" && "Couldn’t copy the quote summary. Select the text above and copy it manually."}
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsInquiryModalOpen(false)}
            className="min-h-[44px] h-11 rounded-full border-surface-line font-semibold text-brand-charcoal hover:bg-surface-well focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
          >
            Cancel
          </Button>
          <Button
            asChild
            className="min-h-[44px] h-auto rounded-full bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold whitespace-normal text-center px-2 sm:px-6 shadow-sm focus-visible:ring-2 focus-visible:ring-brand-accent motion-reduce:transition-none"
          >
            <a
              href={buildMessengerUrl(messengerRef)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsInquiryModalOpen(false)}
              className="inline-flex items-center justify-center gap-1 sm:gap-2"
            >
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Open Facebook Messenger</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80 shrink-0" aria-hidden="true" />
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
