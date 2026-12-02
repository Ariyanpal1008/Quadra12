# Quadra 12 v3.2 Release Notes — 50 Interactive 3D PCMB Virtual Lab Simulations & Google-Indexed Simulation Pages

**Release Tag:** `v3.2`  
**Release Date:** December 2026  
**Live URL:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Lab URL:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Android APK:** `Quadra12-v3.2-Android.apk` *(Permanently signed, `versionCode = 3200 + GITHUB_RUN_NUMBER`)*  
**Budget / Pricing:** `$0` Free Web App · `$0` Installable Offline PWA · `$0` Signed Android APK  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`

---

## Highlights in v3.2

1. **50 Offline 3D Interactive Simulations (`src/data/simulations/` + Three.js WebGL)**
   - Covers every single Class 12 CBSE NCERT chapter across Physics (14), Chemistry (10), Biology (13), and Mathematics (13) with 1:1 chapter mapping to `SUBJECTS`.
   - Upgraded Three.js WebGL simulation engines (`Quadra3DCanvas.tsx`, `threeHelpers.ts`, `PhysicsLabCanvas.tsx`, `ChemistryLabCanvas.tsx`, `BiologyLabCanvas.tsx`, `MathsLabCanvas.tsx`) featuring 4-point PBR lighting, damped `OrbitControls`, expandable full-viewport inspection, HiDPI HUD labels, WebGL context recovery, and real-time `SimDataChart` response plots.
   - Refined **Explore Hub** (`LabHubSection.tsx`) with active subject card highlights, smooth scroll-to-catalogue transitions, and direct access to the **3D Models Studio** (`ThreeLabModal.tsx`) with a unified collapsible dock, raycast tap-to-inspect components, explode slider, and keyboard shortcuts.
   - Synchronized range sliders and manual decimal numeric inputs with explicit validation for negative, zero/division-by-zero, and out-of-range states, plus live formula readout, **Repeat & Log Trial** tables, guided presets, 3-question per-chapter quizzes (`quadra12_v3_lab_progress_v1`), and Study Library drawers.

2. **Pre-Rendered Search-Engine-Indexed URLs (`scripts/generate-seo-pages.ts`)**
   - Generates static crawlable HTML files at `dist/lab/index.html`, `/physics/`, `/chemistry/`, `/biology/`, `/mathematics/`, and all 50 `/<subject>/<chapter>/<simulation>/` routes with depth-corrected `../` asset links.
   - Unique per-route `<title>`, `<meta name="description">`, `<link rel="canonical">`, OpenGraph/Twitter tags, Schema.org `LearningResource` + `BreadcrumbList` + `WebPage` JSON-LD, and full 58-URL `sitemap.xml` + `robots.txt` + `llms.txt` + `llms-full.txt`.

3. **Release & Runtime Alignment (`v3.2`)**
   - Unified across `APP_VERSION` (`3.2`), `package.json`, `index.html`, `server.ts`, `src/sw.js` (`quadra12-v3.2-*`), `scripts/configure-android.mjs` (`3200 + runNumber`), `.github/workflows/android-release.yml`, and `.github/workflows/deploy.yml`.
   - Zero paid APIs or external AI keys; deterministic offline execution across web, PWA, and Android.
