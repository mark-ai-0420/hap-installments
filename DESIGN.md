# HAP Installments Design System (`DESIGN.md`)

Updated 2026-12-27 using **Impeccable** design standards: warm architectural paper, deep ink, authoritative editorial serif typography, zero AI-slop tells, and WCAG AA+ accessibility.

---

## 1. Visual World & Direction
- **Identity:** *Trusted Financial Editorial* — calm, transparent, warm, and unmistakably grounded for Philippine tuition, home essentials, gadgets, and travel financing.
- **Surface Mode:** **Persuade** (editorial marketing & credibility) + **Operate** (exact-sum calculator workbench & eligibility pre-check).
- **Signature Contrast:** Alternating warm paper (`#F7F6F2`), crisp white sheets (`#FFFFFF`), and deep ink bands (`#151E26`) create strong vertical rhythm without repetitive white card grids.

---

## 2. Color Tokens (`@theme inline` in `src/app/globals.css`)

| Token | Value | Contrast on Paper/White | Role |
| --- | --- | :---: | --- |
| `--color-brand-charcoal-dark` | `#151E26` | **16.7:1** (AAA) | Display headlines, dark-ink bands, footer, live ledger panel |
| `--color-brand-charcoal` | `#26323D` | **12.9:1** (AAA) | Primary body copy, card titles |
| `--color-brand-charcoal-muted` | `#4A5865` | **7.1:1** (AAA) | Secondary copy, metadata, labels |
| `--color-brand-accent` | `#145E7D` | **6.8:1** (AAA) | Primary CTAs (white text), active tabs, focus rings, key links |
| `--color-brand-accent-hover` | `#0E4861` | **9.4:1** (AAA) | Hover states on primary controls |
| `--color-brand-accent-light` | `#64A9C7` | — | Dark-surface accents & decorative dividers **only** |
| `--color-brand-accent-subtle` | `#EAF4F8` | — | Soft accent tint for active selections |
| `--color-brand-amber` | `#A14A07` | **5.9:1** (AA+) | Upfront installment / Day 0 service fee callouts |
| `--color-brand-amber-subtle` | `#FDF3E3` | — | Upfront fee highlight wells |
| `--color-surface-bg` | `#F7F6F2` | — | Warm paper page canvas |
| `--color-surface-well` | `#EFECE4` | — | Tinted surface wells & inactive chrome |
| `--color-surface-line` | `#DDD8CC` | — | Architectural hairline borders & ledger dividers |

---

## 3. Typography (`next/font/google` in `src/app/layout.tsx`)

| Role | Family | Token | Usage |
| --- | --- | --- | --- |
| **Display** | `Newsreader` (500, 600, 700) | `font-display` | Hero headline (`clamp(2.5rem, 4.4vw, 3.85rem)`), section headings, sequential step numerals |
| **UI & Body** | `Source Sans 3` (400, 500, 600, 700) | `font-sans` | Navigation, body copy (`45–70ch`), buttons, tables, forms (`tabular-nums` on all figures) |
| **Ledger Mono** | `IBM Plex Mono` (500, 600) | `font-mono` | Reference codes (`HAP-17K-6M-OPTA`) and technical/measurement labels only |

- Global `text-wrap: balance` on headings (`h1–h4`) and `text-wrap: pretty` on body copy (`p`, `li`).
- `tabular-nums` required on every currency value, date, percentage, and payment schedule row.

---

## 4. Layout & Craft Floor Rules (Impeccable)
1. **No eyebrow pill chips above headings.** Start sections cleanly with the display headline and concise lead paragraph.
2. **No section numbers (`01 / 02 / 03`) unless sequence carries meaning.** Reserved strictly for *How It Works* (sequential 3-step process).
3. **No nested cards.** Inside a surface card, separate groups with `border-t`/`border-b` hairline rules and whitespace — never bordered rounded boxes inside cards.
4. **No gradient text, no one-sided colored border bars, no blurred neon orbs.**
5. **Touch targets `>= 44×44px`**, visible focus rings (`focus-visible:ring-2 focus-visible:ring-brand-accent`), and full `prefers-reduced-motion` support.
6. **Direct browser surface theming:** Selection, caret, range slider, scrollbars, underline offset, and focus rings derive from brand tokens.
