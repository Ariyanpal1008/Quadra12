# Quadra 12 (v3.2) — 3D Interactive PCMB Virtual Lab (50 NCERT Simulations) & Search-Indexed Workspace

**Tag:** `v3.2`  
**Release Title:** `Quadra 12 v3.2 — 50 Interactive 3D PCMB Virtual Lab Simulations, 3D Study Studio & Search-Indexed Workspace`

---

## What's New in v3.2

### 1. Interactive 3D WebGL Science & Mathematics Virtual Lab (`Interactive Lab` — All 50 NCERT Chapters)
* **50 Live 3D Simulations Across PCMB:** Every CBSE Class 12 NCERT chapter — **14 Physics**, **10 Chemistry**, **13 Biology**, and **13 Mathematics** — ships with an offline-ready Three.js WebGL interactive simulator (`src/data/simulations/` + `Quadra3DCanvas.tsx` + `LabWorkbench.tsx`).
* **Polished WebGL Apparatus & Live Curves (`SimDataChart`):** Domain-specific 3D canvases (`PhysicsLabCanvas`, `ChemistryLabCanvas`, `BiologyLabCanvas`, `MathsLabCanvas`) with 4-point PBR studio lighting, damped `OrbitControls`, drag-physics interaction, expandable full-viewport mode, HiDPI HUD labels, and WebGL context recovery.
* **Refined Explore Hub & 3D Models Studio (`LabHubSection.tsx` + `ThreeLabModal.tsx`):** Responsive Explore Hub cards with active selection highlighting and smooth scroll-to-catalogue navigation, paired with the upgraded 3D Study Studio featuring a unified collapsible bottom dock, raycast tap-to-inspect components, explode slider, and keyboard shortcuts (`1–5`, `H`, `R`, `Space`, `Esc`).
* **Dual Variable Controls & Safe Validation:** Every parameter exposes both a smooth range slider and a manual decimal numeric box that preserves invalid raw keystrokes without silent mutation while guarding against division by zero, negative lengths/concentrations, or out-of-domain inputs.
* **Experiment Workflow Tools:** Live substituted formula bar, **Repeat & Log Trial** comparison table, guided step presets, 3-question Knowledge Check quizzes persisted per active student (`quadra12_v3_lab_progress_v1`), Study Library quick links, and related simulation discovery.

### 2. Search-Engine-Indexed Static HTML Routes (`scripts/generate-seo-pages.ts`)
* **Pre-Rendered Static URLs on GitHub Pages:** Post-build SEO generator outputs crawlable static HTML with unique `<title>`, `<meta name="description">`, canonical tags, OpenGraph metadata, and Schema.org `LearningResource` + `BreadcrumbList` structured data for `/lab/`, `/physics/`, `/chemistry/`, `/biology/`, `/mathematics/`, and all **50 individual `/<subject>/<chapter>/<simulation>/` URLs**.
* **Updated `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`:** Indexes all 58 URLs cleanly for Google Search, Bing, and AI educational crawlers while maintaining depth-prefixed relative asset URLs (`../`) and zero bloat in the Workbox PWA precache.

### 3. Complete PCMB Study Workspace (`v3.2` Alignment)
* **Overview Countdown, 12th Hackers Landscape Lock & Examination Hall:** Retains the Official CBSE 2027 Date Sheet Chronometer, `fs=0` forced landscape full-screen playback in 12th Hackers, **4 Study Libraries**, **720 Verified Questions**, Human-Approved Deterministic OMR Hall, offline local A4 PDFs, and multi-student profile isolation alongside untouched legacy `v2.6.2` keys.
* **Web, Offline PWA & Signed Android APK:** Updated Workbox SW (`quadra12-v3.2-*`), Express `GET /api/health` (`version: '3.2'`), and permanent Android keystore signing (`versionCode = 3200 + GITHUB_RUN_NUMBER`, `Quadra12-v3.2-Android.apk`).

---

**Full Release Notes:** See [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md) *(Earlier [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md) and [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md) preserved)*  
**Live Web & Offline PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Free Signed Android APK Download:** [GitHub Releases](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.2)  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
