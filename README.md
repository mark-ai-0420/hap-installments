# HAP Installments

Official web application and marketing platform for **HAP Installments** — short-term monthly installment payment assistance for tuition and travel expenses in the Philippines.

## Overview

HAP Installments helps Filipino students, parents, reviewees, homeowners, and travelers split large upcoming tuition, travel, home appliance, furniture, and gadget expenses into predictable 3 or 6-month repayment schedules. Funds are remitted directly to accredited school registrars, retail stores, airlines, and registered travel agencies, eliminating upfront cash strain and predatory micro-loan interest.

- **Fixed Rate**: 3% monthly add-on rate.
- **Financing Range**: ₱5,000 to ₱100,000 (₱1,000 increment).
- **Core Repayment Options**: Option A (standard regular installments) and Option B (advance/upfront 1st month).
- **Direct Vendor Remittance**: Payment is disbursed directly to universities, review centers, airlines, or travel agencies.

## Getting started

### Prerequisites
- **Node.js**: `20.x` or later (LTS recommended)
- **Package Manager**: `npm` (uses `package-lock.json`)

### Installation
```bash
git clone https://github.com/mark-ai-0420/hap-installments.git
cd hap-installments
npm install
```

## Development

Run the local development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the assigned port) in your browser.

### Verification and Quality Checks
Before completing any changes, ensure all verification commands pass cleanly:
```bash
# Run ESLint check
npm run lint

# Run full TypeScript compilation and static page generation build
npm run build
```

## Project context

Detailed governance, product, and architecture documentation:

- Product requirements: [`PRD.md`](PRD.md)
- Agent instructions and co-working rules: [`AGENTS.md`](AGENTS.md)
- System architecture and data flow: [`ARCHITECTURE.md`](ARCHITECTURE.md)
- Design system and tokens: [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)
- Core user journeys and failure states: [`docs/UX_FLOWS.md`](docs/UX_FLOWS.md)
- Architecture decision records: [`docs/adr/0001-template.md`](docs/adr/0001-template.md), [`docs/adr/0002-messenger-deep-link-and-webhook-roadmap.md`](docs/adr/0002-messenger-deep-link-and-webhook-roadmap.md)
- Lending hub operations playbook: [`docs/OPERATIONS_PLAYBOOK.md`](docs/OPERATIONS_PLAYBOOK.md)
- Facebook & Messenger integration plan: [`docs/FACEBOOK_MESSENGER_INTEGRATION_PLAN.md`](docs/FACEBOOK_MESSENGER_INTEGRATION_PLAN.md)
- Operational checklists & rollback runbook: [`docs/PROCESS_CHECKLISTS.md`](docs/PROCESS_CHECKLISTS.md)
- Cross-agent task handoffs: [`.agent-handoff.md`](.agent-handoff.md)

## Support

For inquiries, customer support, or application assessments:
- **Direct Messenger Consultation**: [https://m.me/hap.installments](https://m.me/hap.installments)
- **Facebook Official Page**: [https://www.facebook.com/hap.installments](https://www.facebook.com/hap.installments)
