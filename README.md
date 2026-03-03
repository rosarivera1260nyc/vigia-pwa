# VIGÍA — Community Awareness PWA

A community-powered, anonymous awareness tool built as a Progressive Web App. Runs on any device with a browser — no app store needed, can't be pulled by a single takedown request.

## Features

- **Live map** — Real street-level map (Leaflet/OpenStreetMap) with custom markers for different activity types
- **Anonymous reporting** — No login, no tracking, no personal data collected. GPS geolocation is optional.
- **Confidence scoring** — Reports scored LOW/MED/HIGH based on community verification count
- **Auto-expiring reports** — Sightings fade after 4 hours unless re-verified
- **Community verification** — Upvote to verify, flag false reports
- **Know Your Rights** — Full legal guide in English and Spanish with emergency scripts
- **Emergency resources** — Tap-to-call directory for legal aid organizations
- **WhatsApp/Signal sharing** — One-tap share pre-formatted alerts
- **Community board** — Anonymous discussion with categorized posts
- **Bilingual** — Full English/Spanish toggle
- **PWA** — Installable, works offline, cached map tiles
- **Dark theme** — Low-visibility design for discretion

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Firebase Setup (for real-time multi-user data)

The app works in **demo mode** without Firebase — great for testing. To enable real-time data sync:

### 1. Create Firebase Project
- Go to [Firebase Console](https://console.firebase.google.com)
- Create new project (disable Google Analytics for privacy)
- Enable **Firestore Database** in production mode

### 2. Configure Environment
Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_ID=your_messaging_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Set Firestore Security Rules
In Firebase Console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sightings/{sightingId} {
      allow read: if true;
      allow create: if request.resource.data.keys()
        .hasAll(['type', 'lat', 'lng', 'location', 'description'])
        && request.resource.data.type in ['vehicle', 'foot', 'raid', 'checkpoint']
        && request.resource.data.verified == 0
        && request.resource.data.flagged == 0;
      allow update: if request.resource.data.diff(resource.data)
        .affectedKeys().hasOnly(['verified', 'flagged']);

      match /comments/{commentId} {
        allow read: if true;
        allow create: if request.resource.data.keys()
          .hasAll(['text', 'createdAt'])
          && request.resource.data.text.size() <= 500;
      }
    }

    match /posts/{postId} {
      allow read: if true;
      allow create: if request.resource.data.keys()
        .hasAll(['text', 'category', 'likes'])
        && request.resource.data.text.size() <= 1000
        && request.resource.data.likes == 0;
      allow update: if request.resource.data.diff(resource.data)
        .affectedKeys().hasOnly(['likes']);
    }
  }
}
```

## Deployment

### Cloudflare Pages (Recommended — free, fast, resilient)
```bash
npm run build
# Upload `dist/` folder to Cloudflare Pages
# Or connect your GitHub repo for auto-deploys
```

### Vercel (Free tier)
```bash
npm i -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Drag `dist/` folder to Netlify dashboard
```

### Self-hosting (for maximum resilience)
```bash
npm run build
# Serve `dist/` with any static file server:
npx serve dist
# Or nginx, Apache, Caddy, etc.
```

## Domain Resilience Strategy

For maximum resistance to takedown:
1. **Primary domain** — your main URL (e.g., `vigia.community`)
2. **Mirror domains** — 2-3 backup domains ready to deploy
3. **Cloudflare CDN** — DDoS protection + caching
4. **Open source** — community can fork and self-host
5. **No single point of failure** — no app store dependency

## Privacy & Security

- **Zero personal data collection** — no emails, names, IPs, or device IDs stored
- **No authentication required** — fully anonymous usage
- **EXIF stripping** — GPS and device metadata removed from any uploaded images
- **No analytics** — no Google Analytics, no tracking pixels
- **Offline-first** — cached content works without network
- **Open source** — code is auditable by anyone

## Legal Guidelines

This tool is designed for community awareness about publicly observable law enforcement activity. To stay within legal bounds:

- ✅ Report what you observe in public spaces
- ✅ Share timestamps, locations, and descriptions
- ✅ Provide know-your-rights information
- ❌ Do not interfere with law enforcement operations
- ❌ Do not approach or follow agents
- ❌ Do not post photos of agents' faces
- ❌ Do not share non-public operational information
- ❌ Do not encourage confrontation

## Project Structure

```
vigia-pwa/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── LiveMap.jsx         # Leaflet map with dark tiles
│   │   ├── SightingCard.jsx    # Feed list cards
│   │   ├── SightingDetail.jsx  # Full sighting view + comments
│   │   ├── ReportForm.jsx      # Anonymous report submission
│   │   ├── RightsSection.jsx   # Know Your Rights (EN/ES)
│   │   └── CommunityBoard.jsx  # Anonymous community board
│   ├── lib/
│   │   ├── data.js             # Types, demo data, rights content
│   │   ├── utils.js            # Helpers (time, geo, share, EXIF)
│   │   └── firebase.js         # Firebase config & operations
│   ├── App.jsx                 # Main app shell
│   ├── main.jsx                # Entry point + SW registration
│   └── index.css               # Global styles + Leaflet overrides
├── index.html                  # PWA meta tags
├── vite.config.js              # Build + PWA plugin config
└── README.md
```

## Tech Stack

- **React** — UI framework
- **Vite** — Build tool with PWA plugin
- **Leaflet + OpenStreetMap** — Free, open-source maps (no API key needed)
- **Firebase Firestore** — Real-time database (optional, runs in demo mode without it)
- **Workbox** — Service worker for offline caching
- **CSS Variables** — Dark theme system

## License

This project is open source. Use it, fork it, deploy it. Protect your community.
