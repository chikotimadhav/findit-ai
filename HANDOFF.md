# FindIt AI — Handoff
Hackathon: PromptWars X NIAT-Aurora. Repo rules: public, <10 MB, one branch (main), max 2 submissions.

## Status
- [x] Phase 1: Vite + React + TS + Tailwind, landing page, app shell (sidebar, topbar, mobile nav, toasts), dashboard with Recharts (SYNTHETIC data in src/lib/demoData.ts)
- [ ] Phase 2: Lost/Found forms, validation, image preview
- [ ] Phase 3: Firebase Auth, Firestore, Storage, security rules
- [ ] Phase 4: Vision Detective + Smart Matching (Cloud Functions, Gemini server-side)
- [ ] Phase 5: Verification, Notification, Recovery agents
- [ ] Phase 6: Admin dashboard, analytics, full workflow
- [ ] Phase 7: Tests, README, final submission

## Verified so far
- `npm install` and `npm run build` succeed (TypeScript strict, no errors).
- Not yet verified: visual check in a browser, any Firebase or Gemini feature (not built yet).

## Run
npm install && npm run dev   (http://localhost:5173)

## Rules to keep
- Never commit .env or keys. Gemini key lives only in Firebase Functions secrets.
- Label all demo data as synthetic. Never present simulated AI output as real.
- Wait for owner approval between phases.
