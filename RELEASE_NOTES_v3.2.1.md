# Quadra 12 v3.2.1 Release Notes — Universal Back Navigation & Warm Heritage Polish

**Release Tag:** `v3.2.1`  
**Release Date:** December 2026  
**Live URL:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Lab URL:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Android APK:** `Quadra12-v3.2.1-Android.apk` *(Permanently signed, `versionCode = 3201 + GITHUB_RUN_NUMBER`)*  
**Budget / Pricing:** `$0` Free Web App · `$0` Installable Offline PWA · `$0` Signed Android APK  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`

---

## Highlights in v3.2.1

1. **Universal Navigation History Hook (`src/hooks/useNavigationHistory.ts`)**
   - Synchronizes all 5 main tabs (`#overview`, `#tracker`, `#lab`, `#exam`, `#hackers`) and every nested simulation, subject/chapter drawer, OMR exam, result sheet, PDF viewer, video modal, and settings/help dialog with `window.history.pushState` and `popstate`.
   - Enforces strict Browser + Android Capacitor (`@capacitor/app`) Back priority: closes open modals/drawers/videos/labs first, steps from any inner tab back to `#overview`, and requires double-back within 2 seconds (`"Press back again to exit"`) on `Overview` before calling `CapacitorApp.exitApp()`.

2. **Full-Site Warm Heritage Theme Parity & Visual Polish**
   - Unified header, mobile glass menu, footer, and background surfaces onto Warm Parchment & Deep Espresso tokens.
   - Updated the Mathematics subject card plate to sit edge-to-edge cleanly and removed cipher character-scramble animations from headings.

3. **Release & Runtime Alignment (`v3.2.1`)**
   - Updated across `APP_VERSION` (`3.2.1`), `package.json`, `index.html`, `server.ts`, `src/sw.js` (`quadra12-v3.2.1-*`), `scripts/configure-android.mjs` (`3201 + runNumber`), and `.github/workflows/android-release.yml`.
