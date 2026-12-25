# Quadra 12 (v3.4)

[![Release](https://img.shields.io/badge/Release-v3.4-A64B33.svg?style=flat-square)](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.4)
[![Platforms](https://img.shields.io/badge/Platforms-Web%20%7C%20Offline%20PWA%20%7C%20Android%20APK%20(Free)-A64B33.svg?style=flat-square)](#installable-offline-pwa--signed-android-apk-0)
[![Interactive Lab](https://img.shields.io/badge/Virtual%20Lab-50%20Interactive%20PCMB%20Simulations-3D6B4F.svg?style=flat-square)](https://ariyanpal1008.github.io/Quadra12/lab/)
[![Framework](https://img.shields.io/badge/Stack-React%2019%20%7C%20Vite%208%20%7C%20Tailwind%20v4-emerald.svg?style=flat-square)](#tech-stack)

> **Quadra 12 v3.4 Release:** Eliminates the initial hero flash with a warm parchment/espresso **shimmer Skeleton Loading Screen**, upgrades WCAG AA color contrast across the countdown clock and dashboard, aligns the hero 2×2 subject grid cleanly, converts Overview subject stage indicators into compact progress bars, prioritizes **Update Chapters** over **Exam Hall**, refines copy to **teacher-verified** terminology, and synchronizes **v3.4** across Web, Offline PWA (`quadra12-v3.4`), and Signed Android APK (`Quadra12-v3.4-Android.apk`).

- **Current Version:** `v3.4`
- **Live Web & PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/) *(Installable offline on Android, iOS/iPadOS, Windows & macOS)*
- **Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/) *(50 free offline 3D PCMB simulations)*
- **Free Signed Android `.apk` Download:** [GitHub Releases (`Quadra12-v3.4-Android.apk`)](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.4) *(100% Free — `$0`)*
- **GitHub Repository:** [https://github.com/Ariyanpal1008/Quadra12](https://github.com/Ariyanpal1008/Quadra12)
- **Release Notes:** [`RELEASE_NOTES_v3.4.md`](RELEASE_NOTES_v3.4.md) *(Earlier: [`RELEASE_NOTES_v3.3.md`](RELEASE_NOTES_v3.3.md), [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md), [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md))*
- **Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
- **Copyright:** © 2026 Quadra 12 · Creator: AriYan Pal (Keśava Dāsa)

---

## Official CBSE Class 12 Board Exam 2027 Date Sheet (Synced on Overview)

The **Overview** countdown clock (`BoardCountdownClock.tsx` backed by `src/data/cbseDateSheet2027.ts`) ticks live in **IST (`UTC+05:30`)**, automatically advances to the next subject once each exam ends, displays a dedicated **`View 2027 Date Sheet`** modal with live `"X Days Left"`, `"Exam Today"`, and green `"✓ Completed"` (dimmed + strikethrough) badges, and hides cleanly (`display: none`) after **9 April 2027 at 01:30 PM IST**. *(Examination Hall remains strictly dedicated to internal Quadra 12 practice exams.)*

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

| Overview: CBSE 2027 Date Sheet Clock & Achievements | Subject Tracker: 50 Chapters & Study Libraries |
| :---: | :---: |
| [![Quadra 12 Live Board Countdown Clock and My Achievements Preview](public/assets/showcase/overview-clock-achievements-v25.svg)](https://ariyanpal1008.github.io/Quadra12/) | [![Quadra 12 Subject Tracker 50 Chapters and Study Libraries Preview](public/assets/showcase/subject-tracker-v25.svg)](https://ariyanpal1008.github.io/Quadra12/) |
| **CBSE 2027 IST Chronometer** (auto-advancing 8-exam Date Sheet + auto-expiry) & **My Achievements**. | **50 NCERT Chapters × 4 Checkpoints + Study Libraries** + direct **Interactive Lab** launch. |

| Examination Hall: OMR, Practice Mode & PDFs | 12th Hackers & Landscape Full-Screen Player |
| :---: | :---: |
| [![Quadra 12 Examination Hall Verified PCMB OMR, 720-Q Practice Mode and Local A4 PDFs](public/assets/showcase/exam-hall-v25.svg)](https://ariyanpal1008.github.io/Quadra12/) | [![Quadra 12 12th Hackers Playlist and Help Desk Interactive Tour Preview](public/assets/showcase/hackers-playlist-v25.svg)](https://ariyanpal1008.github.io/Quadra12/) |
| **8 Published Single-Choice OMR Papers**, **720 Verified Practice Qs**, **Unconditional 0-Mark Result Review**, & **Local A4 PDFs**. | **50 One-Shot Lectures** synced to `Lecture done`, `fs=0` + **Forced Landscape Full-Screen**, & Interactive Tour. |

---

## What's New in Quadra 12 v3.4

### 1. Zero-Flash Boot Skeleton, Contrast & Copy Polish (`v3.4`)
- **Theme-Aware Skeleton Loading Screen (`index.html`):** Replaces the duplicated static pre-rendered hero copy with a lightweight CSS shimmer skeleton matching the exact navbar, hero card, 2×2 subject grid, and metrics row in both light parchment (`#F5F2EB`) and dark espresso (`#161412`) modes — smoothly fading out on React mount with zero 1-second flash.
- **WCAG AA Contrast & Countdown Clarity:** Keeps `ScrollRevealBand` at full opacity while preserving smooth `scale`/`y` motion, darkens light-mode `--q12-ink-muted` to `#686157` (≥5.23:1 on all parchment surfaces), and renames *"Crunch Window Active"* to **"Exam Countdown Active"**.
- **Balanced Layout & Task Hierarchy:** Aligns the hero 2×2 subject preview cards horizontally (Physics flush with Chemistry, Biology flush with Mathematics), turns Overview study-stage checkboxes into clean compact progress bars, promotes **Update Chapters** to the primary dark button with **Exam Hall** outlined, and updates all student-facing copy from *"human-approved"* to **"teacher-verified"**.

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
- **8 Published Single-Choice OMR Papers** (`+4/−1` & `+1/0`), **Teacher-Verified Gatekeeper (`canPublishExamPaper`)**, live answer-key stripping, **Unconditional 0-Mark Result Access**, **Offline Local A4 PDFs (`jsPDF`)**, **50 Chapter Study Libraries** (**94 SVG diagrams**), **720 Verified MCQs**, multi-student profile isolation (`v3Storage.ts`), and zero external AI dependencies (`server.ts` `/api/health` returns `version: '3.4'`).

---

## Installable Offline PWA & Signed Android `.apk` (`$0`)

- **Web & Offline PWA:** Managed via `vite-plugin-pwa` (`injectManifest` via `src/sw.js` cache `quadra12-v3.4-*`), delivering instant asset precaching and an in-app `"Offline App Update Ready · Reload App"` prompt.
- **Signed Android `.apk` (`Quadra12-v3.4-Android.apk`):** Built in `.github/workflows/android-release.yml` via Capacitor 8 + Gradle (`scripts/configure-android.mjs` with monotonic `versionCode = 3400 + GITHUB_RUN_NUMBER`) and verified with `apksigner` against Quadra 12's permanent release keystore.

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

© 2026 Quadra 12 · v3.4 · Creator: AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
