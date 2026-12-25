# Quadra 12 (v3.4) — Zero-Flash Skeleton Loader, WCAG Contrast & Unified Launch

**Tag:** `v3.4`  
**Release Title:** `Quadra 12 v3.4 — Zero-Flash Skeleton Loader, WCAG Contrast, Layout Polish & Copy Alignment`

---

## What's New in v3.4

### 1. Zero-Flash Boot Skeleton & Eliminated Duplicate Hero Copy
* **Root Cause Removed (`index.html`):** Removed the stale pre-rendered static hero HTML inside `<div id="root">` that briefly flashed outdated wording on initial load before React hydrated.
* **Warm Heritage Shimmer Skeleton Loader (`#q12-boot-skeleton`):** Added a lightweight CSS-only skeleton matching the exact navbar, eyebrow, 2-line display heading, description lines, `"Open Subject Tracker"` CTA, `"Explore subjects"` row, 2×2 subject grid, and 4-metric bar in both **light parchment** (`#F5F2EB`) and **dark espresso** (`#161412`) modes. Fades out smoothly on React's first animation frame with a 1.8s safety guard so it can never get stuck.
* **Service Worker Cache Bump (`src/sw.js`):** Bumped `CACHE_NAME` to `quadra12-v3.4-*` so returning visitors automatically evict older cached builds.

### 2. WCAG AA Color Contrast & Countdown Clarity
* **Full-Contrast Scroll Reveal (`src/components/FluidPrimitives.tsx`):** Removed translucent `opacity: 0.62` starting fade from `ScrollRevealBand` so `"View 2027 Date Sheet"`, `"Exam Countdown Active"`, `"0/8 Completed"`, and `"CBSE 2027 Sync"` stay crisp and readable above 4.5:1 while retaining smooth `scale` and `y` motion.
* **Darkened Muted Ink Token (`src/index.css`):** Updated light-mode `--q12-ink-muted` from `#787066` to `#686157` (≥5.23:1 on all parchment surfaces).
* **Clearer Status Label (`src/components/BoardCountdownClock.tsx`):** Replaced *"Crunch Window Active"* with **"Exam Countdown Active"**.

### 3. Hero Grid Alignment, Subject Card Metrics & Action Hierarchy
* **Flush 2×2 Hero Grid (`src/App.tsx`):** Replaced alternating left/right column scroll offsets with uniform vertical parallax so **Physics & Chemistry** and **Biology & Mathematics** align flush horizontally.
* **Clear Summary Metrics:** Converted Overview subject stage checkboxes (`Lecture done`, `Practice done`, `NCERT done`, `PYQ done`) into compact read-only progress-bar summary cards (bulk toggles remain available inside Subject Tracker).
* **Inverted Task Priority:** Styled **Update Chapters** with the solid dark primary button fill and switched **Exam Hall** to the secondary outlined style.

### 4. Unified Teacher-Verified Copy Across App & Metadata
* Replaced *"human-approved"* wording across `src/App.tsx`, `index.html` metadata/JSON-LD, `vite.config.ts`, `public/llms.txt`, `ExamHallSection.tsx`, `HelpDeskModal.tsx`, `TermsModal.tsx`, `InteractiveTourTab.tsx`, `AuthorReviewPanel.tsx`, `achievements.ts`, and `examEvaluator.ts` with **"teacher-verified"** terminology.
* Synchronized `APP_VERSION` (`3.4`), `package.json`, `src/sw.js` (`quadra12-v3.4-*`), `server.ts` `/api/health` (`version: '3.4'`), and Android Gradle config (`versionCode = 3400 + GITHUB_RUN_NUMBER`, `versionName "3.4"`, `Quadra12-v3.4-Android.apk`).

---

**Full Release Notes:** See [`RELEASE_NOTES_v3.4.md`](RELEASE_NOTES_v3.4.md) *(Earlier [`RELEASE_NOTES_v3.3.md`](RELEASE_NOTES_v3.3.md), [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md), [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), and [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md) preserved)*  
**Live Web & Offline PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Free Signed Android APK Download:** [GitHub Releases](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.4)  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
