# PCOS Care — Management & Community Support Platform

> **Disclaimer:** PCOS Care is for informational, educational and self-management purposes only. It does not diagnose PCOS, recommend treatment or replace professional healthcare. See [Disclaimer](#20-disclaimer).

## 1. Project overview
People managing PCOS often juggle a period-tracking app, a notes file, web searches of mixed quality and forum threads. PCOS Care brings cycle tracking, symptom logging, explainable general-wellness suggestions, sourced education, a moderated peer community and links to external telehealth services into one MERN web application.

## 2. Problem statement
Polycystic ovary syndrome is a common hormonal condition. The WHO describes it as affecting a substantial share of people of reproductive age, but prevalence estimates vary between populations and depend on the diagnostic criteria used, so no single figure should be treated as exact ([WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/polycystic-ovary-syndrome)). Reliable education and simple tools for recording self-reported symptoms and menstrual patterns are not always easy to find in one place.

## 3. Objectives
Full-stack PCOS self-management platform · cycle and symptom tracking · rule-based wellness recommendations · organised, sourced education · community participation with moderation · external telehealth access · interactive historical dashboards · protection of user data and informed use.

## 4. Features
**Implemented and working (verified by tests and/or manual run — see §19):**
- Registration, login, logout, refresh, profile edit, password change, account + data deletion
- Protected routes and role checks (user / moderator / admin)
- Cycle tracker: CRUD, calendar, cycle-length calculation, duplicate/overlap prevention, open (ongoing) periods, labelled estimates, observations without diagnosis
- Symptom tracker: 10 categories (+ custom), 1–5 self-reported severity, sleep/stress context, CRUD, category/date filters, pagination
- Dashboard and Insights (Recharts) built only from real records, with empty states
- Diet & Lifestyle preferences and a rule-based recommendation engine (23 curated items) with reasons, allergy/diet exclusion, save and dismiss
- Learn: 12 sourced resources, search, category filter, bookmarks, detail pages
- Community: posts, comments, reactions, pseudonyms, search, tags, reporting, moderator review queue, guidelines
- Telehealth directory of verified external providers, with an honest empty state
- Public pages: landing, about, features, resources preview, privacy & disclaimer, login, register
- Responsive layout (checked at desktop and 375 px width)

**Not implemented / planned:** see §16–17. Notably: no deployment has been performed, no real telehealth provider is configured, no email verification/password reset, no admin UI for providers.

## 5. Technology stack
- **Frontend:** React 18, Vite 6, JavaScript, React Router 6, Tailwind CSS 3, Lucide React, Recharts, Axios, React Hook Form
- **Backend:** Node.js, Express 4, Mongoose 8 (MongoDB), zod validation, helmet, cors, express-rate-limit, cookie-parser
- **Auth:** JWT in HTTP-only cookies, bcryptjs
- **Testing:** Vitest + Supertest (server), Vitest + React Testing Library (client)
- **Planned deployment:** Vercel (client) + Render (server) + MongoDB Atlas

## 6. System architecture
See [docs/architecture.md](docs/architecture.md).

```mermaid
flowchart LR
  B[React SPA] -- JSON + HTTP-only cookies --> A[Express API] --> M[(MongoDB)]
  B -. links .-> T[External telehealth / WHO / NHS]
```

## 7. Project structure
```
pcos-care/
├── client/            React app (src/pages, components, context, services, layouts, utils, test)
├── server/
│   ├── config/        env validation (zod), DB connection
│   ├── controllers/   HTTP handlers
│   ├── data/          curated recommendations + resources (seed content)
│   ├── middleware/    auth, validation, CSRF, rate limits, error handler
│   ├── models/        Mongoose schemas
│   ├── routes/        route table
│   ├── scripts/       seed.js, setRole.js
│   ├── services/      business logic (cycles, insights, rule engine, deletion, seeding)
│   ├── validators/    zod schemas
│   └── tests/         API + service tests
└── docs/              architecture.md, api-documentation.md
```

## 8. Dataset details
There is **no clinical dataset and no trained model**. Data categories:
- **User profile & preferences** (name, email, optional DOB, diet, allergies, activity, sleep, goals, interests)
- **Cycle records** and **symptom records** — user-generated
- **Recommendation rules** (`server/data/recommendations.js`) — curated, each citing a WHO/NHS page and a review date
- **Educational resources** (`server/data/resources.js`) — short project-written overviews linking to WHO/NHS pages (all 12 source URLs returned HTTP 200 when checked on 2026-10-27)
- **Community** posts, comments, reactions, reports
- **Telehealth provider metadata** — empty until an admin adds verified entries

Development and tests use synthetic data only. No real user health data is included. **Curated content has not been reviewed by a clinician**; "review date" means a developer last checked wording against the cited page.

## 9. Algorithms and methods
- **JWT auth:** 15-min access token + 7-day refresh token in HTTP-only cookies; refresh tokens revoked via `tokenVersion`; CSRF header + Origin check.
- **Cycle lengths:** length of period *i* = days from its start to the next recorded start; stats (mean, min, max, spread) use only measured cycles. An estimate window (last ≤ 6 lengths, min–max around the mean) appears only with ≥ 3 measured cycles and is labelled an estimate. "Outside 21–35 days" is reported as an observation, never a diagnosis.
- **Symptom processing:** per-category counts and average severity; weekly average severity series, with recorded period starts overlaid.
- **Recommendations:** **rule-based, not machine learning** — see architecture doc.
- **Charts:** Recharts line/bar charts from API data with labelled axes and tooltips.
- **Moderation/access control:** ownership checks on every private record; report → moderator remove/dismiss.

## 10. Database design
Models: `User`, `CycleRecord`, `SymptomRecord`, `Recommendation`, `UserRecommendation`, `EducationalResource`, `CommunityPost`, `CommunityComment`, `CommunityReaction`, `CommunityReport`, `Bookmark`, `TelehealthProvider`. Records reference `User` by ObjectId. Notable indexes: unique `user+startDate` (cycles), `user+recordedAt` (symptoms), unique `user+post+type` (reactions), unique `reporter+contentType+contentId` (reports), unique `user+resource` (bookmarks), text/regex search fields on resources and posts. Ownership: all health data is queried by the authenticated user's id; deleting an account removes everything linked to it.

## 11. Installation and setup
Requires Node 18+ and a MongoDB instance (local or Atlas).

```powershell
git clone <your-fork-url> pcos-care
cd pcos-care/server
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
# edit .env: set MONGODB_URI and two long random secrets
npm run seed                # loads curated recommendations + resources
npm run dev                 # API on http://localhost:5000
```
Second terminal:
```powershell
cd pcos-care/client
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
npm run dev                 # app on http://localhost:5173
```
Generate secrets: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
Give yourself a role: `npm run set-role -- you@example.com moderator` (or `admin`).

## 12. Environment variables
`server/.env` (template: `server/.env.example`)

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development`, `test` or `production` |
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | ≥ 32 chars each, different from one another |
| `CLIENT_URL` | allowed browser origin(s), comma-separated, no trailing slash |
| `COOKIE_SAMESITE` | optional `lax`/`strict`/`none` (default `lax` dev, `none` prod) |

`client/.env`: `VITE_API_URL` (e.g. `http://localhost:5000/api`). The server refuses to start if required variables are missing/invalid. No telehealth credentials are required because no provider API is integrated.

## 13. API documentation
Endpoint groups: auth, users, cycles, symptoms, dashboard/insights, recommendations, resources, community (+reports/moderation), telehealth. Full list: [docs/api-documentation.md](docs/api-documentation.md).

## 14. Screenshots
Placeholders — add real captures to `docs/screenshots/` before publishing:
`landing.png`, `dashboard.png`, `cycle-tracker.png`, `symptom-tracker.png`, `recommendations.png`, `community.png`.

## 15. Security and privacy
bcrypt password hashing (cost 12) · HTTP-only cookies, short-lived access tokens, refresh revocation · CSRF header + Origin check · zod validation on every endpoint · Mongo-operator stripping · helmet, restricted CORS · rate limits on auth, posting and reporting · ownership checks (other users' records return 404) · no health data in logs · no author ids/emails in community responses · HTML stripped from posts · account deletion removes all linked data · collects no PCOS-diagnosis field. Security measures reduce risk but do not by themselves establish compliance with any health-data law; that depends on the deployment jurisdiction and needs separate legal review.

## 16. Limitations
1. **Dependence on user-provided data** — summaries and suggestions are only as complete and accurate as what users enter.
2. **Rule-based recommendations** — predefined rules and curated guidance; limited personalisation; no learning from outcomes.
3. **No medical diagnosis** — cannot diagnose PCOS, assess severity, establish fertility status or replace clinical assessment.
4. **No treatment prescription** — suggestions are general wellness ideas, not individual medical or nutritional care.
5. **Cycle prediction uncertainty** — estimates may be unreliable, especially with irregular cycles, and are never guaranteed.
6. **Third-party telehealth dependency** — discovery, booking and consultations depend on external services. *Currently no provider is configured and no provider API is integrated; only external links are supported.*
7. **Educational content maintenance** — content depends on source currency and periodic review; current summaries have not been clinically reviewed.
8. **Community content risks** — posts may be inaccurate; moderation reduces but cannot eliminate harmful content.
9. **Limited external data integration** — no wearable or clinical-system data collection.
10. **Privacy and compliance scope** — see §15.
11. **Initial platform scope** — responsive web app only; no native mobile app, real-time messaging, advanced analytics or clinical workflows.

Further implementation gaps (not yet built): email verification, password reset, account lockout beyond rate limiting, admin UI for providers, data export, automated accessibility audit, end-to-end browser tests, production deployment.

## 17. Future scope (proposed, not available)
1. Responsibly developed ML personalisation (needs validated data, consent, bias assessment; never a diagnostic substitute) · 2. Opt-in wearable integration · 3. Android/iOS app · 4. Advanced telehealth (verified discovery, scheduling, secure consultations, reminders) · 5. Improved analytics and exportable reports · 6. Multilingual, regularly reviewed education · 7. Better moderation tooling and spam detection · 8. Consent-based health-platform interoperability · 9. Stronger privacy controls, auditability, security review · 10. Usability and quality evaluation before claiming recommendation effectiveness.

## 18. Deployment
**Not yet deployed.** Intended setup:
- **MongoDB Atlas:** create a cluster and a database user, allow Render's egress IPs, copy the `mongodb+srv://` URI.
- **Render (Web Service, root `server`):** build `npm install`, start `npm start`. Set `NODE_ENV=production`, `MONGODB_URI`, both JWT secrets, `CLIENT_URL=https://<your-vercel-domain>`. Run `npm run seed` once (Render shell or locally against Atlas).
- **Vercel (root `client`):** framework Vite; set `VITE_API_URL=https://<render-service>.onrender.com/api`. `client/vercel.json` provides the SPA rewrite.
- **Cookies/CORS:** cross-site deployment needs `SameSite=None; Secure` (the production default). Some browsers block third-party cookies; serving both apps under one parent domain (e.g. `app.example.com` and `api.example.com`) with `COOKIE_SAMESITE=lax` is more reliable.
- After deploying, test register/login/refresh against the production URLs.

## 19. Testing
```powershell
cd server; npm test     # needs MongoDB; uses database pcos_care_test (override with MONGODB_URI_TEST)
cd client; npm test
cd client; npm run build
```
Covered — **server (73 tests):** registration/login, bcrypt hashing, token tampering/expiry, CSRF/Origin checks, NoSQL-operator input, profile/password, cycle validation/duplicates/overlaps/length calculation/estimates, symptom CRUD/validation/filters, ownership isolation, dashboard empty states, rule engine + curated-data safety checks, recommendation API, community permissions, reactions, reports and moderation, resources/bookmarks, telehealth, account deletion cascade. **Client (14 tests):** protected route redirect, login/register validation, cycle & symptom form validation, empty dashboard, API error display, recommendation card, error-message mapping. Tests use synthetic fixtures only.

Results on 2026-10-27: server tests passed, client 14/14 passed, client production build succeeded; manual run against a local MongoDB confirmed registration, record creation, dashboard charts and all app pages loading with no errors.

## 20. Disclaimer
PCOS Care is for informational, educational and self-management purposes only. It does not provide medical advice, diagnosis or treatment and does not replace professional healthcare. If you are worried about your health or in an emergency, contact a healthcare professional or local emergency services.

## 21. Contributing
Fork the repository → create a branch (`git checkout -b feature/my-change`) → make changes with tests → run `npm test` in `server` and `client` plus `npm run build` → open a pull request describing the change. Do not commit `.env` files or real health data.

## 22. License
No license has been selected yet; all rights are reserved until one is added.
