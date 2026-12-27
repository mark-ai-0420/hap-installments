# HAP Installments — Facebook Page & Messenger Integration Plan

**Status:** Phase 1 Implemented (`src/lib/messenger.ts`) | Phases 2–3 Specified  
**Last Updated:** 2026-12-27  
**Related ADR:** [`docs/adr/0002-messenger-deep-link-and-webhook-roadmap.md`](adr/0002-messenger-deep-link-and-webhook-roadmap.md)

---

## Architecture Overview

Meta **deprecated the embedded Facebook Messenger Customer Chat Plugin in May 2024**. Instead of a heavy third-party chat widget (which degrades mobile 4G performance and weakens CSP), HAP Installments uses a **3-phase native Messenger architecture**:

```
Phase 1 (LIVE IN REPO): Website CTAs -> m.me/hap.installments?ref=<source> + Clipboard Summary
Phase 2 (NEXT):         Next.js App Router Webhook (/api/webhooks/messenger) -> HMAC verify + Auto-Reply Breakdown
Phase 3 (FUTURE):       Vercel Schedules / Cron -> Automated T-3 / Due Date / Grace Period Reminders + Ledger Sync
```

---

## Phase 1: Attribution-Ready Deep Links + Meta Business Suite Setup *(Zero Backend)*

### 1.1 Implemented in Code (`src/lib/messenger.ts`)
Every conversion CTA on the site now routes through `buildMessengerUrl(ref)`, appending a sanitized `?ref=` parameter (alphanumeric, `_`, `-`, max 100 chars):

| Page / Component | CTA Label | `ref` Parameter |
| --- | --- | --- |
| `src/app/page.tsx` (Nav) | Inquire on Messenger | `nav_cta` |
| `src/app/page.tsx` (Hero) | Inquire via Messenger | `hero_cta` |
| `src/app/page.tsx` (Bottom CTA) | Inquire on Facebook Messenger | `bottom_cta` |
| `src/app/page.tsx` (Footer) | Contact | `footer_contact` |
| `src/components/MobileNav.tsx` | Inquire on Messenger | `mobile_nav_cta` |
| `src/components/FloatingMessengerButton.tsx` | Inquire on Messenger | `floating_cta` |
| `src/components/SampleInstallmentCalculator.tsx` | Open Facebook Messenger | `calc_HAP-<AMT>K-<TERM>M-<OPTA\|OPTB>` |
| `src/components/EligibilityChecker.tsx` (Ready) | Proceed to Messenger Assessment | `elig_<expense>_ready` |
| `src/components/EligibilityChecker.tsx` (Waiting) | Consult Us on Messenger | `elig_<expense>_waiting` |
| `src/components/CompatibleProviders.tsx` | Ask About Your Institution | `provider_<category_id>` |
| `src/components/FaqSection.tsx` | Ask on Messenger | `faq_cta` |
| `src/app/not-found.tsx` | Ask on Messenger | `404_cta` |
| `src/app/error.tsx` | Contact Support on Messenger | `error_cta` |
| `src/app/privacy-policy/page.tsx` (Nav) | Inquire on Messenger | `privacy_nav` |
| `src/app/terms-of-service/page.tsx` (Nav) | Inquire on Messenger | `terms_nav` |

> Prose links labeled **"official Facebook Page"** on `/privacy-policy` and `/terms-of-service` intentionally continue to use `FACEBOOK_PAGE_URL` (`https://www.facebook.com/hap.installments`).

### 1.2 Ready-to-Paste Meta Business Suite Configuration
Configure these in **Meta Business Suite → Inbox → Automations** on the HAP Installments Page (no code required):

1. **Instant Reply (First-Time Messages):**
   > Hi! Salamat sa pag-message sa HAP Installments 💙  
   > Para mabigyan ka namin ng exact monthly breakdown (walang pressure):  
   > 1. Kung galing ka sa aming calculator, i-paste lang ang copied summary mo dito.  
   > 2. Kung ready na ang iyong **School Assessment / Travel Quotation** + **1 Valid ID**, pwede mo na ring i-send para ma-review agad.  
   > *Note: Direct school/vendor remittance lang kami — hindi cash loan.*

2. **Icebreaker Questions (Frequently Asked Questions Menu):**
   - *"May calculator computation na ako"* → Prompts user to paste their `HAP-...` summary.
   - *"Check ko kung covered ang school/airline ko"* → Asks for school/provider name and official assessment/quotation.
   - *"Wala pa akong official assessment form"* → Reassures that portal screenshots are welcome for preliminary guidance.
   - *"Paano ang payment options (Option A vs B)?"* → Explains Option A (1st installment upfront) vs Option B (1-month 3% service fee upfront).

3. **Saved Reply Macros (for Operators):**
   - `/ready` — Request clear photo/PDF of official assessment/quotation + 1 valid government ID.
   - `/waiting` — Guide customer on requesting an official assessment form from their school registrar or written quote from their travel agency.
   - `/optionab` — Side-by-side Option A vs Option B explanation with zero hidden fee note.
   - `/directpay` — Reassurance that funds are remitted directly to accredited institutional accounts.

---

## Phase 2: Automated Messenger Webhook (Next.js App Router + Meta Graph API)

*Deploy only after owner creates a Meta App in Meta for Developers and provides server-only secrets.*

### 2.1 Environment Variables (Server-Only — Vercel Project Settings)
```bash
META_VERIFY_TOKEN=<random-32-byte-secret>      # Webhook GET verification token
META_APP_SECRET=<meta-app-secret>              # HMAC-SHA256 signature verification (X-Hub-Signature-256)
META_PAGE_ACCESS_TOKEN=<long-lived-page-token> # Graph API Send API token
META_GRAPH_API_VERSION=v21.0                   # Pin explicit Graph API version
```

### 2.2 Proposed Route: `src/app/api/webhooks/messenger/route.ts`
- **`GET` Handler (Verification Handshake):**
  - Read `hub.mode`, `hub.verify_token`, `hub.challenge`.
  - Compare `hub.verify_token` against `process.env.META_VERIFY_TOKEN` using `crypto.timingSafeEqual`.
  - Return `hub.challenge` (`200 text/plain`) on match, else `403`.
- **`POST` Handler (Event Receiver):**
  1. Read raw body text **before** JSON parsing.
  2. Verify `X-Hub-Signature-256` header (`sha256=<hmac>`) against `META_APP_SECRET` using `crypto.timingSafeEqual`. Reject invalid/missing signatures with `403`.
  3. Parse `entry[].messaging[]` events and extract `referral.ref` or `postback.referral.ref`.
  4. **Auto-parse `calc_HAP-<AMT>K-<TERM>M-<OPTA|OPTB>`:** Recompute authoritative estimate server-side using shared helper (`src/lib/calculator.ts`, to be extracted in Phase 2) and send a structured Messenger reply confirming the sample breakdown and asking for the assessment form + valid ID.
  5. **Idempotency & Rate Limiting:** Deduplicate by `message.mid` / `sender.id + ref + timestamp` window so retries never double-reply.
  6. Always return `200 OK` quickly (<5s) so Meta does not retry unnecessarily.

### 2.3 Security Guardrails for Phase 2
- **Never** log full message payloads containing IDs or PII.
- Store secrets exclusively in Vercel Environment Variables (never `.env` committed to git).
- Keep the existing `Content-Security-Policy` untouched (Messenger webhook is server-to-server, requiring zero client CSP relaxation).
- Optional lead ledger sync: write **only** anonymized lead metadata (`ref`, `timestamp`, `source`, `category`) to Google Sheets / Neon Postgres — never store ID images outside Meta.

---

## Phase 3: Servicing Automation & Attribution Analytics

- **Payment Reminders (Vercel Schedules / Cron):**
  - Evaluate using Meta's **24-hour standard messaging window** and approved message tags (e.g., utility/account update templates or SMS/email fallback for T-3 / due date / grace day 3 reminders — do **not** violate Meta Messaging Policy).
- **Optional Conversion Tracking (Owner Decision):**
  - If Meta Pixel or Conversions API (CAPI) is requested by the marketing team later, prefer **server-side CAPI** or update `next.config.ts` CSP explicitly (`connect-src`/`script-src`) after privacy-policy disclosure review.
- **Monthly Funnel Review:**
  - Track inquiry counts by `?ref=` prefix (`calc_*`, `elig_*`, `provider_*`, `hero_cta`, `floating_cta`) to optimize page layout and CTA copy.

---

## Canonical Production Domain (Confirmed)
- Authoritative production domain: **`https://hap-installments.vercel.app`** (synced across `src/app/layout.tsx`, `src/app/sitemap.ts`, and `src/app/robots.ts`) until a custom domain is connected.
