# CampusShelf

**Smart Campus Library, Personalized Recommendations & AI Learning Platform**

A full-stack academic support platform built for university students and library administrators. **CampusShelf** combines digital library workflows, weighted book recommendations, a catalog-grounded AI Academic Advisor, structured 3-stage skill roadmaps, peer collaboration, and enterprise-style admin operations in one cohesive web application.

![React](https://img.shields.io/badge/React-18-2A2A28?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-18+-2A2A28?style=flat-square&logo=node.js&logoColor=8BD35F)
![Express](https://img.shields.io/badge/Express-REST%20API-2A2A28?style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-2A2A28?style=flat-square&logo=mongodb&logoColor=8BD35F)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-2A2A28?style=flat-square&logo=tailwindcss&logoColor=6EC1FF)

---

## Engineering Highlights

Built to go well beyond basic CRUD by solving real operational, reliability, and UX problems:

- **Catalog-Grounded AI Academic Advisor** — Extracts query keywords and expands common academic acronyms (`AI`, `ML`, `DSA`, `DBMS`, `Web`, `Cloud`, `Python`, `UX`) to query live MongoDB inventory and return **clickable `/books/:id` resource cards** with real-time availability — eliminating hallucinated book IDs.
- **Resilient Multi-Provider AI Orchestration** — Automatically routes requests through `OpenAI → Gemini → curated rule-based fallback`, guaranteeing zero-downtime demos and structured, reliable responses even when external AI providers fail or keys are absent.
- **Activity & Audit Log Traceability** — Logs every privileged admin action (`book_created`, `inventory_adjusted`, `books_bulk_imported`, `issue_approved`, `issue_rejected`, `issue_returned`, `fine_marked_*`, `overdue_reminder_sent`, `student_deactivated`, etc.) with actor, category, target, details, and timestamp.
- **Role-Based Access Control (RBAC) & Account Lifecycle** — Strict student/admin route separation enforced by JWT middleware; deactivated students are blocked both at login (`403`) and on all protected API requests (`401`).
- **Weighted Recommendation Engine** — Scores unread catalog books using reading history, declared interests, favorite genres/authors, high-rated categories, popularity, availability, and negative-rating penalties, paired with AI-generated explanations.
- **Operational Admin Workflows** — Fine lifecycle tracking (`none` / `pending` / `paid` / `waived`) that preserves settled statuses on return, one-click overdue reminders, single-source-of-truth KPI aggregation, bulk CSV book import with row-level validation, and a centralized Report Export Center.
- **Atomic Inventory Operations & Concurrency Safety** — Uses atomic MongoDB `findOneAndUpdate` decrements (`availableCopies: { $gt: 0 }`) when approving issues and fulfilling reservations, capped return increments, and delete guards (`409`) to prevent race conditions and negative stock.
- **Security Headers, Rate Limiting & Route-Level Code Splitting** — Custom HTTP security middleware (`security.js`), proxy-aware rate limiting (`trust proxy`) on `/api/auth` and `/api/ai`, safe `401` auto-logout with corrupted-storage recovery, and `React.lazy()` route splitting that cut the initial bundle by **71%** (`882 kB` → `258 kB`, zero Vite warnings).
- **Responsive UX & Performance** — Debounced search (`250ms`), pagination, standardized responsive tables and labeled Recharts visualizations, themed `ConfirmModal`, interactive context-aware assistant widget, live header date/time, unified mobile/desktop design system, and complete loading/empty/error states.

---

## System Architecture

```mermaid
flowchart LR
    U["Student / Admin Browser"] --> FE["React + Vite + Tailwind Frontend"]
    FE -->|REST API + JWT| API["Node.js + Express API"]
    API --> AUTH["JWT Auth & RBAC Middleware"]
    AUTH --> CTRL["Controllers (Books, Issues, Admin, AI, Roadmaps, P2P)"]
    CTRL --> DB[("MongoDB Atlas / Mongoose")]
    CTRL --> AI["AI Orchestrator"]
    AI --> OAI["OpenAI API"]
    AI --> GEM["Gemini API"]
    AI --> FB["Curated Rule-Based Fallback"]
    CTRL --> AUD["Audit Log Service"]
    AUD --> DB
```

---

## Screenshots

> Add your deployed screenshots here before sharing on your resume:
> - `Landing Page` — Hero, pastel feature grid, and animated wave footer
> - `Student Dashboard` — KPI cards, due-date badges, roadmaps, and clickable catalog-grounded AI Advisor
> - `Admin Console` — Operations Control Center, Student Directory, Audit Log, and Report Export Center

---

## Key Features

### Student Portal
- **Library Catalog & Discovery** — Search by keyword, title, author, category, topic, and live availability; view shelf location, ratings, and reviews; persistent requested/reserved button state.
- **Borrowing Lifecycle** — Request issues, track active and `return_requested` loans, view due-date badges (`Due today`, `Due in Xd`, `Overdue`, `Return pending`), renew up to 2 times, request returns, and reserve unavailable titles with queue positions.
- **Personalized Recommendations** — Tailored book suggestions based on profile preferences, reading history, and rating patterns with transparent match reasoning.
- **Skill Learning Roadmaps & Progress Tracker** — Generate 3-stage (`Beginner`, `Intermediate`, `Advanced`) roadmaps for any skill with free YouTube playlists, official docs, courses, articles, practice platforms, and project ideas; check off goals and track completion percentage.
- **Catalog-Grounded AI Academic Advisor** — Context-aware assistant with page-specific quick prompts, rich formatted responses, clickable internal CampusShelf links, external docs links, and live clickable library book cards.
- **Peer Collaboration** — **Study Circles** (group chat, resource upvoting, and **Study Notes file uploads** up to 5 MB with one-click downloads) and **Shadow Library** (peer-to-peer textbook sharing and borrow requests).
- **Notifications & Profile** — Automated overdue fine alerts, librarian reminders, return/reservation updates, and editable learning preferences.

### Admin Console
- **Operations Control Center** — Single-source-of-truth KPIs (titles, copies, issued, overdue, active students, reservations, pending approvals, low stock, fine exposure) and interactive Recharts analytics.
- **Book & Inventory Management** — Add, edit, delete, quick-adjust stock (with guard preventing `totalCopies` from dropping below issued copies), blank-ISBN-safe persistence, full-catalog filter dropdowns, debounced search, pagination, **Sample CSV** template, and **Bulk CSV Import** with row-level error reporting.
- **Issue & Fine Management** — Approve, reject, cancel, extend loans, confirm returns, inline fine status tracking (`pending` / `paid` / `waived`), debounced search, and pagination.
- **Overdue Monitor & Reminders** — Track expired loans and penalties with one-click **Send Reminder** notifications pushed directly to students.
- **Reservation Queue** — Fulfill or cancel waitlisted book reservations with automatic student notifications.
- **Student Directory (`/admin/students`)** — Searchable, department-filterable student list showing active loans, overdue count, pending/settled fines, and one-click **Deactivate / Reactivate**.
- **Activity & Audit Log (`/admin/audit-logs`)** — Filterable history of every admin action across books, inventory, issues, fines, reminders, reservations, and student accounts.
- **Centralized Report Export Center (`/admin/reports`)** — Export **Executive Summary**, **Overdue & Fine Reconciliation**, **Inventory & Low-Stock Procurement**, and **Audit Log Trail** as CSV, plus full **JSON** and **Print** views.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM, Recharts, lucide-react |
| **Backend** | Node.js, Express.js, Mongoose, JWT, bcryptjs |
| **Database** | MongoDB / MongoDB Atlas |
| **AI Integration** | OpenAI API, Google Gemini API, curated deterministic fallback |
| **Deployment** | Vercel (Frontend), Render (Backend via `render.yaml`), MongoDB Atlas |

---

## Project Structure

```txt
smart-academic-support-system/
  backend/
    src/
      config/          Environment validation & MongoDB connection
      controllers/     Business logic (auth, books, issues, admin, ai, reports, roadmaps, p2p)
      middleware/      JWT authentication, RBAC, security headers, rate limiter & error handling
      models/          Mongoose schemas (User, Book, IssueRequest, AuditLog, Roadmap, etc.)
      routes/          RESTful Express routes
      seed/            Demo data seed scripts
      utils/           Token signing, audit logger, AI orchestrator & fallback
      app.js           Express app configuration
      server.js        Server entry point

  frontend/
    src/
      api/             Fetch API client with auth headers
      components/      Reusable UI (StatCard, BookCard, ConfirmModal, State, StudyBotMascot)
      context/         AuthContext (session & profile updates)
      layouts/         Shared DashboardLayout (sidebar, live clock, alerts, AI Advisor)
      pages/           Landing, Auth, Student Portal & Admin Console pages
      utils/           Formatting helpers
      App.jsx          Protected role-based routing
```

---

## Demo Credentials

After running `npm run seed` inside `backend/`:

| Role | Email | Password |
| --- | --- | --- |
| **Student** | `student@sass.edu` | `student123` |
| **Admin** | `admin@sass.edu` | `admin123` |

---

## Local Setup

### Prerequisites
- Node.js 18+
- npm
- MongoDB (local or MongoDB Atlas URI)

### 1. Backend
```bash
cd smart-academic-support-system/backend
npm install
cp .env.example .env
```

Set `MONGO_URI` and `JWT_SECRET` in `.env` (optional: `OPENAI_API_KEY` or `GEMINI_API_KEY`).

```bash
npm run seed   # Seeds demo users, books, requests, roadmaps & P2P data
npm run dev    # Starts API at http://localhost:5000
```

### 2. Frontend
```bash
cd smart-academic-support-system/frontend
npm install
cp .env.example .env
```

Ensure `.env` has:
```txt
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev    # Starts app at http://localhost:5173
```

---

## API Overview

Base URL: `/api`

- **Auth** — `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/me`, `POST /auth/forgot-password`
- **Books** — `GET /books`, `GET /books/:id`, `GET /books/:id/availability`, `GET /books/admin/stats`, `POST /books`, `POST /books/bulk-import`, `PUT /books/:id`, `PATCH /books/:id/inventory`, `DELETE /books/:id`, `POST /books/:id/rate`
- **Issues & Fines** — `POST /issues/request`, `GET /issues/my`, `GET /issues/all`, `GET /issues/stats`, `GET /issues/overdue`, `PATCH /issues/:id/approve`, `PATCH /issues/:id/reject`, `PATCH /issues/:id/return`, `PATCH /issues/:id/renew`, `PATCH /issues/:id/extend`, `PATCH /issues/:id/cancel`, `POST /issues/:id/remind`, `PATCH /issues/:id/fine`
- **Admin** — `GET /admin/students`, `PATCH /admin/students/:id/status`, `GET /admin/audit-logs`, `GET /reports/admin`
- **Reservations** — `POST /reservations`, `GET /reservations/my`, `GET /reservations/all`, `PATCH /reservations/:id/fulfill`, `PATCH /reservations/:id/cancel`
- **Recommendations & Roadmaps** — `GET /recommendations/books`, `POST /roadmaps/generate`, `GET /roadmaps/my`, `PATCH /roadmaps/:id/progress`
- **AI Advisor** — `POST /ai/chat` (returns `reply`, `provider`, and catalog-grounded `matchedBooks`), `GET /ai/status`
- **Notifications** — `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`, `DELETE /notifications/:id`
- **Peer Learning** — `/study-circles/*` and `/p2p/*`

---

## Deployment

- **Backend (Render)**: Root directory `smart-academic-support-system/backend`, build `npm ci --omit=dev`, start `npm start`, health check `/health`, env vars `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL`.
- **Frontend (Vercel)**: Root directory `smart-academic-support-system/frontend`, Vite build `npm run build`, output `dist`, env var `VITE_API_URL=https://<render-backend-domain>/api`.

---

## Engineering Roadmap & Scalability Notes

Planned improvements for production scale:
- **Distributed rate limiting (Redis)** to share limits across multiple backend instances instead of in-memory storage.
- **Cloud object storage (S3 / Cloudinary)** for Study Notes attachments so only signed URLs live in MongoDB.
- **Declarative schema validation (`zod` / `express-validator`)** to centralize request/response validation across all routes.
- **Server-side pagination & query indexing** (`skip`/`limit` + compound indexes) for large multi-campus catalogs.
- **Real-time updates** via WebSockets / Server-Sent Events (SSE) to replace periodic notification polling.
- **Automated test suite** (Jest + Supertest) covering auth/RBAC, issue/return lifecycle, fine status preservation, and bulk CSV import validation.
- **Production hardening** — Gate demo login prefill behind a non-production environment flag and replace demo password reset with signed email tokens.

---

