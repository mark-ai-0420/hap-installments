# HAP Installments — Process Checklists & Runbooks

**Last Updated:** 2026-12-27

---

## 1. Pre-Release Technical & Financial QA Gate

Run before every commit, PR merge, or Vercel production deploy:

- [ ] **Git Cleanliness:** `git status --short` reviewed; no untracked secrets, `.env*`, scratch files, or unrelated edits staged.
- [ ] **Code Quality:** `npm run lint` exits `0` (0 errors, 0 warnings).
- [ ] **Type Safety:** `npx tsc --noEmit` exits `0`.
- [ ] **Production Build:** `npm run build` exits `0` with all expected routes prerendered statically.
- [ ] **Financial Invariants Check:**
  - Rate (`0.03`), bounds (`₱5,000–₱100,000`), and step (`₱1,000`) match owner-approved terms.
  - Sample-estimate disclaimer visible on calculator and inquiry modal.
  - Option A and Option B summary cards match desktop table and mobile schedule cards.
- [ ] **Messenger Deep Links:** All inquiry CTAs point to `m.me/hap.installments?ref=...` via `buildMessengerUrl(...)`.
- [ ] **Accessibility Spot-Check:** No text below 4.5:1 contrast, all interactive controls `>= 44×44px`, keyboard Tab/Enter/Arrow navigation works, `prefers-reduced-motion` respected.
- [ ] **Explicit Owner Approval:** Authorization recorded before `git commit`, `git push`, or deploy.

---

## 2. Weekly Automated Site Health Check *(Recommended `/schedule` Job)*

Suggested cadence: **Every Monday 09:00 Asia/Manila**

- [ ] HTTP `200` on `/`, `/privacy-policy`, `/terms-of-service`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`.
- [ ] HTTP `404` renders branded Not Found page on a random nonexistent path.
- [ ] Security headers present (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection: 0`).
- [ ] Zero broken image assets or missing provider SVGs.
- [ ] Verify `https://m.me/hap.installments` responds cleanly (no broken redirect / page unpublished alert).
- [ ] Check `npm audit --omit=dev` for newly published critical/high advisories.
- [ ] Confirm Vercel deployment state is `READY` and matches `origin/master`.

---

## 3. Monthly Product, Content & Compliance Review

Suggested cadence: **1st week of each month**

- [ ] **Rate & Fee Alignment:** Confirm `3%` monthly add-on rate, `3` / `6` month tenures, `3`-day grace period, and `₱300` flat late fee still match owner-approved policy.
- [ ] **Provider Logo Inventory:** Check status of any pending SVG logos in `public/logos/providers/README.md`.
- [ ] **Facebook ↔ Website Alignment:** Verify website copy, Facebook Featured intro, Messenger Instant Reply, and Icebreakers communicate identical terms and SLAs.
- [ ] **Legal Pages:** Confirm `/privacy-policy` and `/terms-of-service` revision dates and contact URLs are current.
- [ ] **Dependency Patch Window:** Review minor/patch updates for `next`, `react`, and security-flagged transitive dependencies.
- [ ] **Social Media Boundary Check:** Confirm no unmasked customer names, IDs, or exact receipts were published by marketing workflows.

---

## 4. Vercel Rollback & Incident Response Runbook

**Trigger Conditions:** Production 5xx errors, broken calculator rendering, wrong financial figure published, CSP blocking critical assets, or compromised redirect link.

1. **Assess Impact (< 5 min):**
   - Check live status with `curl -sI https://hap-installments.vercel.app`.
   - Open Vercel project dashboard → Deployments for the latest `READY` rollback candidate.
2. **Immediate Rollback (< 10 min):**
   - Promote the previous known-good production deployment in Vercel (marked `isRollbackCandidate: true`).
   - Verify live site loads cleanly and calculator produces expected sample estimates.
3. **Contain Messaging Risk:**
   - If a Messenger link or social post published inaccurate terms, pause automated posts and post a brief clarification via Meta Business Suite.
4. **Post-Incident Record:**
   - Document root cause, affected commit SHA, duration, fix commit, and preventive check in `.agent-handoff.md` or a new ADR.
