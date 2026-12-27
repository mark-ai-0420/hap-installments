# HAP Installments Design System Reference

Primary design tokens, typography pairing, color contrast verification, and anti-slop craft rules live in [`DESIGN.md`](../DESIGN.md) and [`src/app/globals.css`](../src/app/globals.css).

## Quick Token Summary
- **Fonts:** `Newsreader` (`font-display`), `Source Sans 3` (`font-sans`), `IBM Plex Mono` (`font-mono` for reference codes only).
- **Canvas & Ink:** Warm paper `#F7F6F2` (`bg-surface-bg`), well `#EFECE4` (`bg-surface-well`), hairline `#DDD8CC` (`border-surface-line`), deep ink `#151E26` (`bg-brand-charcoal-dark`).
- **Accents:** Maritime teal `#145E7D` (`brand-accent`, 6.8:1 contrast on white), burnt amber `#A14A07` (`brand-amber`, 5.9:1 contrast on white).
- **Accessibility:** WCAG AA+ (`>= 4.5:1` text), `>= 44×44px` touch targets, `tabular-nums`, `text-wrap: balance` / `pretty`, and `prefers-reduced-motion`.
