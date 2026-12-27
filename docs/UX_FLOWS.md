# HAP Installments User Experience (UX) Flows

## Flow inventory

| Flow | User goal | Entry point | Success state |
| --- | --- | --- | --- |
| Installment Calculation & Inquiry | Calculate monthly repayment schedule and message HAP on Messenger. | Hero CTA / `#sample-computation` | Summary copied to clipboard; Messenger opens with pre-filled context. |
| Eligibility Check & Assessment | Determine document readiness for tuition or travel financing. | `#eligibility` wizard | User reviews requirements checklist or proceeds to Messenger document consultation. |
| Supported Provider Discovery | Confirm whether HAP covers a specific school, airline, or booking platform. | `#providers` tabbed showcase | User sees their provider logo/badge or taps catch-all consultation button. |
| Quick Inquire via Floating Action | Initiate fast conversation from anywhere on the page. | Sticky floating Messenger button | Native Messenger app opens directly. |

---

## Flow: Installment Calculation & Inquiry

### Preconditions

- Client device with internet connection.
- No prior account registration required.

### Steps and system response

1. **User**: Navigates to the calculator section (`#sample-computation`).
2. **System**: Renders interactive numeric input, steppers, quick presets, and default plan (₱17,000 / 6 Months / Option A) with instantaneous amortization schedule.
3. **User**: Adjusts amount (₱5,000–₱100,000), tenure (3 or 6 months), and selects upfront plan (Option A vs. Option B).
4. **System**: Recomputes monthly payment, total repayment, upfront fee, and amortization table with `tabular-nums`. Updates reference code (e.g. `HAP-25K-3M-OPTA`).
5. **User**: Clicks *"Inquire with This Calculation"*.
6. **System**: Copies formatted summary text to user's system clipboard, displays a preview dialog with pasting instructions, and opens `https://m.me/hap.installments?ref=calc_<CODE>` in a new tab/native app.

### Alternate and failure paths

- **Amount boundaries**: If user enters an amount below ₱5,000 or above ₱100,000, steppers disable and an inline warning pill displays the valid range without breaking the layout.
- **Clipboard API Failure**: If the browser denies asynchronous clipboard permissions, the system falls back to a hidden textarea selection copy routine, and presents a manual "Select All & Copy" preview box inside the dialog.

### Accessibility and device notes

- Desktop users view a full tabular breakdown with `scope="col"`.
- Mobile users view stacked visual cards with prominent due dates and monthly amounts to avoid horizontal scrollbars.
- Full keyboard support: numeric inputs, steppers, presets, and tenure tabs respond to `Tab`, `Enter`, and standard form keys.

### Open questions

- Phase 1 `?ref=` attribution parameters (`m.me/hap.installments?ref=...`) are now implemented via `src/lib/messenger.ts`; Phase 2 automated Meta Business webhook parsing is specified in [`docs/FACEBOOK_MESSENGER_INTEGRATION_PLAN.md`](FACEBOOK_MESSENGER_INTEGRATION_PLAN.md).

---

## Flow: Eligibility Check & Assessment

### Preconditions

- User has an upcoming tuition fee, licensure review enrollment, flight, or hotel booking.

### Steps and system response

1. **User**: Arrives at `#eligibility` section.
2. **System**: Presents Step 1 expense categories: College/University Tuition, Board Review/Certification, Flights & Vacation Packages, Hotel & Tour Bookings.
3. **User**: Selects category and clicks *"Continue to Step 2"*.
4. **System**: Presents Step 2 billing status: *"I already have my official assessment/quotation"* vs. *"Still waiting for my bill / quotation"*.
5. **User**: Selects status and clicks *"See Eligibility Result"*.
6. **System**:
   - If **Ready**: Displays "Pre-Qualified" badge, document checklist (1 Valid ID + Assessment Form), and *"Proceed to Messenger Assessment"* CTA.
   - If **Waiting**: Displays reassurance that informal screenshots are welcome, and provides a primary **"Consult Us on Messenger"** button to prevent drop-off.

### Alternate and failure paths

- User can click *"Back"* or *"Check Another Expense"* at any step to reset state and evaluate an alternative expense without page reload.

### Accessibility and device notes

- Numbered step progress indicator announces current step state via screen readers.
- Radio options have `role="radio"` and explicit `aria-checked` states.
