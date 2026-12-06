# Quadra 12 v4.0 Release Notes — Student Sign-In, Directional Transitions & Dust Effects

**Release Tag:** `v4.0`  
**Release Date:** December 2026  
**Live URL:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Lab URL:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Android APK:** `Quadra12-v4.0-Android.apk` *(Permanently signed, `versionCode = 4000 + GITHUB_RUN_NUMBER`)*  
**Budget / Pricing:** `$0` Free Web App · `$0` Installable Offline PWA · `$0` Signed Android APK  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`

---

## Highlights in v4.0

1. **Minimalist Student Sign-In, Goals & 6-Digit Cloud Sync Restore (`src/components/StudentOnboardingModal.tsx`)**
   - Clean first-launch modal requesting only **Your Name** and **Your Goal** (with 1-tap presets for `95%+ CBSE Boards`, `NEET / Medical`, `JEE / Engineering`, and `CUET`), paired side-by-side with **Continue as Guest** and **Already Logged In**.
   - Tapping **Already Logged In** switches smoothly to a dedicated single 6-digit Sync Code screen backed by hardened Firebase Firestore rules (`syncSessions`) to restore saved Name, Goal, and full study workspace state.
   - Added a compact top-bar `StudentProfileMenu` for editing Name/Goal, copying the 6-digit Sync Code, switching/creating/removing local profiles, or signing out, plus a personalized Goal-Aware Overview Focus shortcut.

2. **Smooth Directional Page Transitions (`src/App.tsx`)**
   - Switching between `#overview`, `#tracker`, `#lab`, `#exam-hall`, and `#hackers` slides smoothly left/right in spatial navigation order with depth fade, initial hydration guard (`initial={false}`), terracotta hairline route sweep, and `prefers-reduced-motion` accessibility support.

3. **60fps Dust Disintegration Engine (`src/components/DustDisintegration.tsx`)**
   - Modular canvas particle engine (`triggerDustDisintegration`) built cleanly for reversible use across onboarding modal dismissal, profile Sign Out / deletion, and Subject Tracker `Reset Subject` with Warm Terracotta ember accents and zero UI lag.

4. **Unified Release Alignment & Permanent Android Fullscreen Fix (`v4.0`)**
   - Synchronized across `APP_VERSION` (`4.0`), `package.json`, `index.html`, `public/llms*.txt`, Express `GET /api/health` (`version: '4.0'`), Service Worker precache (`quadra12-v4.0-*`), Android `versionCode` (`4000 + GITHUB_RUN_NUMBER`), and `.github/workflows/android-release.yml` + `deploy.yml` while preserving the permanent Android portrait/landscape fullscreen video fix.
