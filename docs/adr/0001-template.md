# ADR-0001: Client-Side Estimation and Native Facebook Messenger Lead Handoff

- Status: Accepted
- Date: 2026-10-10
- Decision owners: Product Lead, Hybrid Architect (AGY)

## Context

HAP Installments provides short-term tuition and travel financing in the Philippines. In this market:
1. Mobile devices account for over 85% of target consumer traffic.
2. Facebook Messenger is the near-universal primary communication channel for peer and small-business transactions in the Philippines.
3. Users are wary of online lending apps that require extensive account creation, contact harvesting, or invasive permissions before revealing actual terms.
4. Fast human customer response significantly outperforms automated cold loan intake forms.

## Decision

We decided to build the frontend as a high-performance, statically generated Next.js web application that runs all amortization and qualification logic client-side, transitioning users to customer service via Meta's native `https://m.me/hap.installments` deep link with an automatically generated, copyable reference summary.

## Alternatives considered

| Alternative | Benefits | Costs or risks |
| --- | --- | --- |
| In-House Auth & Loan Application Portal | Full control over database and user documents | High friction; requires KYC backend, user accounts, and database security overhead; high drop-off rate |
| Third-Party Embedded Chat Widget (e.g. Crisp/Intercom) | In-browser chat without leaving the website | Heavy JavaScript bundle; poor mobile UX on budget Android devices; users lose chat history upon leaving browser |
| Standard Facebook Web Link (`facebook.com/hap.installments`) | Easy to configure | On mobile devices, forces users into web browser login screens, causing severe conversion drop-off |
| Native Messenger Deep Link (`m.me/hap.installments`) + Summary Copy [Selected] | Frictionless app opening; zero credentials stored on-site; familiar user interface | Requires human operator on Facebook Page inbox or separate Meta webhook integration |

## Consequences

- **Positive**:
  - Maximum conversion rate by leveraging Meta's native deep linking.
  - Zero storage of sensitive personal or financial credentials on website servers.
  - Sub-second page loads and pure static prerendering for all public routes.
- **Negative**:
  - Requires customer support operators to manually receive and log inquiry reference codes until an automated Meta webhook is deployed.
- **Follow-up**:
  - Monitor conversion metrics from calculator to Messenger and evaluate automated Messenger bot icebreakers for faster turnaround.
