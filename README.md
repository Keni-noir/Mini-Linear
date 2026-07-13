# Mini Issue Tracker

A full-stack issue tracking application built for the Full Stack Developer technical assessment. Authenticated users can create, assign, filter, and manage issues through a dashboard modeled on Linear's interface.

**Live URL:** https://mini-linear-ten.vercel.app
**Repository:** https://github.com/Keni-noir/Mini-Linear

---

## Project Overview

Mini Issue Tracker is a Linear-inspired issue management tool. Authenticated users can:

- Register and log in securely
- View a live dashboard of issue counts (total, open, closed, overdue)
- Create, edit, and delete issues with title, description, status, priority, assignee, and due date
- Search issues by title, filter by status/priority, and sort by newest or oldest
- View a single issue's full detail and edit it in place

Authorization is enforced at the database level: a user can only edit or delete an issue they created or are assigned to, regardless of what the frontend allows.

## Technology Stack

- **Framework:** Next.js 14 (App Router), TypeScript
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL, Supabase Auth, Row Level Security)
- **Deployment:** Vercel
- **Other:** `@supabase/ssr` for cookie-based session handling across Server/Client Components

## Installation

```bash
git clone <your-repo-url>
cd mini-issue-tracker
npm install
```

Create a `.env.local` file in the project root (see Environment Variables below), then run the SQL in [`schema.sql`](#database-schema) inside your Supabase project's SQL editor.

Start the dev server:

```bash
npm run dev
```

Visit `http://localhost:3000/register` to create an account.

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon/publishable key — safe for client-side use under RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only secret key, used solely by `scripts/seed.ts` to bypass RLS for seeding. Never exposed client-side. |

## API Documentation

All responses follow a consistent shape: `{ data, error }`, with appropriate HTTP status codes.

| Method | Endpoint | Description | Auth required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Handled client-side via `supabase.auth.signUp()` | No |
| `POST` | `/api/auth/login` | Handled client-side via `supabase.auth.signInWithPassword()` | No |
| `GET` | `/api/issues` | List issues. Query params: `status`, `priority`, `search`, `sort` (`newest`/`oldest`), `page`, `limit` | Yes (enforced by RLS) |
| `POST` | `/api/issues` | Create an issue. Body: `title` (required), `description`, `status`, `priority`, `assignee_id`, `due_date` | Yes |
| `GET` | `/api/issues/:id` | Get a single issue with joined assignee/creator names | Yes |
| `PUT` | `/api/issues/:id` | Update an issue. Rejected by RLS unless requester is creator or assignee | Yes |
| `DELETE` | `/api/issues/:id` | Delete an issue. Rejected by RLS unless requester is the creator | Yes |

**Status codes used:** `200` success · `201` created · `400` validation/query error · `401` unauthenticated · `404` not found.

## Authentication & Authorization Flow

**Authentication** (verifying identity) and **authorization** (verifying permissions) are handled as two distinct layers built on the same token — not two separate systems.

1. A user registers or logs in via Supabase Auth (`supabase.auth.signUp()` / `signInWithPassword()`).
2. Supabase issues a **signed JWT** containing the user's ID as a claim. This satisfies the assessment's JWT authentication requirement directly — Supabase generates, signs, verifies, and expires these tokens, rather than the app hand-rolling that logic.
3. The JWT is stored in an httpOnly cookie via `@supabase/ssr`, and is automatically attached to every subsequent request (both to Next.js and to Supabase/Postgres directly).
4. `middleware.ts` verifies the session on every request and redirects unauthenticated users away from protected routes (`/dashboard`, `/issues`) — this is route-level protection.
5. At the database level, every Row Level Security policy calls `auth.uid()`, which **decodes the same JWT** to identify the requesting user. Authorization rules (e.g., "only the creator or assignee can update this issue") are evaluated against that decoded claim on every query — not as a separate parallel system, but as policies enforced directly on top of the JWT.

The practical benefit: authorization can't be bypassed by going around the Next.js API layer. Even a direct request to Supabase's REST endpoint (via curl, Postman, or a different client) is still subject to the same RLS policies, because those policies read the JWT itself rather than trusting a header or middleware check that only exists in one code path.

## Architecture Decisions

**Database-enforced authorization over frontend-only checks.** Every write to `issues` is governed by a Postgres Row Level Security policy (e.g., only the creator or assignee can update a row). This means authorization can't be bypassed by calling the API directly — the guarantee lives at the data layer, not the UI.

**Auth data and profile data are separate tables.** Supabase manages `auth.users` internally for credentials and sessions. A companion `profiles` table (same `id`, 1-to-1) holds app-facing fields like `name`, since `auth.users` isn't meant to be queried or joined against directly by application code.

**Status and priority are Postgres enums, not separate lookup tables.** Both are small, fixed sets of values unlikely to change. A dedicated `statuses` table with a foreign key would add join complexity for no real benefit — enums give the same data-integrity guarantee (invalid values are rejected at the database level) with less overhead.

**"Overdue" is computed, not stored.** It's derived from `due_date < today AND status != 'closed'` at read time rather than persisted as a column, since it's a function of two other fields and would otherwise require a background job to keep in sync.

**API routes wrap Supabase queries rather than querying Supabase directly from components.** This centralizes query-building, filtering, and response shaping in one place, and means the database client library isn't a hard dependency of the UI layer.

**Indexes on `status`, `priority`, `due_date`, and `assignee_id`.** These map directly to the filter/sort requirements — without them, filtering requires a full table scan as data grows.

## Assumptions

- A single flat list of issues shared across all authenticated users (no per-team/workspace scoping), since the brief didn't require multi-tenancy. As a result, **newly registered users will see existing seeded/demo issues immediately** — this is expected shared-tracker behavior, not a bug, and mirrors how a real team tracker works (one shared board, not a private list per user).
- One assignee per issue (not multiple), matching Linear's own convention and keeping the schema simpler.
- "Overdue" excludes closed issues — a closed issue past its due date is not flagged as overdue.
- Email confirmation is disabled in Supabase Auth for development/demo purposes, so registration returns an immediately usable session.

## Trade-offs

- **Profile creation happens client-side** (a second `insert` call after `signUp`), not via a database trigger. This is faster to build but means a failed profile insert after a successful signup can leave an orphaned auth user. A `security definer` trigger on `auth.users` would guarantee atomicity — noted below as a future improvement.
- **No optimistic UI updates.** Edits and deletes wait for a server round-trip before reflecting in the UI, which is simpler to reason about but feels slower than an optimistic-update pattern.
- **Title search uses `ILIKE`, not full-text search.** Sufficient for this dataset size; would not scale efficiently to a large issue volume.
- **Error responses don't distinguish "not found" from "forbidden by RLS."** Both currently surface as a generic error, trading precision for simplicity within the time constraint.

## Future Improvements

Given two additional weeks:

- Move profile creation to a Postgres trigger (`security definer`) for atomicity with `auth.users`
- Add teams/workspaces, sub-issues, and labels — closer to Linear's actual data model
- Full-text search (`pg_trgm` or Postgres FTS) instead of `ILIKE`
- Optimistic UI updates for edits and status changes
- Activity history / audit log per issue
- Real-time updates via Supabase Realtime (WebSockets) so multiple users see changes live
- Role-based authorization (e.g., admin vs. member) beyond creator/assignee checks
- Redis caching for dashboard aggregate counts at higher scale
- Automated tests (unit tests for API routes, integration tests for the auth flow)
- CI/CD pipeline with automated deploys on merge to main

## Database Schema

See `schema.sql` in the repository root for the full SQL, including tables, enums, indexes, RLS policies, and grants.
