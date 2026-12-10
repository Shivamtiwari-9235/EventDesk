# EventDesk — Event Management & Registration Platform (JavaScript)

An editorial-grade event publishing and registration platform built with Next.js (App Router, JavaScript), Tailwind CSS, Zod, and Supabase.

## Local Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and paste your keys.
3. Run `supabase/migrations/0001_initial_schema.sql`, `0002_submit_registration_rpc.sql`, `0003_admin_moderation_audit.sql`, `0004_event_table_privileges.sql`, and `0005_event_management_table_privileges.sql` in your SQL Editor.
4. Run `supabase/seed.sql` after replacing `<ORG_UUID>`.
5. Start the dev server: `npm run dev`
