# Quadra 12 — Release Notes v3.4

**Version:** `3.4` (`v3.4`)  
**Previous Version:** `3.3` (`v3.3`)  
**Release Date:** 25 December 2026  
**Platforms:** Web App · Installable Offline PWA (`quadra12-v3.4-*`) · Signed Android APK (`Quadra12-v3.4-Android.apk`, `versionCode = 3400 + GITHUB_RUN_NUMBER`)

---

## Highlights

### Zero-Flash Boot & Skeleton Loading Screen
- **Eliminated 1-Second Hero Text Flash:** Removed the duplicate static pre-rendered hero copy inside `index.html` (`<div id="root">`) that previously flashed outdated wording before React hydrated.
- **Theme-Aware Shimmer Skeleton (`#q12-boot-skeleton`):** Added a lightweight CSS skeleton loader mirroring the exact navbar, eyebrow, two-line heading, description lines, `"Open Subject Tracker"` CTA, `"Explore subjects"` row, 2×2 subject grid, and 4-column metrics row. Supports light parchment (`#F5F2EB`) and dark espresso (`#161412`) modes synchronously with `prefers-reduced-motion` support and smooth fade-out on React mount (1.8s fallback timeout prevents sticking).
- **Cache Eviction (`src/sw.js`):** Bumped service worker cache prefix to `quadra12-v3.4-` so returning users automatically purge old `quadra12-v3.3-*` caches.

### WCAG AA Contrast & Countdown Copy
- Kept `ScrollRevealBand` at full opacity (`opacity: 1`) while retaining smooth `scale` and `y` scroll-linked motion so `"View 2027 Date Sheet"`, `"Exam Countdown Active"`, `"0/8 Completed"`, and `"CBSE 2027 Sync"` pass WCAG AA contrast cleanly.
- Darkened light-mode `--q12-ink-muted` from `#787066` to `#686157` (≥5.23:1 on parchment cards and controls).
- Renamed *"Crunch Window Active"* to **"Exam Countdown Active"** in `BoardCountdownClock.tsx`.

### Layout & Hierarchy Fixes
- **Flush 2×2 Hero Subject Grid:** Aligned Chemistry flush with Physics and Mathematics flush with Biology by replacing alternating column scroll offsets with a uniform transform.
- **Overview Stage Summary Bars:** Replaced checkbox-styled buttons on Overview subject cards (`Lecture done`, `Practice done`, `NCERT done`, `PYQ done`) with compact summary metric badges and mini progress bars.
- **Task Priority Buttons:** Swapped button emphasis so **Update Chapters** uses the solid dark primary fill and **Exam Hall** uses the secondary outlined style.

### Unified Copy & Version Sync
- Updated hero and Examination Hall body copy, metadata, JSON-LD, PWA manifest, `llms.txt`, Terms, Help Desk, Interactive Tour, Author Review Panel, Achievements, and evaluator messages to replace *"human-approved"* with **"teacher-verified"** terminology.
- Bumped version across `package.json`, `src/constants/version.ts`, `server.ts`, `index.html`, `src/sw.js`, `scripts/configure-android.mjs`, `.github/workflows/android-release.yml`, `.github/workflows/deploy.yml`, `README.md`, `RELEASE.md`, `public/llms.txt`, and `public/llms-full.txt`.
