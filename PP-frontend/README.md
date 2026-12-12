# PathPilot — Frontend (`PP-frontend`)

PathPilot is an India-wide **Career, Opportunity, Scheme & Skill Intelligence Platform** designed to help Students, Job Seekers, Employees, Freelancers, Skilled Workers, Citizens, Entrepreneurs, and Career Returners discover opportunities, evaluate real eligibility vs. skill relevance, identify skill gaps, explore government schemes and scholarships, and manage applications in one unified interface.

---

## Tech Stack

- **Framework:** React 19 + TypeScript (strict mode)
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with custom design tokens
- **Routing:** React Router v7 (`react-router-dom`) with lazy-loaded route chunks
- **Forms & Validation:** React Hook Form + `@hookform/resolvers` + Zod
- **Icons:** Lucide React (`lucide-react`)

---

## Project Structure

```text
PP-frontend/
├── index.html
├── package.json
├── .env.example
├── vite.config.ts
├── eslint.config.js
└── src/
    ├── app/            # App root, AppProviders (session, applications, settings, toasts)
    ├── api/            # API configuration & fetch wrapper (VITE_USE_MOCK / VITE_API_BASE_URL)
    ├── components/
    │   ├── common/     # DemoBanner, VerificationBadge, SearchInput, Pagination, EmptyState, Skeleton
    │   ├── forms/      # FormField wrapper with accessible error/hint rendering
    │   ├── layout/     # PublicLayout, AppShell (sidebar + mobile drawer), AdminShell
    │   └── ui/         # Button, Card, Badge, Input/Select/Textarea, Modal, ProgressBar
    ├── data/           # Clearly labeled demonstration datasets & India geo/sector catalogs
    ├── features/       # Feature modules (landing, auth, onboarding, dashboard, opportunities, career, schemes, learning, applications, profile, notifications, admin)
    ├── hooks/          # useDebounce, usePagination, useDocumentTitle
    ├── routes/         # AppRoutes, ProtectedRoute, AdminRoute
    ├── schemas/        # Zod schemas for auth, profile, applications, reports, admin forms
    ├── services/       # Service adapters + persistent localStorage demo store
    ├── styles/         # Tailwind v4 @theme tokens & accessibility CSS classes
    ├── types/          # Domain TypeScript interfaces
    └── utils/          # Eligibility vs relevance engine, formatting, localStorage helpers
```

---

## Key Capabilities

1. **8 Tailored User Modes (Separate from Admin Permissions):**
   - Student, Job Seeker, Employee, Freelancer, Skilled Worker, Citizen, Entrepreneur, Career Returner.
   - Users select a mode during onboarding and can switch modes anytime from the sidebar or Settings.
2. **Authentication & Onboarding:**
   - Login, Register, Forgot Password, Reset Password, Logout, and 2-step Onboarding.
   - Includes one-click **Demo User** and **Demo Admin** sign-in shortcuts on `/login`.
3. **Opportunity Explorer & Fit Engine:**
   - Supports 12 opportunity categories (`full_time`, `part_time`, `internship`, `apprenticeship`, `govt_recruitment`, `psu`, `freelance`, `gig`, `contract`, `remote`, `graduate_trainee`, `returnship`).
   - Filters for State, District, City, Sector, Qualification, Experience, Skills, Work Mode, Monthly Compensation, and Deadline Window, plus sorting and pagination.
   - **Hard Eligibility vs. Recommendation Relevance:** Explicitly separates formal qualification/experience/location checks from skill/sector relevance scores.
4. **Career Intelligence, Schemes, Learning, Applications & Profile:**
   - Multi-stage career pathways & skill-gap breakdown.
   - Searchable government schemes, scholarships, skill development programs, and entrepreneurship support (explicitly marked as demonstration templates).
   - Course discovery, learning roadmap enrollment, certification tracking, application status tracker with private notes & reminders, and resume/profile management.
5. **Accessibility & Governance:**
   - Live toggles for larger base text, high-contrast surfaces, reduced motion, and preferred language selection.
   - Separate `/admin` console for opportunities, organizations, data sources, verification queue, reported listings, user status, and audit logs.

---

## Environment Configuration

Copy `.env.example` to `.env` if customizing API targets:

```env
VITE_USE_MOCK=true
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=PathPilot
VITE_APP_ENV=development
```

- When `VITE_USE_MOCK=true` (default), PathPilot runs with persistent browser `localStorage` demonstration state and displays clear **Demonstration Mode** notices.
- When `VITE_USE_MOCK=false`, `src/api/client.ts` dispatches authenticated `fetch` requests (`credentials: 'include'`) to `VITE_API_BASE_URL`.

---

## Commands to Run

From inside `PP-frontend/`:

```bash
# Install dependencies (Windows PowerShell note: use npm.cmd if npm.ps1 is restricted)
npm install

# Start development server
npm run dev

# Type-check
npm run typecheck

# Lint
npm run lint

# Production build
npm run build

# Preview production build
npm run preview
```

---

## Expected Backend API Contract (When Connecting Live Services)

| Domain | Endpoints |
| --- | --- |
| Auth | `GET /auth/me`, `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Profile & Settings | `PATCH /profile`, `GET /notifications`, `POST /notifications/read-all`, `GET /settings`, `PUT /settings` |
| Opportunities | `GET /opportunities`, `GET /opportunities/:id`, `POST /opportunities/:id/report` |
| Career / Schemes / Learning | `GET /career/pathways`, `GET /schemes`, `GET /learning/courses`, `GET /learning/enrollments`, `POST /learning/enrollments/:id` |
| Applications | `GET /applications`, `POST /applications/save/:opportunityId`, `POST /applications/:opportunityId/apply`, `PATCH /applications/:id`, `DELETE /applications/:id` |
| Admin (RBAC Enforced on Server) | `GET /admin/snapshot`, `POST /admin/opportunities`, `POST /admin/opportunities/:id/toggle`, `PATCH /admin/verification/:id`, `PATCH /admin/reports/:id`, `POST /admin/sources/:id/toggle`, `POST /admin/users/:id/toggle` |
