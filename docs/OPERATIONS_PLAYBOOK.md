# HAP Installments — Lending Hub Operations Playbook

**Owner:** HAP Installments Operations / Technical Lead  
**Last Updated:** 2026-12-27  
**Scope:** End-to-end operational lifecycle for HAP Installments from website inquiry through direct institutional remittance, repayment servicing, and anonymized social-media handoff.

> [!NOTE]
> Numeric parameters marked **[Owner-Confirmed]** reflect currently published site text (`SampleInstallmentCalculator.tsx`, `terms-of-service/page.tsx`). Operational thresholds marked **[Owner-Configurable]** are recommended defaults awaiting owner sign-off.

---

## 1. Separation of Duties: Technical/Ops Hub vs. Marketing Bots

| Function | Owner / System | Responsibility |
| --- | --- | --- |
| **Website, Calculator & Lead Routing** | Technical Hub (this repo + Vercel) | Static web app, client-side sample calculator, eligibility pre-check, `m.me/hap.installments?ref=...` deep links, security headers, SEO, and future Messenger webhook automation. |
| **Underwriting & Remittance Ops** | HAP Operators (Meta Business Suite) | Document verification in Messenger, payee validation, agreement issuance, direct remittance to schools/vendors, repayment reconciliation, early settlements. |
| **Social Media & Content Marketing** | Owner's ChatGPT & Grok Bots | Drafting and publishing Taglish purchase updates, unboxing stories, and awareness posts using [`.agents/skills/hap-facebook-posts/SKILL.md`](../.agents/skills/hap-facebook-posts/SKILL.md) and [`docs/FACEBOOK_POST_STYLE_GUIDE.md`](FACEBOOK_POST_STYLE_GUIDE.md). |

**Trust Boundary Rule:** Marketing bots never receive raw customer IDs, unmasked receipts, student numbers, PNRs, bank account numbers, or full legal names. Only pre-masked, approved briefs cross into social content creation.

---

## 2. End-to-End Transaction Lifecycle

```
[1. Lead Intake] -> [2. Document Check] -> [3. Underwriting & Terms]
       -> [4. Upfront Payment] -> [5. Direct Vendor Remittance]
       -> [6. Repayment Servicing] -> [7. Completion / Early Settlement]
       -> [8. Anonymized Social Proof Handoff (Optional)]
```

### Stage 1: Lead Intake & Source Attribution
- All website CTAs route to `https://m.me/hap.installments?ref=<source>` via [`src/lib/messenger.ts`](../src/lib/messenger.ts).
- Common `ref` tags:
  - `calc_HAP-<AMT>K-<TERM>M-<OPTA|OPTB>` — user calculated a specific plan and clicked *Open Facebook Messenger*.
  - `elig_<category>_ready` / `elig_<category>_waiting` — user completed the Eligibility Checker.
  - `provider_<tab>` — user inquired from the Compatible Providers catch-all banner.
  - `hero_cta`, `nav_cta`, `mobile_nav_cta`, `floating_cta`, `faq_cta`, `bottom_cta`, `footer_contact`, `404_cta`, `error_cta`, `privacy_nav`, `terms_nav`.
- **Operator Action:** Log incoming chat in the internal lead tracker (outside this git repo) with: Inquiry Date, Reference Code (`HAP-...`), Source `ref`, Expense Category, Requested Amount, and Status (`New` / `Waiting Docs` / `Under Review`).

### Stage 2: Document Verification (KYC & Payee Validation)
- **Required Documents [Owner-Confirmed]:**
  1. **1 Valid Government-Issued ID** (Passport, UMID, Driver's License, PhilID, Postal ID, or equivalent primary ID).
  2. **Official Assessment Form / Statement of Account (Tuition)** or **Official Booking Quotation / Invoice (Travel)** showing the exact payable balance and official payee instructions.
- **If Customer is Still Waiting (`elig_*_waiting`):**
  - Accept portal screenshots or draft quotes for initial estimation only.
  - Clearly advise that final disbursement requires the official assessment/quotation and verified payee details.
- **SLA [Owner-Confirmed]:** Review complete document submissions within **24 to 48 hours** (standardized across `FaqSection.tsx`, `EligibilityChecker.tsx`, and Messenger replies).

### Stage 3: Underwriting & Terms Confirmation
- Verify the principal falls within **[Owner-Confirmed]** sample bounds: `₱5,000` to `₱100,000`.
- Verify tenure is **[Owner-Confirmed]** `3` or `6` months (confirm if `1–6` months is ever enabled).
- Verify fixed monthly add-on rate: `3%` per month on the original principal.
- Confirm upfront structure:
  - **Option A:** 1st monthly installment paid upfront on Day 0; remaining `N - 1` installments due on scheduled monthly dates.
  - **Option B:** 1-month service fee (`3% × principal`) paid upfront on Day 0; full `N` monthly installments due on scheduled monthly dates.
- **Mandatory Written Quote Before Approval:** Send the exact, operator-verified repayment calendar (exact dates, exact peso amounts, rounding adjustment on the final month if any, grace period, and late-fee clause) and obtain explicit customer confirmation before collecting upfront funds.

### Stage 4: Upfront Collection
- Confirm receipt of Option A (1st installment) or Option B (1-month service fee) through verified HAP channels: **GCash, Maya, BDO, BPI, UnionBank, InstaPay, or 7-Eleven / OTC**.
- Match reference number, timestamp, and exact peso amount before moving to Stage 5.

### Stage 5: Direct Institutional / Vendor Remittance
- **Non-Negotiable Rule:** HAP Installments does **not** issue unrestricted cash loans. Disbursement is remitted **directly** to the verified school registrar, college cashier, review center, airline, or registered travel agency.
- Double-check payee account name, account number/biller code, and student/booking reference number before sending.
- Save the official remittance confirmation receipt internally and send a copy (with HAP source account details redacted as needed) to the customer.

### Stage 6: Repayment Servicing, Grace Period & Late Fees
- **Reminder Cadence [Owner-Configurable]:**
  - **T-3 Days:** Friendly reminder with due date, exact amount, and accepted payment channels.
  - **Due Date (Day 0):** Due-date reminder with payment confirmation instructions.
  - **Grace Period (Days +1 to +3) [Owner-Confirmed]:** 3-day grace period before any late fee applies.
  - **Past Grace (Day +4+):** Flat `₱300` late fee applies [Owner-Confirmed on calculator info banner]. **No compounding or daily interest** [Owner-Confirmed in Terms of Service §5].
- Log each payment immediately with: Reference Code, Installment #, Amount Paid, Channel, Reference Number, and Date Cleared.
- Maintain respectful, transparent communication — no predatory or harassing collection practices.

### Stage 7: Early Settlement & Account Closure
- Early payoff is permitted at any time with **zero pre-termination penalties** [Owner-Confirmed in `FaqSection.tsx`].
- Any applicable interest adjustment must be explained clearly in writing at the time of request [Owner-Confirmed in Terms of Service §6].
- Once balance reaches `₱0`, issue a written **Paid in Full / Account Closed** confirmation in Messenger.

### Stage 8: Anonymized Social Proof Handoff (Optional)
- Only proceed if the customer explicitly consents to an anonymized story post.
- Prepare a **sanitized handoff card** for ChatGPT/Grok marketing bots following [`.agents/skills/hap-facebook-posts/SKILL.md`](../.agents/skills/hap-facebook-posts/SKILL.md):
  - **Initials only** (never full name).
  - **Masked amount** (e.g., `₱16,xxx`).
  - **Blurred/cropped receipt** (no student ID, PNR, barcode, phone number, email, address, or bank account number).
  - **Category + brief approved context** (e.g., enrollment season, family vacation, appliance upgrade).
  - **Verified payment claim only** (do not mention `3%` rate or direct remittance unless approved & verified for that specific transaction).

---

## 3. Data Privacy & Security Rules (Philippine Data Privacy Act — RA 10173)

1. **Zero Server-Side PII on the Website:** The Next.js site stores no user accounts, passwords, government IDs, bank credentials, or loan submissions.
2. **Encryption in Transit:** Document submission occurs solely inside Facebook Messenger chats with the official HAP Installments page.
3. **Access Control & Minimization:** Restrict Meta Business Suite inbox access to authorized operators with 2FA enabled.
4. **Retention & Deletion [Owner-Configurable]:** Define retention window for closed transactions (e.g., delete raw ID photos after account closure + legally required bookkeeping period) and honor customer correction/access requests per [`/privacy-policy`](../src/app/privacy-policy/page.tsx).
5. **No Secrets in Code or Bots:** Never paste customer PII, ID images, `.env*` files, or Meta access tokens into public prompts, git commits, logs, or `.agent-handoff.md`.
