# ADR-0002: Attribution-Ready Messenger Deep Links and Phased Webhook Architecture

- Status: Accepted
- Date: 2026-12-27
- Decision owners: Product Owner, Technical Lead (Antigravity)
- Supersedes / Extends: [ADR-0001](0001-template.md)

## Context

HAP Installments relies on Facebook Messenger as its sole customer intake and underwriting channel. Previously:
1. Several CTAs pointed to inconsistent URLs (`https://www.facebook.com/hap.installments` vs bare `https://m.me/hap.installments`).
2. There was no source attribution (`?ref=`) telling operators or future automations whether a lead came from the Calculator (`HAP-17K-6M-OPTA`), Eligibility Checker (`ready` vs `waiting`), Providers showcase, FAQ, or mobile navigation.
3. Meta deprecated the embedded Facebook Messenger Customer Chat Plugin in May 2024, removing it as a viable in-page widget.

## Decision

1. **Centralize Messenger and Facebook URLs in `src/lib/messenger.ts`:**
   - Export `MESSENGER_BASE_URL` (`https://m.me/hap.installments`) and `FACEBOOK_PAGE_URL` (`https://www.facebook.com/hap.installments`).
   - Route all inquiry/chat CTAs through `buildMessengerUrl(ref)` which appends a sanitized `?ref=<source>` parameter (keeping only `[A-Za-z0-9_-]`, max 100 chars).
   - Retain `FACEBOOK_PAGE_URL` only for informational links explicitly labeled "official Facebook Page" in legal documents.
2. **Adopt a 3-phase integration roadmap** documented in [`docs/FACEBOOK_MESSENGER_INTEGRATION_PLAN.md`](../FACEBOOK_MESSENGER_INTEGRATION_PLAN.md):
   - Phase 1 (Now): Zero-backend `?ref=` deep links + Meta Business Suite automations.
   - Phase 2 (Next): Next.js App Router webhook (`src/app/api/webhooks/messenger/route.ts`) with strict `X-Hub-Signature-256` HMAC-SHA256 verification and server-only secrets.
   - Phase 3 (Future): Policy-compliant reminder workflows and anonymized funnel reporting.

## Alternatives considered

| Alternative | Benefits | Costs or risks |
| --- | --- | --- |
| Embedded Facebook Chat Plugin | In-page chat window | **Deprecated by Meta (May 2024)**; heavy JS bundle; requires relaxing strict CSP |
| Third-Party Live Chat (Crisp/Intercom) | In-browser widget | Monthly SaaS cost; weakens CSP; fragments customer history away from Messenger |
| Bare `m.me/hap.installments` Links | Simple | Zero attribution; operators cannot distinguish calculator leads from generic hero clicks |
| Centralized `m.me?ref=` + Phased Webhook [Selected] | Native mobile UX, zero JS bloat, full CSP preservation, ready for Phase 2 automation | Phase 1 still relies on clipboard paste until Phase 2 Meta webhook is approved |

## Consequences

- **Positive**:
  - Every CTA produces consistent, sanitized, attributable Messenger deep links.
  - Zero runtime dependencies, zero bundle bloat, and zero CSP weakening.
  - Clean migration path to Phase 2 automated webhook replies without changing frontend URLs again.
- **Negative**:
  - Operators manually read reference codes from pasted summaries until Phase 2 webhook is deployed.
- **Follow-up**:
  - Confirm canonical production domain (`hap-installments.vercel.app` vs `hapinstallments.com`) before Meta App Review for Phase 2.
