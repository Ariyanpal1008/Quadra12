# Quadra 12 (v3.2.1) — Universal Back Navigation, Warm Heritage Polish & 50-Lab Workspace

**Tag:** `v3.2.1`  
**Release Title:** `Quadra 12 v3.2.1 — Universal Back Navigation, Android Double-Back Exit & Unified Warm Heritage Polish`

---

## What's New in v3.2.1

### 1. Universal Navigation History & Android Hardware Back Control (`src/hooks/useNavigationHistory.ts`)
* **All 5 Main Tabs Synced to URL Hashes:** Maps `Overview`, `Subject Tracker`, `Interactive Lab`, `Examination Hall`, and `12th Hackers` to `#overview`, `#tracker`, `#lab`, `#exam`, and `#hackers` via `window.history.pushState` and `popstate` with duplicate-entry and loop guards.
* **Nested Inner-View & Modal Hash Sync (`useRegisterBackLayer`):** Every modal, chapter study drawer, subject formula sheet, diagram lightbox, CBSE Date Sheet modal, active OMR exam, result review, A4 PDF modal, 12th Hackers playlist/episode video player, and 3D lab simulation pushes a nested hash (e.g., `#lab/<id>`, `#tracker/<subject>`, `#exam/<id>`, `#hackers/<id>`) and closes cleanly on Back.
* **Strict Back Priority Order:**
  1. Closes any open modal, drawer, video player, active lab, or inner view and returns to its parent tab.
  2. Steps back from `Subject Tracker`, `Interactive Lab`, `Examination Hall`, or `12th Hackers` to `Overview` (`#overview`) — never exiting from an inner tab.
  3. On `Overview` with no modals open, Android Capacitor's `backButton` (`@capacitor/app`) requires pressing Back twice within 2 seconds (showing a `"Press back again to exit"` toast) before calling `CapacitorApp.exitApp()`.

### 2. Visual Consistency & Polish
* **Unified Warm Heritage Palette:** Harmonized every header, glass menu, footer link, and dark canvas surface to the Warm Parchment (`#F5F2EB` / `#FAF8F3`) and Deep Espresso (`#161412` / `#1E1B18`) palette with Terracotta (`#A64B33` / `#D4785E`) and Sage (`#3D6B4F`) accents.
* **Seamless Mathematics Plate & Crisp Headings:** Replaced the framed Mathematics card graphic with a full-bleed warm parchment coordinate plate and removed the character-scramble jitter from section and lab titles.

### 3. Complete `v3.2.1` Release & Build Alignment
* **Web, Offline PWA & Signed Android APK:** Updated `APP_VERSION` (`3.2.1`), `package.json`, Workbox SW (`quadra12-v3.2.1-*`), Express `GET /api/health` (`version: '3.2.1'`), and Android Gradle config (`versionCode = 3201 + GITHUB_RUN_NUMBER`, `versionName "3.2.1"`, `Quadra12-v3.2.1-Android.apk`).

---

**Full Release Notes:** See [`RELEASE_NOTES_v3.2.1.md`](RELEASE_NOTES_v3.2.1.md) *(Earlier [`RELEASE_NOTES_v3.2.md`](RELEASE_NOTES_v3.2.md), [`RELEASE_NOTES_v3.1.md`](RELEASE_NOTES_v3.1.md), and [`RELEASE_NOTES_v2.6.2.md`](RELEASE_NOTES_v2.6.2.md) preserved)*  
**Live Web & Offline PWA App:** [https://ariyanpal1008.github.io/Quadra12/](https://ariyanpal1008.github.io/Quadra12/)  
**Interactive Virtual Lab Directory:** [https://ariyanpal1008.github.io/Quadra12/lab/](https://ariyanpal1008.github.io/Quadra12/lab/)  
**Free Signed Android APK Download:** [GitHub Releases](https://github.com/Ariyanpal1008/Quadra12/releases/tag/v3.2.1)  
**Creator:** AriYan Pal (Keśava Dāsa) · `ariyanpal090@gmail.com`
