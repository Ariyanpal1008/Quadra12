# Quadra 12 v3.3 Release Notes — Scroll-Driven Motion, Clean UI & Unified Launch

**Release Tag:** `v3.3`  
**Release Date:** December 2026  
**Live URL:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Lab URL:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Android APK:** `Quadra12-v3.3-Android.apk` *(Permanently signed, `versionCode = 3300 + GITHUB_RUN_NUMBER`)*  
**Budget / Pricing:** `$0` Free Web App · `$0` Installable Offline PWA · `$0` Signed Android APK  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`

---

## Highlights in v3.3

1. **Scroll-Driven Motion & Depth Choreography (`src/components/FluidPrimitives.tsx`)**
   - Added GPU-composited scroll-linked primitives (`ScrollRevealBand`, `ScrollParallaxBackdrop`, `ScrollParallaxMedia`, `ScrollHeadlineScrub`, and `ScrollStaggerCard`) with full `useReducedMotion` accessibility support.
   - Enhanced opposing column parallax on the Hero PCMB preview quadrant (`HeroPreviewQuadrant`), smooth scroll parallax inside the 16:9 subject artwork frames, gliding section headings, parallax background glows, and staggered card entrances across Overview, Interactive Lab, and Examination Hall.

2. **Quiet Version Presentation & Warm Heritage Consistency**
   - Removed repetitive version badges from the header, footer copyright bar, Exam Hall banner, modals, and A4 PDF headers while keeping clean Installed vs. Latest GitHub Release tracking inside **Settings → About & Updates**.
   - Preserved 100% of the Warm Heritage parchment & espresso palette, universal browser/Android back navigation (`useNavigationHistory`), and offline `localStorage` data.

3. **Unified Release Alignment Across Web, Offline PWA & Signed Android APK (`v3.3`)**
   - Updated across `APP_VERSION` (`3.3`), `package.json`, `index.html`, `public/llms*.txt`, Express `GET /api/health` (`version: '3.3'`), Service Worker precache (`quadra12-v3.3-*`), Android `versionCode` (`3300 + GITHUB_RUN_NUMBER`), and `.github/workflows/android-release.yml` + `deploy.yml` for seamless Web, PWA, and APK updates over `v3.2.1`.
