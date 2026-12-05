# Quadra 12 (v3.3) — Scroll-Driven Motion, Clean UI & Unified Launch

**Tag:** `v3.3`  
**Release Title:** `Quadra 12 v3.3 — Scroll-Driven Motion, Clean UI & Unified Web, PWA & Android Update`

---

## What's New in v3.3

### 1. Scroll-Driven Animation Choreography (`src/components/FluidPrimitives.tsx`)
* **Live Scroll-Scrubbed Primitives:** Introduces `ScrollParallaxBackdrop`, `ScrollParallaxMedia`, `ScrollHeadlineScrub`, `ScrollStaggerCard`, and an upgraded `ScrollRevealBand` driven by `useScroll`, `useSpring`, and `useTransform` with automatic `useReducedMotion` support.
* **Tactile Motion Across Views:** Enhances opposing column parallax on the Hero PCMB preview cards, smooth depth parallax inside all four 16:9 subject illustrations, gliding editorial section titles, parallax background glows, and staggered card reveals across **Overview**, **Interactive Lab**, and **Examination Hall**.

### 2. Cleaner Visual Presentation & Quiet Versioning
* **Reduced Clutter Across Every Screen:** Removed repetitive `v3.x` labels from the header, footer copyright notice (`© 2026 Quadra 12`), Exam Hall banner, Help Desk, Terms modal, and A4 PDF headers.
* **Centralized Update Tracking:** Installed version (`v3.3`) and GitHub Release update comparisons remain cleanly inside **Settings → About & Updates** with direct PWA reload and native Android APK installer support.

### 3. Complete `v3.3` Release Alignment Across Web, PWA & Android APK
* **Web, Offline PWA & Signed Android APK:** Synchronized `APP_VERSION` (`3.3`), `package.json`, Workbox Service Worker (`quadra12-v3.3-*`), Express `GET /api/health` (`version: '3.3'`), and Android Gradle config (`versionCode = 3300 + GITHUB_RUN_NUMBER`, `versionName "3.3"`, `Quadra12-v3.3-Android.apk`) for seamless upgrades over `v3.2.1`.

---

**Full Release Notes:** See [`RELEASE_NOTES_v3.3.md`](RELEASE_NOTES_v3.3.md) *(Earlier [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md), [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), and [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md) preserved)*  
**Live Web & Offline PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Free Signed Android APK Download:** [GitHub Releases](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.3)  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
