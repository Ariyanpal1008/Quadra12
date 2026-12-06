# Quadra 12 (v4.0) — Student Sign-In, Directional Transitions & Dust Disintegration

**Tag:** `v4.0`  
**Release Title:** `Quadra 12 v4.0 — Minimalist Sign-In, Directional Page Transitions & Dust Effects`

---

## What's New in v4.0

### 1. Minimalist Student Sign-In, Goals & 6-Digit Sync Restore (`src/components/StudentOnboardingModal.tsx`)
* **Name + Goal Entry Only:** Clean sign-in prompt asking only for **Your Name** and **Your Goal** (with quick presets `95%+ CBSE Boards`, `NEET / Medical`, `JEE / Engineering`, and `CUET`), plus side-by-side **Continue as Guest** and **Already Logged In** buttons.
* **1-Step Cloud Restore:** Tapping **Already Logged In** switches to a single 6-digit Sync Code input that restores Name, Goal, and saved study progress directly from Firestore `syncSessions`.
* **Top Bar Profile Menu & Goal-Aware Overview:** Edit Name/Goal, copy your 6-digit Sync Code, switch/add local student profiles, or sign out—paired with a personalized goal shortcut on **Overview**.

### 2. Smooth Directional Page Transitions & 60fps Dust Disintegration
* **Spatial Route Slides (`src/App.tsx`):** Moving across `#overview`, `#tracker`, `#lab`, `#exam-hall`, and `#hackers` slides smoothly left/right with depth fade, terracotta header sweep, and `prefers-reduced-motion` support.
* **Dust Disintegration Engine (`src/components/DustDisintegration.tsx`):** Smooth 60fps Terracotta ember particle erosion when dismissing the onboarding card, signing out/removing profiles, or resetting a subject in the Tracker.

### 3. Permanent Android Fullscreen Orientation Fix & `v4.0` Unified Sync
* **Preserved Android Video Lock:** Maintains the permanent `SCREEN_ORIENTATION_SENSOR_LANDSCAPE` + immersive `WindowInsetsControllerCompat` portrait/landscape fix across all Android WebView builds.
* **Web, Offline PWA & Signed Android APK:** Synchronized `APP_VERSION` (`4.0`), `package.json`, Workbox Service Worker (`quadra12-v4.0-*`), Express `GET /api/health` (`version: '4.0'`), and Android Gradle config (`versionCode = 4000 + GITHUB_RUN_NUMBER`, `versionName "4.0"`, `Quadra12-v4.0-Android.apk`).

---

**Full Release Notes:** See [`RELEASE_NOTES_v4.0.md`](RELEASE_NOTES_v4.0.md) *(Earlier [`RELEASE_NOTES_v3.3.md`](RELEASE_NOTES_v3.3.md), [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md), [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), and [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md) preserved)*  
**Live Web & Offline PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Free Signed Android APK Download:** [GitHub Releases](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v4.0)  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
