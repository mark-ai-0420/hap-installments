# HAP Installments Product Requirements Document (PRD)

## Summary

HAP Installments provides an editorial-grade, transparent landing page and financial calculator that allows Filipino consumers to plan short-term tuition and travel installment schedules. The platform converts site visitors into qualified Facebook Messenger leads with pre-filled inquiry summaries and direct vendor remittance guarantees.

## Users and context

- **Primary users**:
  - College and university students facing semester down payments or prelim/midterm/final exam clearance deadlines.
  - Parents managing multiple tuition fees simultaneously.
  - Licensure examinees (Nursing, CPA, Criminology, Law, Education) enrolling in review centers.
  - Travelers and families booking flights and accommodations via airlines or online travel agencies (OTAs).
- **Current workflow**:
  - Users either pay heavy lump sums upfront, seek high-interest online lending apps (OLAs) with predatory collection practices, or get rejected by traditional credit cards due to lack of proof of regular income.
- **Constraints**:
  - Direct vendor remittance only (no unrestricted cash disbursements).
  - Fixed 3% monthly add-on rate (`MONTHLY_ADD_ON_RATE = 0.03`).
  - Financing boundaries: ₱5,000 to ₱100,000 in ₱1,000 steps.
  - Repayment tenures: 3 or 6 months only [Owner-Confirmed].
  - Covered categories: Tuition & Review, Home Appliances & Furniture, Gadgets & Tech, and Travel & Flights [Owner-Confirmed].
  - User acquisition and underwriting execution happen via Facebook Messenger.

## Goals

- Provide transparent, real-time installment calculations with no hidden fees or bait-and-switch rates.
- Establish trust and credibility through recognizable provider logos (DLSU, UST, Cebu Pacific, Agoda, etc.) and direct remittance badges.
- Streamline the transition from website exploration to active Facebook Messenger chat (`m.me/hap.installments`) with a single-click copyable inquiry reference code.
- Prevent user drop-off in the eligibility checker by providing document pre-assessment guidance for users awaiting formal bills.

## Non-goals

- In-app credit card processing or automated banking disbursement (remittance is handled by HAP operators).
- Unrestricted personal cash loans.
- User accounts, registration portals, or stored login sessions.

## Requirements and acceptance criteria

| ID | Requirement | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| R1 | Interactive Amortization Calculator | Computes monthly payments, total repayment, and upfront charges for currently enabled tenures (3 or 6 months) and ₱5K–₱100K range using 3% fixed add-on rate. Renders responsive dual view (desktop table & mobile cards) with `tabular-nums`. | Must |
| R2 | Reference Code & Summary Copy | Generates unique format (e.g. `HAP-17K-6M-OPTA`) and copies a formatted inquiry summary to clipboard before opening `https://m.me/hap.installments?ref=calc_<CODE>` via `src/lib/messenger.ts`. | Must |
| R3 | Interactive Eligibility Wizard | 3-step qualification flow categorizing expense types and bill status. Promotes "Consult Us on Messenger" for users with unofficial portal screenshots or waiting for quotes. | Must |
| R4 | Compatible Providers Showcase | Radix tabbed showcase covering Universities, Airlines, Hotels/OTAs, and Review Centers with authentic vector logos and fallback monograms. | Must |
| R5 | Direct Messenger Deep Linking | All marketing and conversion CTAs route directly to `https://m.me/hap.installments` to launch native Messenger app on mobile devices. | Must |
| R6 | WCAG AA Accessibility Floor | Minimum 4.5:1 text contrast on light surfaces, $\ge 44\text{px}$ touch targets on all interactive elements, and `motion-reduce:*` support. | Must |

## Risks and trust boundaries

- **Sample Estimate Disclaimer**: The calculator must clearly state that all displayed figures are sample estimates subject to document verification and terms. No guaranteed approval claims.
- **Zero Credential Collection**: The website does not request, store, or transmit passwords, credit card numbers, or government ID numbers. Documents are reviewed exclusively in encrypted Messenger chats.
- **Scam Protection Reassurance**: The platform prominently demonstrates that funds are remitted directly to registered institutional accounts, protecting clients from loan misappropriation.

## Open questions

| Question | Owner | Needed by |
| --- | --- | --- |
| Which additional provincial universities should be added to the primary showcase tabs? | Product Owner | Q4 Feature Update |
| Should an automated Messenger chatbot webhook be integrated for instant reference code lookup? | Technical Lead | Q1 Optimization |
