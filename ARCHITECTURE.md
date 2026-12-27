# HAP Installments Architecture Specification

## System purpose

HAP Installments is a modern, statically optimized web application built on Next.js 16 (App Router) and Tailwind CSS 4. Its primary purpose is to deliver instantaneous, client-side financial estimation, pre-qualification assessment, and frictionless deep-linking into Facebook Messenger for short-term tuition and travel financing in the Philippines.

## Components and responsibilities

| Component | Responsibility | Owns data or state |
| --- | --- | --- |
| `src/app/page.tsx` | Main marketing landing page, section composition, and SEO landing structure. | Server Component (Stateless) |
| `SampleInstallmentCalculator` | Interactive financing calculation, amortization schedule generation, clipboard summary builder, and inquiry modal. | Financed amount, tenure (3 or 6 mo), plan option (A/B), dialog state, toast timers |
| `src/lib/calculator.ts` | Shared exact-sum amortization engine (final-month rounding adjustment, Option B `totalCashOut`, and expense categories). | Pure utility |
| `src/lib/messenger.ts` | Centralized Messenger (`m.me`) and Facebook URL builders with sanitized `?ref=` attribution parameters. | Stateless utility |
| `EligibilityChecker` | 3-step qualification wizard assessing expense category, billing statement readiness, and requirements checklist. | Step indicator (1–3), selected expense ID, billing readiness status |
| `CompatibleProviders` | Accessible Radix tabbed showcase displaying authentic vector logos, accepted payment methods, and catch-all CTA. | Active tab state (`universities`, `airlines`, `hotels-travel`, `review-centers`, `appliances-gadgets`) |
| `PaymentChannelsRibbon` | Static visual badge ribbon of supported repayment channels (GCash, Maya, BDO, BPI, UnionBank). | Stateless presentation |
| `FloatingMessengerButton` | Sticky floating conversion pill with response time badge and dismissibility. | Visibility (scroll offset > 300px), dismissed state |
| `MobileNav` | Accessible slide-over drawer navigation for mobile viewports using Radix Sheet. | Open/close sheet state |
| `Logo` & `LogoLink` | Scalable brand wordmark and emblem with accessible link wrapper. | Stateless presentation |

## Data flow

```
[ User Visits Landing Page ]
              │
              ├── Explores Coverage & Supported Providers (DLSU, UST, Cebu Pacific, Agoda)
              │
              ├── Interacts with SampleInstallmentCalculator
              │     ├── Adjusts numeric input/steppers/presets (₱5,000 - ₱100,000)
              │     ├── Selects tenure (3 or 6 Months) & Plan (Option A vs B)
              │     └── System computes client-side amortization & reference code
              │           │
              │           ▼
              │     [ Click "Inquire with This Calculation" ]
              │     ├── Formatted summary copied to local clipboard
              │     └── Deep link navigates to https://m.me/hap.installments?ref=calc_<CODE>
              │
              └── Completes EligibilityChecker Wizard
                    ├── Step 1: Selects expense category (Tuition, Review, Flights, Hotel)
                    ├── Step 2: Selects bill readiness ("Ready" vs "Waiting")
                    └── Step 3: Views tailored checklist or consultation CTA -> routes to m.me
```

## External dependencies

| Dependency | Purpose | Failure behavior |
| --- | --- | --- |
| Meta Messenger (`m.me`) | Primary customer acquisition, document submission, and operator chat channel. | If user lacks native app, falls back to browser Messenger web interface. |
| Google Fonts (`Inter`) | Editorial brand typography loaded via `next/font/google`. | Embedded font with system sans-serif fallback stack (`-apple-system, BlinkMacSystemFont, "Segoe UI"`). |
| Radix UI Primitives | Accessible UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-tabs`). | Fully client-side React components; zero runtime network dependencies. |
| Lucide React | Clean, scalable interface icons. | Bundled static SVG icons. |

## Security and trust boundaries

- **Static Compilation & SSG**: All pages (`/`, `/privacy-policy`, `/terms-of-service`) are fully prerendered statically during build, minimizing server attack surface.
- **Client-Side Financial Calculation**: Mathematical amortization routines run entirely within the user's browser runtime. No user financial parameters are logged or sent to a third-party tracking server.
- **Zero In-App Credential Handling**: The application does not request, accept, or store credit card numbers, passwords, bank logins, or government ID numbers. All document transmission occurs over Meta's end-to-end encrypted Messenger infrastructure.
- **Content Security & Sanitization**: SVG assets in `public/logos/providers/` are stripped of scripts, external references, and embedded rasters.

## Operational constraints

- **Hosting Environment**: Static hosting via Vercel or Node.js server (`next start`).
- **Performance Budget**: Target Core Web Vitals (LCP < 2.5s, INP < 200ms, CLS < 0.1) on typical mobile 4G Philippine connections.
- **Accessibility Floor**: Strict WCAG AA compliance with minimum 44×44px touch targets and full `prefers-reduced-motion` suppression.

## Open questions

- Feasibility of caching Google Fonts locally at build time to facilitate fully disconnected offline builds in restricted enterprise CI environments.
