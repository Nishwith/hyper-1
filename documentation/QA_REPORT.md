# QA Report · Creativity in Motion

**Status: PASSED (LOCAL REVIEW READY)**  
**Date:** 12 December 2026 · **Baseline commit:** `25f6ad2` · **Local review URL:** `http://127.0.0.1:5174/` (dev) / `http://127.0.0.1:4174/` (preview)  
**Browser:** Headless Chromium `160.0.8195.19` (Playwright `1.66.0`, `@axe-core/playwright` `4.14.1`)

---

## 1. Verification Commands and Results

| Check | Command | Result | Evidence |
| --- | --- | --- | --- |
| TypeScript | `npm run check` (`tsc --noEmit`) | **Pass** (0 errors) | — |
| Enquiry server/contract tests | `npm test` (`qa/enquiry.test.ts`) | **Pass** (8 / 8 passed, `1061.22 ms`) | Demo isolation, origin guards, validation, idempotency, recovery, adapter checks |
| Production build | `npm run build` | **Pass** (45 modules, `dist/assets/index-C-MTSeyH.js` `381.66 kB` / `130.42 kB` Vite gzip) | `dist/` |
| Asset budget check | `node tests/tools/asset-budget.mjs` | **Pass** (`129,187` gzip bytes <= `250,000` budget) | [assets.json](../artifacts/production/performance/assets.json) |
| Full 9-viewport browser suite | `npm run test:browser` | **Pass** (53 passed, 37 viewport-scoped skips, 0 failed in `7.8 m`) | [summary.json](../artifacts/production/summary.json) |
| 200% zoom reflow | `tests/e2e/reflow.spec.ts` (`720×450`, DPR 2) | **Pass** (`documentWidth: 720`, `headingProblems: []`, `headerOverlap: false`) | [measurements.json](../artifacts/production/reflow/measurements.json) |
| Lab performance profile | `node tests/tools/performance.mjs` | **Pass** (3 cold runs on `http://127.0.0.1:4174`) | [measurements.json](../artifacts/production/performance/measurements.json) |

---

## 2. Nine-Viewport Coverage & Accessibility Audit

All 9 viewports specified in [01_MASTER_SHARED_REQUIREMENTS.md](../../01_MASTER_SHARED_REQUIREMENTS.md) passed with `0` horizontal overflow (`documentWidth === viewportWidth`), `0` out-of-bounds headings, `0` header collisions, `0` uncaught page errors, `0` unauthorized external requests, `54` verified sourced copy checks, `9` verified portfolio links & thumbnails, and `0` axe-core `4.14.1` violations on both `/` and `/enquire/`.

| Viewport | `documentWidth` | Home Axe Violations | Enquiry Axe Violations | Artifacts |
| --- | ---: | ---: | ---: | --- |
| `1920 × 1080` | 1920 | 0 | 0 | [hero](../artifacts/production/1920x1080/hero.png) · [home](../artifacts/production/1920x1080/home.png) · [enquiry](../artifacts/production/1920x1080/enquiry.png) |
| `1440 × 900` | 1440 | 0 | 0 | [hero](../artifacts/production/1440x900/hero.png) · [home](../artifacts/production/1440x900/home.png) · [brands](../artifacts/production/1440x900/brands.png) · [enquiry](../artifacts/production/1440x900/enquiry.png) |
| `1366 × 768` | 1366 | 0 | 0 | [hero](../artifacts/production/1366x768/hero.png) · [home](../artifacts/production/1366x768/home.png) · [enquiry](../artifacts/production/1366x768/enquiry.png) |
| `1280 × 720` | 1280 | 0 | 0 | [hero](../artifacts/production/1280x720/hero.png) · [home](../artifacts/production/1280x720/home.png) · [enquiry](../artifacts/production/1280x720/enquiry.png) |
| `1024 × 768` | 1024 | 0 | 0 | [hero](../artifacts/production/1024x768/hero.png) · [home](../artifacts/production/1024x768/home.png) · [enquiry](../artifacts/production/1024x768/enquiry.png) |
| `768 × 1024` | 768 | 0 | 0 | [hero](../artifacts/production/768x1024/hero.png) · [home](../artifacts/production/768x1024/home.png) · [enquiry](../artifacts/production/768x1024/enquiry.png) |
| `430 × 932` | 430 | 0 | 0 | [hero](../artifacts/production/430x932/hero.png) · [home](../artifacts/production/430x932/home.png) · [enquiry](../artifacts/production/430x932/enquiry.png) |
| `390 × 844` | 390 | 0 | 0 | [hero](../artifacts/production/390x844/hero.png) · [home](../artifacts/production/390x844/home.png) · [brands](../artifacts/production/390x844/brands.png) · [enquiry](../artifacts/production/390x844/enquiry.png) |
| `360 × 800` | 360 | 0 | 0 | [hero](../artifacts/production/360x800/hero.png) · [home](../artifacts/production/360x800/home.png) · [enquiry](../artifacts/production/360x800/enquiry.png) |

---

## 3. Content Fidelity, Assets, and Demo Enquiry Verification

- **Original asset integrity:** Verified byte-for-byte against baseline sources in [original-assets.json](../artifacts/production/original-assets.json):
  - `public/assets/branding/hxm-mark.svg` (`1094` bytes, SHA-256 `40EA47C6F54EF2697F049851550E2C61D09CDDAE495D1801BA956DEDFA5893F7`)
  - `public/assets/founders/akhil-shaik.jpg` (`175303` bytes, `1000×1500`, SHA-256 `8EB9D14C3020A300E80A9704029E2AFD869DF0A7809ADBAF4DDD4D7E237A4BF2`)
  - `public/assets/founders/eshwar-bolegar.jpg` (`179253` bytes, `1000×1497`, SHA-256 `DDAAEFB7FB98D4B78AF37CB0A22955A88C8CDC71B40DCCBD957952914FB68C1C`)
- **Portfolio media & fallback:** All 9 portfolio items render their user-provided `https://hyperdrivexmedia.com/img/ig/...jpg` thumbnails with `naturalWidth` verified in [playground.spec.ts](../tests/e2e/playground.spec.ts) and [sections.spec.ts](../tests/e2e/sections.spec.ts), falling back cleanly to geometric print covers on image load failure.
- **Behind the lens showcase (`#brands`):** Renders all 11 verified brand names in a ruled 12-cell specimen grid alongside a `"Your brand next."` link to `/enquire/` and the 4 verified metrics bar, passing all contrast and layout checks across all 9 viewports.
- **Enquiry demo mode & error recovery (`tests/e2e/enquiry.spec.ts`):** Confirmed `/api/enquiry` returns `{ mode: 'demo' }`, invalid step submission focuses the first invalid control (`aria-invalid="true"`), Back preserves entered answers, simulated `503` shows accessible `role="alert"` and focuses it, retry reuses the same `Idempotency-Key`, and completion focuses the confirmation heading (`"You've completed the demo."`).
- **Keyboard, menu, and floating WhatsApp:** Confirmed skip link focuses `#main-content`, mobile menu opens/closes with `Escape` returning focus to toggle (`360x800` [menu-open](../artifacts/production/360x800/menu-open.png)), `430/390/360` nav links dismiss menu on navigation, and fixed WhatsApp link has no layout footprint and hides when overlapping reading text or active inputs.

---

## 4. Motion, Lifecycle, and Reduced Motion

- **Reduced motion (`tests/e2e/motion.spec.ts`):** Skips the `.playground-intro` curtain, holds the initial Script pose (`0`-byte pixel diff over `250 ms`), and switches cleanly across all five keyboard-selectable poses (`Show Script` … `Show Reach`).
- **Viewport & tab lifecycle (`tests/e2e/lifecycle.spec.ts`):** Confirmed the SVG timeline advances while in viewport, holds DOM state when scrolled offscreen to `#founders`, resumes on scroll back, holds on `document.hidden = true` `visibilitychange`, and resumes when visible.
- **Recordings & controlled clock:** Recorded complete loop + opening at `1440×900` ([1440x900.webm](../artifacts/production/recordings/1440x900.webm)) and `390×844` ([390x844.webm](../artifacts/production/recordings/390x844.webm)), plus controlled-clock captures at `0 / 500 / 1000 / 1800 ms`.

---

## 5. Lab Performance Measurements (vs. Field INP)

**Conditions:** Headless Chromium `160.0.8195.19`, cold isolated contexts, `390 × 844` DPR 1, `4×` CPU slowdown, `9 Mbps` down, `1.5 Mbps` up, `40 ms` RTT against local production `vite preview` (`http://127.0.0.1:4174`). *Note: Lab synthetic event durations are distinct from field INP (`CrUX`) and may sit near the `16 ms` Event Timing observer floor.*

| Metric | Run 1 (with CDP trace) | Run 2 | Run 3 | Median | Target |
| --- | ---: | ---: | ---: | ---: | --- |
| **LCP (`SPAN`)** | `1760 ms` | `2264 ms` | `1960 ms` | **`1960 ms`** | `<= 2500 ms` |
| **CLS** | `0` | `0` | `0` | **`0`** | `<= 0.1` |
| **Observed Interaction** | `80 ms` | `56 ms` | `128 ms` | **`80 ms`** | `<= 200 ms` |
| **Mean FPS** | `55.68` | `56.59` | `56.59` | **`56.59`** | `~60 fps` |
| **p95 Frame Interval** | `33.3 ms` | `16.8 ms` | `33.3 ms` | **`33.3 ms`** | `<= 25 ms` |
| **Initial JS (gzip)** | — | — | — | **`129,187 B`** | `<= 250,000 B` |

---

## 6. Outstanding Client Items (Not In Scope for Local Review)

1. Standalone vector brand marks and downloadable video masters if direct on-site video playback is later desired ([CLIENT_APPROVALS.md](../../documentation/content/CLIENT_APPROVALS.md)).
2. Production environment credentials (Google Sheets API, Resend, Turnstile/verification) and explicit release authorization prior to live enquiry delivery or deployment.
