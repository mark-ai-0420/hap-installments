---
name: hap-facebook-posts
description: >
  Recreate brand-accurate Facebook customer purchase updates, unboxing posts, and proof-of-remittance
  stories for HAP Installments whenever the user provides assets (photos, receipts, invoices, unboxing videos, or quotes).
  Extracts transaction details, enforces privacy masking, and generates the exact Taglish narrative structure,
  emotional hook, financing breakdown, and 5-hashtag signature.
argument-hint: "[assets: photos|receipts|video|details]"
---

# HAP Installments Facebook Post Creator (`hap-facebook-posts`)

Use this skill whenever the user provides assets (photos, receipts, assessment forms, booking confirmations, unboxing clips) or asks to draft, recreate, or publish a customer purchase update for the **HAP Installments** Facebook page (`facebook.com/hap.installments`).

This skill operationalizes the empirical findings from [`docs/FACEBOOK_POST_STYLE_GUIDE.md`](../../../docs/FACEBOOK_POST_STYLE_GUIDE.md), guaranteeing consistent tone, formatting, and structural integrity across diverse customer scenarios.

---

## 1. Asset Intake & Fact Extraction Checklist

Before drafting, extract and verify the following facts from the user's provided assets:

| Asset Type | What to Extract | Privacy / Verification Rule |
|---|---|---|
| **Receipt / Store Invoice** | Store name (e.g., Abenson, Apple Store, Shopee), exact model/item, total cost. | **Mask the amount** (e.g., ₱25,490 becomes `₱25,xxx`). Never expose invoice serials or credit card numbers. |
| **School Assessment / SOA** | University/College name, semester/term, payable balance. | Keep student names anonymous. Verify direct school remittance before claiming it. |
| **Travel Booking / E-ticket** | Airline (Cebu Pacific, PAL), destination, flight purpose. | Keep travel dates and booking reference codes (PNR) confidential. |
| **Photo Attachment** | What is visually shown (delivery box, smiling client holding item, appliance in living room). | Note visual cues to anchor the opening hook (e.g., brand-new box, summer heat, child's study desk). |
| **Unboxing Video / Reel** | Unboxing flow, tactile reveal, customer reaction, product accessories. | Highlight the unboxing moment (*"Brand new. Amoy bago pa."*), unpackaging satisfaction, and immediate utility. |

If the user provides raw photos or receipts without customer background, ask for the **customer's initials** and **primary goal** (e.g., *"Is this for a student, a parent, or home upgrade?"*).

---

## 2. Strict Privacy & Masking Non-Negotiables

To protect clients and prevent loan scam risks:
1. **Name Masking**: Use initials only (e.g., `M.F.O.`, `S.O.R.`, `L.O.A.`, `C.`). Never use full legal names.
2. **Monetary Masking**: In headlines and public captions, mask the hundreds/tens place: `₱16,xxx`, `₱32,xxx`. Only reveal exact monthly payments if the user explicitly approves.
3. **No Sensitive IDs**: Ensure receipts, screenshots, or tickets have student numbers, account numbers, barcode numbers, and personal addresses blurred or cropped.
4. **No Artificial Guarantees**: Never promise "100% approval for all" or claim unrestricted cash disbursements. HAP is strictly direct vendor/institution remittance.

---

## 3. The 7-Part Master Post Structure

Every purchase post strictly adheres to this 7-part anatomy:

```text
[1. CATEGORY HEADER]
[CATEGORY EMOJI] Purchase Post — [CUSTOMER INITIALS] | [CATEGORY / PRODUCT] [| OPTIONAL MASKED AMOUNT]

[2. RELATABLE TAGALOG HOOK]
[1–2 SHORT, PUNCHY SENTENCES TOUCHING ON THE SEASON, FAMILY MILESTONE, OR VISCERAL NEED.] 💙

[3. CUSTOMER CONTEXT — THE "WHY"]
Si [INITIALS] ay [CUSTOMER MOTIVATION — WHAT DROVE THEM TO MAKE THIS PURCHASE FOR THEIR FAMILY OR FUTURE].

[4. THE PRODUCT / EXPENSE BREAKDOWN]
[EXACT ITEM / SERVICE / BRAND]. [VERIFIED STORE SOURCE OR PURPOSE].
[FOR DUAL ITEMS, USE TWO "✅" BULLETS.]

[5. THE HAP FINANCING ARRANGEMENT]
Sa HAP Installments, hinati namin ang gastos sa fixed monthly payments — [EXPLAIN OPTION A OR B / PEACE OF MIND].
Walang nakatagong bayad. Alam niya agad ang exact na babayaran niya buwan-buwan. [OPTIONAL: At kami mismo ang nagbayad direkta sa school/vendor.] 💙

[6. HUMAN TAKEAWAY & CELEBRATION]
Kasi [HUMAN VALUE TAKEAWAY — E.G., ANG GANDANG PLANO HINDI KAILANGANG MAGPABIGAT SA BUDGET NANG SABAY-SABAY]. 💙

Congrats, [INITIALS]! 🎉 [SHORT WARM WISH OR SALUDO].

[7. ZERO-PRESSURE CTA & HASHTAGS]
📩 [RELEVANT QUESTION CONNECTING TO THE READER'S CURRENT SITUATION]? I-message mo kami — ibe-explain namin ang exact na breakdown. Walang pressure. 💙

#HAPInstallments [CategoryTag] [ContextTag] #HelpingAchievePlans #IndangCavite
```

---

## 4. Scenario Quick-Reference Table

| Scenario | Header Emoji | Hook Vibe | Key Financing Note | Example Category & Context Hashtags |
|---|:---:|---|---|---|
| **Tuition / School Fees** | 🎓 | Season/deadline stress (*"Enrollment season na. 📚"*) | Option B (1x upfront service fee, equal monthly dues) remitted directly to registrar | `#TuitionInstallment #EnrollmentSeason` |
| **Home Appliance** | ❄️ or 🗄️ | Family comfort / heat / home renewal | Fixed monthly split, sourced from accredited store (e.g. Abenson) | `#ApplianceInstallment #HomeGoals` |
| **Gadget / Laptop / Phone** | 📱 or 💻 | Dual need / student upgrade / durability | Transparent monthly payment, 0 hidden surprises | `#GadgetInstallment #StudentNeeds` |
| **Unboxing / Delivery** | 📦 | Excitement of arrival (*"Bagong dating. Amoy bago pa."*) | Settle installment smoothly, unbox with peace of mind | `#UnboxingDay #BudolWithAPlan` |
| **Travel & Flights** | ✈️ | Vacation planning / family reunion | Flight & hotel locked in early, split across 3 or 6 months | `#TravelNowPayLater #FlightInstallment` |

---

## 5. Voice & Taglish Style Guidelines

- **Perspective**: Always write from the perspective of **kami / namin** addressing the community as **mo / ka / iyo**.
- **The Taglish Formula**:
  - Use conversational Tagalog for the emotional narrative, empathy, and family context (*"Gusto niyang masigurado..."*, *"May darating na bagong miyembro..."*, *"Kasi ganyan ang dapat..."*).
  - Use standard English for technical, financial, and product terminology (*"fixed monthly payments"*, *"Option B"*, *"service fee upfront"*, *"exact breakdown"*, *"Brand new"*).
- **Empathy over Sales**:
  - Never use aggressive urgency tricks (*"Limited slots remaining!"*, *"Apply today or miss out!"*).
  - Always close with the trademark phrase: **"Walang pressure."**
- **Heart Emoji Consistency**: Use blue heart `💙` for brand warmth, trust, and reassurance.

---

## 6. Detailed Reference Examples

For complete verbatim reference implementations across all 5 core scenarios, refer to:
- Tuition & School Assessment: [`examples/tuition-post.md`](./examples/tuition-post.md)
- Appliance & Furniture: [`examples/appliance-post.md`](./examples/appliance-post.md)
- Dual Gadget Family Bundle: [`examples/gadget-bundle-post.md`](./examples/gadget-bundle-post.md)
- Unboxing Video / Delivery Arrival: [`examples/unboxing-video-post.md`](./examples/unboxing-video-post.md)
- Flight & Travel Financing: [`examples/travel-flight-post.md`](./examples/travel-flight-post.md)
