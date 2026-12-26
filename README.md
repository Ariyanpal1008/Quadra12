# Quadra 12 (v3.5)

[![Release](https://img.shields.io/badge/Release-v3.5-A64B33.svg?style=flat-square)](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.5)
[![Platforms](https://img.shields.io/badge/Platforms-Web%20%7C%20Offline%20PWA%20%7C%20Android%20APK%20(Free)-A64B33.svg?style=flat-square)](#installable-offline-pwa--signed-android-apk-0)
[![Interactive Lab](https://img.shields.io/badge/Virtual%20Lab-50%20Interactive%20PCMB%20Simulations-3D6B4F.svg?style=flat-square)](https://ariyanpal1008.github.io/Quadra12/lab/)
[![Framework](https://img.shields.io/badge/Stack-React%2019%20%7C%20Vite%208%20%7C%20Tailwind%20v4-emerald.svg?style=flat-square)](#tech-stack)

> **Quadra 12 v3.5 Release:** Cuts the initial JavaScript bundle by **~85.5% raw / ~85.9% gzip** via route, modal, and heavy-library lazy loading (`4,833.46 kB → 699.86 kB`), renames **Overview** → **Dashboard** (`#overview` alias preserved), adds printable A4 handwritten-style **Formula & Derivation Sheets** with CBSE step marking, upgrades the **CBSE-Identical 2026–27 SQP Archive** with **25 internal `OR` choices (2M/3M/5M only)** synced 1:1 with printable A4 PDFs, adds **20 new print-safe inline SVG diagrams/graphs** across SQP Archive, 720-Q Practice Mode, and Timed OMR, and bumps offline PWA cache to `quadra12-v3.5-*` and Signed Android APK to `Quadra12-v3.5-Android.apk`.

- **Current Version:** `v3.5`
- **Live Web & PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/) *(Installable offline on Android, iOS/iPadOS, Windows & macOS)*
- **Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/) *(50 free offline 3D PCMB simulations)*
- **Free Signed Android `.apk` Download:** [GitHub Releases (`Quadra12-v3.5-Android.apk`)](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.5) *(100% Free — `$0`)*
- **GitHub Repository:** [https://github.com/Ariyanpal1008/Quadra12](https://github.com/Ariyanpal1008/Quadra12)
- **Release Notes:** [`RELEASE_NOTES_v3.5.md`](RELEASE_NOTES_v3.5.md) *(Earlier: [`RELEASE_NOTES_v3.4.md`](RELEASE_NOTES_v3.4.md), [`RELEASE_NOTES_v3.3.md`](RELEASE_NOTES_v3.3.md), [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md), [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md))*
- **Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
- **Copyright:** © 2026 Quadra 12 · Creator: AriYan Pal (Keśava Dāsa)

---

## Official CBSE Class 12 Board Exam 2027 Date Sheet (Synced on Dashboard)

The **Dashboard** countdown clock (`BoardCountdownClock.tsx` backed by `src/data/cbseDateSheet2027.ts`) ticks live in **IST (`UTC+05:30`)**, automatically advances to the next subject once each exam ends, displays a dedicated **`View 2027 Date Sheet`** modal with live `"X Days Left"`, `"Exam Today"`, and green `"✓ Completed"` (dimmed + strikethrough) badges, and hides cleanly (`display: none`) after **9 April 2027 at 01:30 PM IST**. *(Examination Hall remains strictly dedicated to internal Quadra 12 practice exams.)*

| # | Subject | Subject Code | Official Exam Date | IST Timing |
| :---: | :--- | :---: | :--- | :--- |
| 1 | **Physics** | `042` | Tuesday, 16 February 2027 | `10:30 AM – 01:30 PM IST` |
| 2 | **Physical Education** | `048` | Thursday, 18 February 2027 | `10:30 AM – 01:30 PM IST` |
| 3 | **Fine Arts** *(Painting, Graphics, Sculpture, Applied Art)* | `049 / 050 / 051 / 052` | Wednesday, 24 February 2027 | `10:30 AM – 12:30 PM IST` |
| 4 | **Chemistry** | `043` | Saturday, 27 February 2027 | `10:30 AM – 01:30 PM IST` |
| 5 | **Mathematics / Applied Mathematics** | `041 / 241` | Tuesday, 9 March 2027 | `10:30 AM – 01:30 PM IST` |
| 6 | **Biology** | `044` | Thursday, 25 March 2027 | `10:30 AM – 01:30 PM IST` |
| 7 | **Computer Science** | `083` | Wednesday, 31 March 2027 | `10:30 AM – 01:30 PM IST` |
| 8 | **Web Application** | `803` | Friday, 9 April 2027 | `10:30 AM – 01:30 PM IST` |

---

## Visual Showcase

| Dashboard: CBSE 2027 Date Sheet Clock & PCMB Cards | Subject Tracker & A4 Formula / Derivation Sheets |
| :---: | :---: |
| [![Quadra 12 v3.5 Dashboard, PCMB Cards and Split-Flap Countdown Clock](public/assets/showcase/dashboard-v35.svg)](https://ariyanpal1008.github.io/Quadra12/) | [![Quadra 12 v3.5 Subject Tracker and Printable A4 Formula & Derivation Sheet](public/assets/showcase/tracker-a4-v35.svg)](https://ariyanpal1008.github.io/Quadra12/) |
| **Dashboard**, **2×2 PCMB Diagram Cards**, frosted glass header/menu, & **CBSE 2027 IST Chronometer**. | **50 NCERT Chapters × 4 Checkpoints**, **Study Libraries**, & printable **A4 handwritten-style sheets**. |

| Examination Hall: 2026–27 SQP Archive & Internal OR | Virtual Lab & 12th Hackers Lecture Playlists |
| :---: | :---: |
| [![Quadra 12 v3.5 Examination Hall CBSE 2026–27 SQP Archive with OR choices](public/assets/showcase/exam-sqp-v35.svg)](https://ariyanpal1008.github.io/Quadra12/) | [![Quadra 12 v3.5 Virtual Lab and 12th Hackers Lecture Playlists](public/assets/showcase/hackers-lab-v35.svg)](https://ariyanpal1008.github.io/Quadra12/) |
| **25 Internal `OR` Pairs (2M/3M/5M)**, **8 Timed OMR Papers**, **720 Practice MCQs**, & **1:1 A4 PDFs**. | **50 Interactive Simulations**, **3D Models Studio**, & **50 Synced Lectures** (`Watch Lecture`). |

---

## What's New in Quadra 12 v3.5

### 1. Performance, Dashboard Rename & Code Splitting (`v3.5`)
- **Route, Modal & Heavy-Library Lazy Loading:** Split `SubjectTrackerSection`, `LabHubSection`, `LabWorkbench`, `ExamHallSection`, `HackersPlaylistSection`, `ArchiveExamView`, `OmrExamView`, `PracticeModeView`, `ExamResultView`, `ExamPdfModal`, `A4StudySheetModal`, `SettingsModal`, `HelpDeskModal`, `AchievementsModal`, `TermsModal`, `ThreeLabModal`, plus dynamic imports for `jspdf`, `html2canvas-pro`, `firebase/firestore`, `qrcode`, and `jsqr` with `ChunkErrorBoundary` retry protection. Initial `index.js` dropped from **`4,833.46 kB` (`1,345.87 kB` gzip)** to **`699.86 kB` (`189.25 kB` gzip)**.
- **Dashboard Navigation Rename:** Renamed **"Overview"** → **"Dashboard"** across navigation and docs while keeping `#overview` working as an alias alongside `#dashboard`.
- **Safe Dead-Code Cleanup:** Audited imports and removed unused legacy `src/utils/examStorage.ts` while retaining all build/CLI tooling dependencies safely.

### 2. Printable A4 Handwritten Formula & Derivation Sheets (`v3.5`)
- **Notebook-Styled Light Paper (`A4StudySheetModal.tsx`):** Margin-ruled `#FFFEFA` A4 paper with dark ink `#1B1F2A` (readable even in Dark Mode), toggleable **Formula Sheet** (concise) and **Derivation Sheet** (elaborate with **CBSE step-marking breakdown** summing cleanly to 2M/3M/5M and double-bordered final results), supporting direct Print and offline A4 PDF export.

### 3. CBSE-Identical 2026–27 SQP Archive & Visual Upgrades (`v3.5`)
- **Board-Exact Internal `OR` Choices:** **25 internal `OR` pairs** strictly on **2M, 3M, and 5M** questions (0 `OR` on 1M & 4M) with complete step-marking solutions for **both** Option (a) and Option (b), live **Paper Audit Summary**, and **1:1 sync with Question Paper & Marking Scheme A4 PDFs**.
- **20 New Print-Safe Inline SVG Diagrams & Graphs:** Added across SQP Archive, **720-Q Practice Mode** (`720` strictly MCQ, `0` `OR`, `62` with inline SVGs), and **Timed OMR** (all `8` published papers intact with `18` visual slots and untouched answer keys).
- **Final Polish (`v3.5`):** Restored crisp frosted glass (`blur(18px) saturate(1.4)`) on the mobile menu drawer, sticky header, Liquid Glass tab tracks, and modal backdrops; hardened tab/pill/border overflow containment across narrow foldables to desktop; refined Settings, Help Desk, and Terms copy; and replaced legacy `v2.5` showcase previews with crisp `v3.5` vector cards.

### 4. Earlier Highlight: Zero-Flash Boot Skeleton, Contrast & Copy Polish (`v3.4`)
- **Theme-Aware Skeleton Loading Screen (`index.html`):** Lightweight CSS shimmer skeleton matching the exact navbar, hero card, 2×2 subject grid, and metrics row in both light parchment (`#F5F2EB`) and dark espresso (`#161412`) modes — smoothly fading out on React mount with zero 1-second flash.
- **WCAG AA Contrast & Countdown Clarity:** Full-opacity `ScrollRevealBand`, darkened light-mode `--q12-ink-muted` (`#686157`), **"Exam Countdown Active"** wording, flush hero 2×2 subject cards, compact progress-bar stage summaries, and unified **"teacher-verified"** terminology.

### 2. Scroll-Driven Motion & Cleaner Interface (`v3.3`)
- **Scroll-Linked Animations (`src/components/FluidPrimitives.tsx`):** Added `ScrollParallaxBackdrop`, `ScrollParallaxMedia`, `ScrollHeadlineScrub`, `ScrollStaggerCard`, and upgraded `ScrollRevealBand` using `useScroll` + `useSpring` + `useTransform` with automatic `useReducedMotion` accessibility fallback across Overview, Interactive Lab, and Examination Hall.
- **Quiet Version Presentation:** Cleaned repetitive version strings out of headers, footers, modals, and A4 PDFs while keeping unified Installed vs. Latest Release comparison in **Settings → About & Updates**.

### 2. Universal Navigation History & Android Hardware Back Control (`v3.2.1`)
- **Hash-Synchronized Navigation (`src/hooks/useNavigationHistory.ts`):** Maps `Overview`, `Subject Tracker`, `Interactive Lab`, `Examination Hall`, and `12th Hackers` to `#overview`, `#tracker`, `#lab`, `#exam`, and `#hackers` with nested hashes for simulations (`#lab/<id>`), tracker subjects/drawers (`#tracker/<subject>`), exams/results (`#exam/<id>`), video players (`#hackers/<id>`), and modals.
- **Strict Back-Navigation Priority Order:** Browser Back (`popstate`) and Android hardware Back (`@capacitor/app`) first close any open modal/drawer/video player/active simulation, then step back from inner tabs to `#overview`, and require pressing Back twice within 2 seconds (`"Press back again to exit"`) on `Overview` before calling `CapacitorApp.exitApp()`.
- **Visual Consistency & Polish:** Full-site Warm Heritage parchment & espresso surface parity, seamless edge-to-edge subject plates, and clean instant heading typography.

### 3. Interactive 3D WebGL Science & Mathematics Virtual Lab (All 50 NCERT Chapters)
- **Complete Class 12 PCMB Coverage (`src/data/simulations/`):** 14 Physics, 10 Chemistry, 13 Biology, and 13 Mathematics interactive 3D simulations mapped 1:1 to every chapter in `SubjectTrackerSection`.
- **Three.js 3D Simulation Engines + Live Curves (`Quadra3DCanvas.tsx` + `LabWorkbench.tsx` + `SimDataChart.tsx`):** High-polish WebGL engines (`PhysicsLabCanvas`, `ChemistryLabCanvas`, `BiologyLabCanvas`, `MathsLabCanvas`) with 4-point PBR studio lighting, damped `OrbitControls`, expandable full-viewport inspection, HiDPI HUD labels, and automatic WebGL context recovery paired with smooth range sliders, manual decimal `<input type="text">` controls preserving raw keystrokes, domain/zero/negative guards, live formula substitution, repeatable trial logging, guided steps, and 3-question concept quizzes (`quadra12_v3_lab_progress_v1`).
- **Refined Explore Hub & 3D Models Studio (`LabHubSection.tsx` + `ThreeLabModal.tsx`):** Instant tap-and-scroll Explore Hub filtering with active subject cards, direct `"Open 3D Models Studio"` launcher, unified collapsible dock, raycast tap-to-inspect 3D parts (Galvanometer, `[ML₆]` Octahedral Complex, DNA Helix, 3D Skew Lines & Conic Section, Emerald Mastery Trophy), explode slider, and keyboard shortcuts (`1–5`, `H`, `R`, `Space`, `Esc`).
- **Search-Engine-Indexed Static Pages (`scripts/generate-seo-pages.ts`):** Pre-renders `dist/lab/index.html`, `/physics/`, `/chemistry/`, `/biology/`, `/mathematics/`, and all 50 `/<subject>/<chapter>/<simulation>/` URLs with Schema.org `LearningResource` + `BreadcrumbList` JSON-LD, depth-prefixed relative assets, and 58-URL `sitemap.xml` coverage.

### 4. Synced CBSE 2027 Date Sheet Countdown, Examination Hall & Study Libraries
- Real-time IST (`UTC+05:30`) countdown synced to all 8 CBSE Class 12 Board Exam dates (`BoardCountdownClock.tsx`), animated on 3D mechanical split-flap tiles (`RollingClockTile`) with automatic rollover and expiry on **9 April 2027 at 01:30 PM IST**.
- Forced Landscape Full-Screen playback in **12th Hackers** (`fs=0` + custom `Full Screen` button using `requestFullscreen()` and `screen.orientation.lock('landscape')` with 90° CSS fallback).
- **8 Published Single-Choice OMR Papers** (`+4/−1` & `+1/0`), **Teacher-Verified Gatekeeper (`canPublishExamPaper`)**, live answer-key stripping, **Unconditional 0-Mark Result Access**, **Offline Local A4 PDFs (`jsPDF`)**, **50 Chapter Study Libraries** (**94 SVG diagrams**), **720 Verified MCQs**, multi-student profile isolation (`v3Storage.ts`), and zero external AI dependencies (`server.ts` `/api/health` returns `version: '3.5'`).

---

## Installable Offline PWA & Signed Android `.apk` (`$0`)

- **Web & Offline PWA:** Managed via `vite-plugin-pwa` (`injectManifest` via `src/sw.js` cache `quadra12-v3.5-*`, 147 precached entries), delivering instant asset precaching and an in-app `"Offline App Update Ready · Reload App"` prompt.
- **Signed Android `.apk` (`Quadra12-v3.5-Android.apk`):** Built in `.github/workflows/android-release.yml` via Capacitor 8 + Gradle (`scripts/configure-android.mjs` with monotonic `versionCode = 3500 + GITHUB_RUN_NUMBER`) and verified with `apksigner` against Quadra 12's permanent release keystore.

---

## Local Development, Verification & Deployment

```bash
# 1. Clone repository
git clone https://github.com/Ariyanpal1008/Quadra12.git
cd Quadra12

# 2. Install dependencies
bun install --frozen-lockfile || bun install --no-save

# 3. Run unit tests, TypeScript & lint verification, and production build + SEO generation
npm test
npm run lint
npx eslint . --max-warnings=0
npm run build

# 4. Run production Node/Express server (tsx is in production dependencies)
npm start
```

Check server health locally or on your Node host:

```bash
curl http://localhost:3000/api/health
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8 (`base: './'`), Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **Virtual Lab, 3D, PDF & Sync:** Three.js WebGL 3D Virtual Lab (50 NCERT Simulations) + 3D Models Studio + Post-build Static SEO Generator, `jsPDF` + `html2canvas-pro`, QRCode + jsQR, Native Web Audio API, Firebase Firestore (`syncSessions` & `changeRequests`)
- **Offline & Mobile:** `vite-plugin-pwa` (`injectManifest` Service Worker), Capacitor 8 Android (`MainActivity.java` `QuadraAndroid` bridge)
- **Server:** Express + `tsx server.ts`

---

© 2026 Quadra 12 · v3.5 · Creator: AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
