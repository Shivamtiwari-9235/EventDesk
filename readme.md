# EventDesk — Event Management & Registration Platform

**EventDesk** is a full-stack event publishing and registration platform built with **Next.js (App Router, JavaScript)**, **Tailwind CSS**, **Zod**, and **Supabase**. Organizations can design custom event landing pages without code, configure dynamic registration forms, manage free ticket capacities with race-safe database locking, track attendee analytics, and issue instant QR ticket passes.

## Key Features

* **Organization Auth & Onboarding (`/signup`, `/login`):** Email/password authentication backed by Supabase Auth with organization profile setup and logo upload via Supabase Storage (`org-logos`).

* **Event Desk Dashboard (`/dashboard`):** Organizer workspace featuring KPI metrics, 30-day registration trends, and quick switching across upcoming, draft, and past events.

* **No-Code Landing Page Builder (`/dashboard/events/[id]`):** Live two-pane editor supporting 3 editorial templates (`Poster`, `Clean`, `Editorial Split`) and modular content sections (Hero, About, Schedule, Speakers, FAQ) with touch-friendly `↑ / ↓` reordering.

* **Dynamic Registration Form Builder:** Add custom form fields (text, email, phone, dropdown, checkbox, etc.) validated consistently on both client and server using Zod.

* **Ticket Categories & Atomic Capacity Control:** Define multiple free ticket tiers with capacity limits enforced atomically inside PostgreSQL via the `submit_registration` `SECURITY DEFINER` RPC—preventing overselling and duplicate registrations per email.

* **Public Event Pages & Instant Passes (`/event/[slug]`):** Server-rendered public event pages where attendees register and immediately receive a scannable **QR ticket pass**, an **`.ics` calendar invite**, and an optional confirmation email via Supabase Edge Functions (Resend).

* **Formula-Safe CSV Export (`/api/events/[id]/export`):** Exports attendee lists with UTF-8 BOM support for Excel and automatic formula-injection neutralization (`=`, `+`, `-`, `@` prefixes).

* **Admin Moderation Panel (`/admin`):** Role-gated moderation dashboard (`public.admins`, returning `404` to non-admins) for toggling organization status, taking down events with audit reasons, and recording actions in `admin_audit_logs`.

## Tech Stack

* **Frontend & Routing:** Next.js 15 (App Router, JavaScript `.js`/`.jsx`), React 18, Tailwind CSS, Lucide React

* **Validation & Utilities:** Zod, `qrcode`

* **Backend & Database:** Supabase (PostgreSQL, Auth, Row-Level Security, Storage, Edge Functions)

* **Testing:** Vitest

## Database Architecture

```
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

```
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

## Local Setup

### 1. Install Dependencies

```
npm install

```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in your Supabase project credentials:

```
# Public client configuration (safe for browser bundle)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_APP_URL=http://localhost:3000



```

> **Security Note:** Never commit `.env` or `.env.local` to Git, and never expose `SUPABASE_SERVICE_ROLE_KEY` in client-side code.

### 3. Apply Supabase Migrations

In your **Supabase Dashboard → SQL Editor**, run the migration files **in order** (one time only):

1. `supabase/migrations/0001_initial_schema.sql`

2. `supabase/migrations/0002_submit_registration_rpc.sql`

3. `supabase/migrations/0003_admin_moderation_audit.sql`

4. `supabase/migrations/0004_event_table_privileges.sql`

*(Optional)* To load sample demo data, replace `<ORG_UUID>` in `supabase/seed.sql` with a valid user/organization UUID from `auth.users` and run it in the SQL Editor.

*(Tip for local testing)*: In **Supabase Dashboard → Authentication → Sign In / Providers → Email**, keep **"Allow new users to sign up"** enabled. You can toggle **"Confirm email"** off during local testing if you want instant login without email verification.

### 4. Start the Development Server

```
npm run dev

```

Open `http://localhost:3000` in your browser.

## Available Scripts

| Command | Description | 
| ----- | ----- | 
| `npm run dev` | Start the Next.js development server | 
| `npm run build` | Build the production bundle | 
| `npm start` | Run the production server | 
| `npm run lint` | Run Next.js ESLint checks | 
| `npm test` | Run unit tests with Vitest | 

## Security Highlights

* **Row-Level Security (RLS):** Enforced across all public tables so organizers can only view and modify their own events and attendee records.

* **Atomic Registration RPC:** Ticket capacity decrements and duplicate email checks execute inside a single PostgreSQL transaction (`submit_registration`).

* **CSV Formula Neutralization:** Exported attendee cells starting with `=`, `+`, `-`, or `@` are prefixed with `'` to prevent spreadsheet formula execution.