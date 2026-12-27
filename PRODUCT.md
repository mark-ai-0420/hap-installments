# HAP Installments — Product Context (`PRODUCT.md`)

## What It Is
HAP Installments is a Philippine short-term monthly installment payment assistance service for tuition, board review fees, home appliances, furniture, gadgets, and travel bookings. Funds are remitted directly to accredited schools, retail stores, airlines, and registered travel agencies — never disbursed as unrestricted cash loans.

## Audience & Jobs to Be Done
- **College students & parents:** Split semester tuition, prelim/midterm/final balances, and lab fees into predictable monthly payments to prevent enrollment holds.
- **Board examinees:** Spread licensure review center fees (NLE, LET, CPALE, Bar) over 3 or 6 months.
- **Homeowners & families:** Finance brand-new home appliances, furniture, phones, and study/work laptops from accredited stores without depleting emergency savings.
- **Travelers:** Lock in airline promo fares, hotels, and tour packages via direct provider settlement.

## Hard Product Invariants
- **Direct remittance only:** No cash loans, no unrestricted disbursements, no credit card required.
- **Fixed add-on rate:** `3%` per month on original principal.
- **Amount bounds:** `₱5,000` to `₱100,000` (`₱1,000` step).
- **Tenures:** `3` or `6` months only.
- **Upfront options:** Option A (1st installment upfront) or Option B (1-month `3%` service fee upfront on Day 0; `Total Cash Out` disclosed transparently).
- **Rounding:** Final month absorbs any peso rounding delta so rows sum **exactly** to Total Installments.
- **Grace period & late fee:** 3-day grace period, then flat `₱300` late fee; zero compounding or daily interest.
- **Evaluation SLA:** `24 to 48 hours` upon complete document submission via Facebook Messenger.
- **Zero PII on web servers:** All document review happens in encrypted Facebook Messenger chats (`https://m.me/hap.installments?ref=...`).
- **Canonical domain:** `https://hap-installments.vercel.app`.

## Voice & Tone
Calm, authoritative, warm, zero-pressure financial clarity ("walang pressure"). Plain English on the website with genuine Filipino practicality. Never use predatory urgency, fake scarcity, or guaranteed-approval claims.

## Surface Mode
**Persuade** (editorial marketing & trust) paired with **Operate** (interactive exact-sum calculator & eligibility pre-check).
