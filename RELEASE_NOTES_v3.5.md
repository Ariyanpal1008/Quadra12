# Quadra 12 v3.5 Release Notes

**Release Tag:** `v3.5`  
**Service Worker Cache:** `quadra12-v3.5-*` (147 precached entries)  
**Android APK:** `Quadra12-v3.5-Android.apk` (`versionCode = 3500 + GITHUB_RUN_NUMBER`, `versionName = "3.5"`)

---

## Highlights

### 1. Version Sync (`v3.5`) & UI Rename ("Overview" → "Dashboard")
- Updated version metadata across `package.json`, `src/constants/version.ts`, `src/sw.js`, `server.ts` (`/api/health`), `scripts/configure-android.mjs`, `.github/workflows/android-release.yml`, `.github/workflows/deploy.yml`, `index.html`, `public/llms.txt`, `public/llms-full.txt`, `README.md`, and `RELEASE.md`.
- Renamed visible **"Overview"** labels to **"Dashboard"** while retaining `#overview` as a backward-compatible alias alongside `#dashboard`.
- Preserved all existing `localStorage` keys (`pcmb_desk_theme_v1`, `v3Storage.ts` student-isolated keys, and v2→v3 migrations).

### 2. Safe Dead-Code Cleanup
- **Confirmed Unused & Removed:** `src/utils/examStorage.ts` (zero imports across codebase; legacy pre-v3 photo-grading helper replaced by `src/utils/v3Storage.ts`).
- **Suspected Unused (Kept for Manual Review):** `@capacitor/android`, `@capacitor/cli`, `@firebase/eslint-plugin-security-rules`, `@types/qrcode`, `@types/three`, and `dotenv` in `package.json` — retained because they are CLI, build, typing, or server tooling packages rather than unused runtime code.

### 3. Lazy Loading & Bundle Optimization
- Added `ChunkErrorBoundary.tsx` for offline-safe retry/reload handling.
- Lazy-loaded routes, sub-views, modals (`SubjectTrackerSection`, `LabHubSection`, `LabWorkbench`, `ExamHallSection`, `HackersPlaylistSection`, `ArchiveExamView`, `OmrExamView`, `PracticeModeView`, `ExamResultView`, `ExamPdfModal`, `A4StudySheetModal`, `SettingsModal`, `HelpDeskModal`, `AchievementsModal`, `TermsModal`, `ThreeLabModal`) and heavy libraries (`html2canvas-pro`, `jspdf`, `firebase/firestore`, `qrcode`, `jsqr`).
- Added `build.rollupOptions.output.manualChunks` in `vite.config.ts`.
- **Initial Bundle Benchmark (`dist/assets/index-*.js`):**
  - **Before:** `4,833.46 kB` raw │ `1,345.87 kB` gzip
  - **After:** `699.86 kB` raw │ `189.25 kB` gzip (**−85.5% raw / −85.9% gzip**)

### 4. Printable A4 Handwritten Formula & Derivation Sheets
- Built `src/components/A4StudySheetModal.tsx` (portaled to `document.body`, `z-[90]`) with warm light `#FFFEFA` margin-ruled paper and `#1B1F2A` ink (independent of Dark Mode), **Formula Sheet** and **Derivation Sheet** tabs, double-bordered final results, explicit CBSE step-marking tables summing to 2M/3M/5M, Print A4 Sheet, and Download A4 PDF export.

### 5. CBSE-Identical 2026–27 SQP Archive & Missing Diagrams/Graphs
- Added **20 print-safe inline SVG diagrams/graphs** in `src/data/diagrams/v35ExtraDiagrams.ts` registered in `src/data/v3Diagrams.ts`.
- Synced **ArchiveExamView** and **ExamPdfModal** 1:1 with live **Paper Audit Summary**, centered CBSE **`— OR —`** dividers, balanced inline SVGs, and complete dual-option step-marking solutions (Option a + Option b).
- Verified **0 `OR` on 1M & 4M** across all four subjects:

| Subject | Total Qs | Marks | 1M (OR) | 2M (OR) | 3M (OR) | 4M (OR) | 5M (OR) | Total OR | Visuals (Diag / Graph) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Physics (042) | 33 | 70 | 16 (0) | 5 (1) | 7 (2) | 2 (0) | 3 (3) | **6** | 9 / 2 |
| Chemistry (043) | 33 | 70 | 16 (0) | 5 (1) | 7 (2) | 2 (0) | 3 (3) | **6** | 5 / 4 |
| Biology (044) | 33 | 70 | 16 (0) | 5 (1) | 7 (2) | 2 (0) | 3 (3) | **6** | 8 / 3 |
| Maths (041) | 38 | 80 | 20 (0) | 5 (2) | 6 (3) | 3 (0)* | 4 (2)* | **7** | 3 / 4 |

*\*In Mathematics (041), Section D carries 5M long questions and Section E carries 4M case-based questions.*

- **720-Q Practice Mode:** `720` strictly MCQ questions, **`0` `OR`**, **`62` questions with inline SVGs** (`+15` newly added).
- **Timed OMR Papers:** All `8` published papers (`192` slots, `18` visual refs) intact with teacher-verified answer keys untouched.
- Fixed remaining `"Human-Verified Official Marking Scheme"` wording in `ExamPdfModal.tsx` to **"Teacher-Verified Official Marking Scheme"**.
