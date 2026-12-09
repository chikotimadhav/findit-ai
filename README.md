# FindIt AI — Intelligent Lost & Found Platform

An AI-powered Lost & Found platform for colleges, universities, public spaces, and large events, built with React, TypeScript, Tailwind CSS, Firebase, and Google Gemini.

## Features Implemented
- **Phase 2 — Complete Reporting System**: Lost & Found item report forms with validation, multi-image upload (preview, remove, type/size validation, progress), search/filter, detail modal, edit/cancel own reports, and hidden private identifying details.
- **Phase 3 — Firebase Backend**: Modular Firebase Auth (login, register, password reset, roles), Firestore & Storage services, and `firestore.rules` / `storage.rules`.
- **Phase 4 — AI Image & Matching Engine**: Server-side Gemini Vision Cloud Function (`functions/src/index.ts`) and transparent weighted matching engine (`src/services/matchingEngine.ts`).
- **Phase 5 — Five Autonomous AI Agents**: Vision Detective, Smart Matching, Ownership Verification (attempt-limited, private answers never exposed), Notification, and Recovery Coordinator (`src/services/agentOrchestrator.tsx`).
- **Phase 6 — Complete Dashboard**: Connected pages for Dashboard, Lost Items, Found Items, AI Matches, AI Detective, Ownership Verification, Notifications, Recovery Center, and Admin.

## Installation
```bash
cd findit-ai
npm install
npm run dev
```

## Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase web config:
```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
Set `GEMINI_API_KEY` as a Firebase Functions secret (never in frontend `.env`):
```bash
firebase functions:secrets:set GEMINI_API_KEY
```

## Demo Walkthrough
1. Open `/app/lost` and `/app/found` to browse synthetic sample records (e.g., black leather wallet) or submit new reports.
2. Open `/app/matches` or `/app/detective` and click **Run matching engine** / **Run agent pipeline**.
3. Open `/app/verify` to answer the confidential verification question.
4. Open `/app/recovery` to schedule handover and confirm human collection.

## Known Limitations
- Without Firebase credentials in `.env`, the app runs in local demo mode using `localStorage` and deterministic matching.
- Cloud Functions (`functions/`) require Firebase Blaze plan and `GEMINI_API_KEY` secret deployment for live Gemini Vision calls.
