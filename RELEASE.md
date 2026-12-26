# Quadra 12 (v3.5) — Performance Code-Splitting, A4 Handwritten Sheets & CBSE-Identical SQP Archive

**Tag:** `v3.5`  
**Release Title:** `Quadra 12 v3.5 — Dashboard, Lazy Loading, A4 Formula & Derivation Sheets, and CBSE-Identical 2026–27 SQP Archive`

---

## What's New in v3.5

### 1. Version Bump (`v3.5`) & Dashboard Rename
* Synchronized `APP_VERSION` (`3.5`), `package.json`, `src/sw.js` (`quadra12-v3.5-*`), `server.ts` `/api/health` (`version: '3.5'`), `index.html`, `public/llms.txt`, `public/llms-full.txt`, CI workflows, and Android Gradle config (`versionCode = 3500 + GITHUB_RUN_NUMBER`, `versionName "3.5"`, `Quadra12-v3.5-Android.apk`).
* Renamed visible UI label **"Overview"** → **"Dashboard"** while keeping `#overview` working as a hash alias alongside `#dashboard`.
* All existing `localStorage` keys and multi-student profile isolation remain untouched.

### 2. Safe Dead-Code Cleanup & Lazy Code Splitting
* Removed confirmed-unused legacy file `src/utils/examStorage.ts` (zero imports across codebase; superseded by `src/utils/v3Storage.ts`). All CLI/build/typing dependencies in `package.json` were preserved.
* Lazy-loaded routes, sub-views, modals, and heavy libraries (`jspdf`, `html2canvas-pro`, `firebase/firestore`, `qrcode`, `jsqr`) with `ChunkErrorBoundary` offline retry protection and existing layout-matched skeletons.
* **Initial JS Bundle (`dist/assets/index-*.js`):** Dropped from **`4,833.46 kB` (`1,345.87 kB` gzip)** → **`699.86 kB` (`189.25 kB` gzip)** (**−85.5% raw / −85.9% gzip**).

### 3. Printable A4 Handwritten Formula & Derivation Sheets
* Added `A4StudySheetModal.tsx` with light margin-ruled `#FFFEFA` paper and dark `#1B1F2A` ink (even in Dark Mode), toggleable **Formula Sheet** and **Derivation Sheet** tabs, **CBSE Step-Marking Breakdown tables** summing to 2M/3M/5M, double-bordered final answer boxes, Print A4 Sheet, and Download A4 PDF export.

### 4. CBSE-Identical 2026–27 SQP Archive & Missing Visuals
* Added **20 print-safe inline SVG diagrams/graphs** (`src/data/diagrams/v35ExtraDiagrams.ts`) registered in `src/data/v3Diagrams.ts`.
* Upgraded all 4 subjects in the **2026–27 SQP Archive** with **25 internal `OR` choices strictly on 2M, 3M, and 5M** (0 `OR` on 1M & 4M), full dual-option step-marking solutions, live **Paper Audit Summary**, and **1:1 sync with Question Paper & Marking Scheme A4 PDFs**.
* Attached **15 missing inline SVG references** inside the **720-Q Practice Bank** (`720` MCQs, `0` `OR`, `62` visual questions) and propagated automatically to the **8 published Timed OMR papers** (`18` visual slots, teacher-verified keys untouched).

---

**Full Release Notes:** See [`RELEASE_NOTES_v3.5.md`](RELEASE_NOTES_v3.5.md) *(Earlier [`RELEASE_NOTES_v3.4.md`](RELEASE_NOTES_v3.4.md), [`RELEASE_NOTES_v3.3.md`](RELEASE_NOTES_v3.3.md), [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md), [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), and [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md) preserved)*  
**Live Web & Offline PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Free Signed Android APK Download:** [GitHub Releases](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.5)  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
