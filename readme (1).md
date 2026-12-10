# EventDesk — Event Management & Registration Platform

**EventDesk** is a full-stack event publishing and registration platform built with **Next.js (App Router, JavaScript)**, **Tailwind CSS**, **Zod**, and **Supabase**. Organizations can design custom event landing pages without code, configure dynamic registration forms, manage free ticket capacities with race-safe database locking, track attendee analytics, and issue instant QR ticket passes.

## Tech Stack & Why It Was Chosen

| Layer | Choice | Reason |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router, JavaScript) | Combines server-side rendering for fast public `/event/[slug]` SEO pages, API routes, and an interactive organizer dashboard in one codebase. |
| **Database & Auth** | Supabase (PostgreSQL + Auth + RLS + Storage) | Event management involves strongly relational data (`organizations → events → ticket_categories → registrations`). PostgreSQL provides ACID transactions (`submit_registration` RPC) to prevent ticket overselling, while Row-Level Security (RLS) enforces organization data isolation at the database level. |
| **Styling** | Tailwind CSS | Enables rapid, responsive UI development across mobile, tablet, and desktop without heavy runtime CSS overhead. |
| **Validation** | Zod | Provides a single schema validation layer shared between client forms and server handlers. |
| **Email & QR** | Supabase Edge Function (Resend) + `qrcode` | Generates instant scannable QR ticket passes and sends optional registration confirmation emails. |

## Key Features

### Completed
- **Organization Auth & Onboarding (`/signup`, `/login`):** Email/password authentication, organization profile creation, logo upload (`org-logos` bucket), and server-enforced access control via RLS.
- **Event Desk Dashboard (`/dashboard`):** Displays total events, active events, total registrations, upcoming/past event tabs, recent registrations, and quick event creation.
- **5-Step Event Creation & Management (`/dashboard/events/new`, `/dashboard/events/[id]`):** Basic details, online/in-person venue, timing, guest limit, banner/logo media, publish/unpublish/close controls.
- **No-Code Landing Page Builder:** Two-pane editor with live preview, 3 templates (`Poster`, `Clean`, `Editorial Split`), customizable colors/headings, and modular sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact) with `↑ / ↓` reordering.
- **Dynamic Registration Form Builder:** Custom field types (text, long text, email, phone, number, dropdown, radio, checkbox, date), mandatory/optional toggles, custom options, and Zod validation.
- **Ticket Categories & Atomic Capacity Control:** Multiple free ticket tiers per event with PostgreSQL `submit_registration` RPC locking to prevent overbooking and duplicate email registrations.
- **Public Event Pages & Instant Passes (`/event/[slug]`):** Unauthenticated public pages with live seat counts, form submission, unique registration ID, downloadable **QR ticket pass**, and **`.ics` calendar invite**.
- **Event Analytics & CSV Export (`/api/events/[id]/export`):** Per-event stats, 30-day registration chart, participant search/filter, and UTF-8 BOM formula-safe CSV export.
- **Admin Moderation Panel (`/admin` — Bonus):** Role-gated via `public.admins` (returns `404` to non-admins) to activate/deactivate organizations, take down events with audit reasons, and log actions in `admin_audit_logs`.
- **Automated Tests:** Core unit tests in `tests/core.test.js` via Vitest (`npm test`).

### Skipped / Limitations & Known Issues
- **Drag-and-Drop Reordering:** Section and field reordering uses accessible `↑ / ↓` buttons instead of drag-and-drop for consistent mobile/touch reliability.
- **File Upload Form Field:** File-upload custom field type on public participant forms was skipped in favor of core field validation and QR ticket generation.
- **Confirmation Email (Local Dev):** Requires valid `RESEND_API_KEY` and verified `EMAIL_FROM` domain; without them, registrations still succeed and display the QR pass + `.ics` download on-screen.

## Assumptions Made
- Each authenticated organizer account maps 1:1 to a single organization (`org_id = auth.uid()`).
- All event tickets are free (`price = 0`), so no payment gateway integration is required.
- For local testing without SMTP/email verification limits, Supabase **Confirm email** can be toggled off while keeping **"Allow new users to sign up"** enabled.

## Database Architecture

```mermaid
erDiagram
  organizations ||--o{ events : "hosts"
  events ||--o{ event_sections : "contains"
  events ||--o{ form_fields : "defines"
  events ||--o{ ticket_categories : "offers"
  events ||--o{ registrations : "receives"
  ticket_categories ||--o{ registrations : "allocates"
  admins ||--o{ admin_audit_logs : "records"

  organizations {
    uuid id PK
    text name
    text slug UK
    text logo_url
    boolean is_active
  }
  events {
    uuid id PK
    uuid org_id FK
    text title
    text slug UK
    text status
    text template_style
    timestamptz starts_at
  }
  ticket_categories {
    uuid id PK
    uuid event_id FK
    text name
    int capacity
    int registered_count
  }
  registrations {
    uuid id PK
    uuid event_id FK
    uuid ticket_category_id FK
    text attendee_email
    jsonb answers
  }
```

## Project Structure

```text
event-platform/
├── src/
│   ├── app/
│   │   ├── (marketing)/page.jsx          # Public EventDesk landing page
│   │   ├── login/ & signup/              # Organizer authentication routes
│   │   ├── (dashboard)/dashboard/        # Event Desk, creation wizard & builder
│   │   ├── event/[slug]/                 # Public SSR event page & registration
│   │   ├── admin/                        # Admin moderation panel
│   │   └── api/events/[id]/export/       # Formula-safe CSV export endpoint
│   ├── components/                       # Reusable UI & builder components
│   ├── lib/
│   │   ├── supabase/                     # Browser, server, middleware & admin clients
│   │   └── utils/                        # CSV sanitization, errors & class helpers
│   ├── validators/                       # Shared Zod schemas
│   └── middleware.js                     # Session refresh & route protection
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql       # Core tables, RLS policies & storage buckets
│   │   ├── 0002_submit_registration_rpc.sql
│   │   ├── 0003_admin_moderation_audit.sql
│   │   └── 0004_event_table_privileges.sql
│   ├── functions/send-confirmation-email/
│   └── seed.sql
└── tests/core.test.js
```

## Test Credentials (Demo)
- **Organization Login (`/login`):**
  - **Email:** `demo.organizer01@gmail.com`
  - **Password:** `DemoPass@123`
- *(Note: Create your own test account via `/signup` if running against a fresh Supabase project, or insert a user UUID into `public.admins` to test `/admin`.)*

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` (or `.env`) and fill in your Supabase project credentials:

```env
# Public client configuration (safe for browser bundle)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Server-only variables (optional for local dev; NEVER prefix with NEXT_PUBLIC_)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
RESEND_API_KEY=your-resend-api-key
EMAIL_FROM=EventDesk <noreply@yourdomain.com>
```

> **Security Note:** Never commit `.env` or `.env.local` to Git, and never expose `SUPABASE_SERVICE_ROLE_KEY` in client-side code.

### 3. Apply Supabase Migrations
In your **Supabase Dashboard → SQL Editor**, run the migration files **in order** (one time only):
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_submit_registration_rpc.sql`
3. `supabase/migrations/0003_admin_moderation_audit.sql`
4. `supabase/migrations/0004_event_table_privileges.sql`

*(Optional)* To load sample demo data, replace `<ORG_UUID>` in `supabase/seed.sql` with a valid user/organization UUID from `auth.users` and run it in the SQL Editor.

### 4. Start the Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm start` | Run the production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npm test` | Run unit tests with Vitest |