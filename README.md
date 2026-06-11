# StudyMate AI — PWA + Mobile Ready

## Run locally
```bash
npm install
npm run dev
```

## Build for production (web deploy)
```bash
npm run build
# Upload the dist/ folder to Netlify / Vercel / GitHub Pages
```

---

## 📱 Deploy as Mobile App (Android / iOS) — Capacitor

Capacitor wraps your Vite build into a native Android/iOS app with zero code changes.

### Step 1 — Install Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "StudyMate AI" "com.studymateai.app" --web-dir dist
```

### Step 2 — Build the web app
```bash
npm run build
```

### Step 3 — Add platforms
```bash
# Android
npx cap add android

# iOS (Mac only)
npx cap add ios
```

### Step 4 — Sync & open
```bash
npx cap sync

# Open in Android Studio
npx cap open android

# Open in Xcode (Mac only)
npx cap open ios
```

### Step 5 — Run on device / emulator
- **Android**: In Android Studio → Run ▶
- **iOS**: In Xcode → Run ▶ (needs Apple Developer account for real device)

### Step 6 — Build APK (Android)
In Android Studio:
- Build → Generate Signed Bundle / APK → APK → fill keystore → Release

---

## 📦 Deploy as PWA (Install from browser)

After deploying to Netlify/Vercel:
1. Open the site on Chrome (Android) or Safari (iOS)
2. Android: Menu → "Add to Home Screen"
3. iOS: Share → "Add to Home Screen"

The app will install like a native app with:
- App icon on home screen
- Fullscreen launch (no browser bar)
- Offline shell caching via service worker

---

## What's mobile-optimised in this build

| Feature | Desktop | Mobile |
|---|---|---|
| Navigation | Fixed sidebar | Bottom tab bar + hamburger drawer |
| Header | Page title in content | Sticky top bar with menu + avatar |
| Auth page | Two-column | Single column (branding panel hidden) |
| Inputs | Normal | font-size:16px (prevents iOS zoom) |
| Safe areas | N/A | env(safe-area-inset-*) for notches |
| Scroll | overflow auto | -webkit-overflow-scrolling: touch |
| Viewport | Normal | No zoom, viewport-fit:cover |
| PWA | Web only | Manifest + service worker + icons |
| Offline | Nothing cached | App shell cached via SW |

---

## EmailJS Setup (Forgot Password)

1. Go to https://www.emailjs.com → create free account
2. Add Email Service (Gmail etc) → copy Service ID
3. Create Template with: `{{to_name}}`, `{{to_email}}`, `{{otp_code}}`, `{{app_name}}`
4. Open `src/auth/AuthPage.jsx` → fill in:
```js
const EMAILJS_SERVICE_ID  = "service_xxxxxxx";
const EMAILJS_TEMPLATE_ID = "template_xxxxxxx";
const EMAILJS_PUBLIC_KEY  = "your_public_key";
```
