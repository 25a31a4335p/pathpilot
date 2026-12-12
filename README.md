# PathPilot — India-Wide Career, Opportunity & Skill Intelligence Platform

> **Team LEARNOVA** · Members: **Sritha**, **Jyothsna**, **Sandhya**  
> **Domain:** Open Domain · **Target Market:** India · **Platform:** Responsive Web Application

PathPilot helps learners, job seekers, working employees, freelancers, skilled tradespeople, citizens, entrepreneurs, and career returners across India discover verified-structure opportunities, check hard qualification eligibility separately from skill relevance, explore standardized career roles across **29 Indian industries**, browse **19+ employer categories** (MNCs, banks, construction firms, PSUs, startups, MSMEs, NGOs), and track applications and government schemes from one beginner-friendly workspace.

---

## 1. Architecture & Technology Stack

PathPilot uses a modular monolith backend integrated with a responsive React single-page frontend:

| Layer | Technologies | Directory |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, React Hook Form, Zod, Lucide Icons | `PP-frontend/` |
| **Backend API** | Node.js 24 LTS, TypeScript, Express 5, Zod validation, Argon2id, JWT (`cookie-parser`), Helmet, Pino, Swagger/OpenAPI | `backend/` |
| **Database & ORM** | PostgreSQL 16 (port `5433` in local setup), Prisma ORM 7 (`@prisma/adapter-pg`), normalized migrations & seed | `backend/prisma/` |
| **Testing** | Vitest + Supertest (`tests/unit`, `tests/integration`) | `backend/tests/` |

### Design Identity
PathPilot avoids generic blue/purple templates in favor of an editorial civic-SaaS palette:
**Deep Charcoal**, **Deep Plum**, **Warm Cream**, **Muted Teal**, **Burnt Orange**, and **Restrained Gold** accents, tailored with plain-English "Quick Start" checklists and 1-click preset pills so first-time users can navigate immediately without guesswork.

---

## 2. Core Features & User Modes

### Eight Personalized User Modes (Separated from Admin RBAC)
1. **Student** — Internships, merit scholarships, technical/vocational tracks
2. **Job Seeker** — Entry-to-senior hiring across private, PSU & government pathways
3. **Employee** — Upskilling, internal role transitions & industry switching
4. **Freelancer** — Retainers, independent consulting & GST/MSME project work
5. **Skilled Worker** — ITI, diploma, solar, EV diagnostics & construction trades
6. **Citizen** — Public administration fellowships, civic schemes & local services
7. **Entrepreneur** — MSME support schemes, micro-enterprise operations & business roles
8. **Career Returner** — Structured returnship cohorts, remote & hybrid onboarding roles

Switching user modes updates recommendations and dashboard guidance without ever modifying backend RBAC roles (`user` vs `admin`).

### Comprehensive India-Wide Coverage
- **29 Industries & 305 Sub-Sectors:** Covering Information Technology, Banking/Finance/Insurance (BFSI), Construction & Infrastructure, Manufacturing & Industrial Operations, Healthcare & Medical Sciences, Education & Research, Agriculture & Agribusiness, Retail/E-commerce, Logistics & Supply Chain, Automotive & EV, Energy & Utilities, Telecommunications, Hospitality & Tourism, Government & Public Administration, Defence/Aerospace/Aviation, Media/Entertainment, Legal & Compliance, Consulting, Business Management, Entrepreneurship/Startups/MSMEs, Real Estate, Chemicals/Materials, Mining, Textiles/Fashion, Food Processing/FMCG, Environmental Services, Sports/Fitness, NGOs/Social Impact, and Beauty/Wellness.
- **89 Standardized Job-Role Guides (`/app/roles` & `/app/roles/:slug`):** Normalized `JobRole` + `JobRoleSkill` tables storing all 20 structured role fields (standard title, Indian designations/alternatives, industry, sub-sector, job family, description, responsibilities, technical skills, soft skills, educational qualifications, degree/diploma pathways, certifications/licences, entry requirements, experience band, career progression ladder, related roles, employment types, work environments, keywords, and learning topics).
- **Employer Discovery Directory (`/app/employers`):** Supports MNCs, Indian MNCs, public/private/foreign banks, insurance companies, PSUs, government departments, construction contractors, manufacturing plants, hospitals, educational institutions, research organizations, startups, MSMEs, NGOs, staffing agencies, and independent employers.
- **Opportunity Explorer (`/app/opportunities`):** Beginner 1-click quick-pick presets (`Freshers & Internships`, `10th / 12th / ITI`, `Work From Home`, `MNC & IT`, `Banks & Finance`, `Construction & Field`, `Govt & PSU`) plus multi-facet filtering (sector, sub-sector, state, district, city, qualification, experience, skill, work mode, compensation, deadline window, employer type, company size, job role).
- **Career Intelligence (`/app/career`):** Explainable separation between **Hard Eligibility** (formal qualification, experience, state) and **Recommendation Relevance** (skill & mode match), plus missing-skill gap analysis.
- **Government Schemes & Scholarships (`/app/schemes`):** Includes eligibility criteria, benefits, **Required Documents**, **Step-by-Step Application Procedure**, and official reference links.
- **Learning & Skill Development (`/app/learning`):** Distinguishes **PathPilot Guides** from **External Platform** resources with roadmap enrollment tracking persisted in PostgreSQL.
- **Applications, Profile & Resume (`/app/applications`, `/app/profile`):** Persistent saved items, application stage tracking, personal notes, deadline reminders, and local/abstracted binary resume upload/download (`POST /api/v1/resumes/upload`, `GET /api/v1/resumes/current`).
- **Notifications, Settings & Admin Console (`/app/notifications`, `/app/settings`, `/admin`):** Consent/privacy audit trail, accessibility options, and backend RBAC-protected admin operations (listing creation, verification queue, reported listings, source health, user moderation, audit logs).

---

## 3. Environment Configuration

Copy the example templates before starting locally (never commit actual `.env` files):

### `backend/.env.example` -> `backend/.env`
```env
NODE_ENV=development
PORT=8000
APP_NAME=PathPilot API

# PostgreSQL 16 connection (example uses port 5433 for local co-existence)
DATABASE_URL=postgresql://postgres:<YOUR_DB_PASSWORD>@localhost:5433/pathpilot?schema=public

# Use unique 32+ character random secrets locally and in production
JWT_ACCESS_SECRET=replace-with-secure-32-char-access-secret
JWT_REFRESH_SECRET=replace-with-secure-32-char-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_DAYS=7
COOKIE_SECURE=false
COOKIE_DOMAIN=localhost

FRONTEND_ORIGIN=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
PASSWORD_RESET_EXPIRES_MINUTES=30

STORAGE_DRIVER=local
LOCAL_UPLOAD_DIR=./uploads/resumes
MAX_RESUME_SIZE_MB=5

AI_PROVIDER=rule_based
AI_API_KEY=
```

### `PP-frontend/.env.example` -> `PP-frontend/.env`
```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=PathPilot
VITE_APP_ENV=development
```

---

## 4. Database Setup, Migrations & Seeding (PostgreSQL 16)

1. Ensure PostgreSQL 16 is running and create the database `pathpilot` (the local workspace setup runs on `localhost:5433`).
2. From `backend/`:
   ```bash
   npm install
   npm run prisma:validate
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```
3. Seeding populates:
   - RBAC roles & permissions (`admin`, `user`)
   - All Indian States/UTs and sample districts
   - 29 Industries, 305 Sub-Sectors, and 89 structured Job Roles with `JobRoleSkill` links
   - 22 Organization profiles (including all 19 employer categories)
   - Demonstration opportunities, schemes, courses, career pathways, verification items, and sample accounts (`aarav.demo@pathpilot.in`, `admin@pathpilot.in`; default password defined cleanly by `SEED_DEMO_PASSWORD` or `PathPilot@2026` during local dev seeding).

---

## 5. Running Locally

Start both servers in separate terminals:

**Backend (`http://localhost:8000`):**
```bash
cd backend
npm run dev
```
- Health check: `http://localhost:8000/health`
- Swagger API Docs: `http://localhost:8000/docs`

**Frontend (`http://localhost:5173`):**
```bash
cd PP-frontend
npm install
npm run dev
```

---

## 6. Key API Endpoints (`/api/v1`)

| Module | Method & Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| Health / Docs | `GET /health`, `GET /docs`, `GET /api/v1/openapi.json` | Public | Health check & interactive OpenAPI UI |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password` | Public / Cookie Auth | Argon2id + HttpOnly JWT access/refresh rotation & CSRF protection |
| Profile & Resume | `GET /profile`, `PATCH /profile`, `PUT /profile/mode`, `POST /resumes/upload`, `GET /resumes/current`, `DELETE /resumes/current` | Authenticated | Profile onboarding, mode switching, binary resume storage |
| Taxonomy & Employers | `GET /taxonomy/industries`, `GET /taxonomy/roles`, `GET /taxonomy/roles/:slugOrId`, `GET /employers`, `GET /employers/:id` | Public | 29 industries, sub-sectors, 89 standardized roles & employer discovery |
| Opportunities | `GET /opportunities`, `GET /opportunities/:id`, `GET /opportunities/:id/fit`, `POST /opportunities/:id/report` | Public / Auth for fit & report | Multi-filter search, hard eligibility vs skill relevance, reporting |
| Career / Schemes / Learning | `GET /career/pathways`, `GET /career/recommendations`, `GET /schemes`, `GET /scholarships`, `GET /learning/courses`, `GET /learning/enrollments`, `POST /learning/enrollments/:courseId` | Public / Auth for tracking | Pathways, skill-gap analysis, schemes with documents/steps, course tracking |
| Applications | `GET /applications`, `POST /applications/save/:opportunityId`, `POST /applications/:opportunityId/apply`, `PATCH /applications/:id`, `DELETE /applications/:id` | Authenticated | Saved opportunities, stage updates, notes & reminders |
| Notifications & Settings | `GET /notifications`, `POST /notifications/read-all`, `GET /settings`, `PUT /settings` | Authenticated | Alerts, accessibility, privacy consent logs |
| Admin Console | `GET /admin/snapshot`, `POST /admin/opportunities`, `PATCH /admin/verification/:id`, `PATCH /admin/reports/:id`, `PATCH /admin/sources/:id/toggle`, `PATCH /admin/users/:id/toggle` | Admin RBAC only | Moderation, verification queue, sources & audit logs |

---

## 7. Build, Lint & Test Commands

```bash
# Backend checks
cd backend
npm run typecheck
npm run lint
npm test
npm run build

# Frontend checks
cd PP-frontend
npm run typecheck
npm run lint
npm run build
```

---

## 8. Known Limitations & Unconnected External Integrations

- **Demonstration Seed Data:** Sample jobs, schemes, employers, and salaries are labeled `Demo Sample` / `isDemoData: true` for transparent demonstration. PathPilot does not scrape third-party portals or fabricate official government recruitment notices.
- **External AI Provider:** Career recommendations currently run on an explainable rule-based engine (`AI_PROVIDER=rule_based`). The backend provider boundary exists, while live external LLM calls require setting an authorized provider key.
- **Official Portal APIs & Email Delivery:** Password reset tokens and scheme URLs do not dispatch live SMTP emails or call authenticated external government APIs unless configured.
- **Local Disk Upload Driver:** Binary resumes are stored locally under `backend/uploads/resumes` in dev (`STORAGE_DRIVER=local`); S3 object storage is abstracted for future cloud deployment.
