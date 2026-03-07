# ARGILETTE MedAuth

Enterprise prior authorization management platform for healthcare practices.

## Overview
MedAuth helps medical practices manage prior authorization requests with payer intelligence, status tracking, and analytics. Features include smart code matching (CPT/ICD-10), payer approval rate insights, and HIPAA compliance controls.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI + Wouter (routing) + TanStack Query
- **Backend**: Express.js + TypeScript + PostgreSQL (Drizzle ORM)
- **Auth**: Session-based authentication with scrypt password hashing

## Key Files
- `shared/schema.ts` - Database schema (users, authorizations)
- `server/routes.ts` - API endpoints (auth, CRUD for authorizations)
- `server/storage.ts` - Database operations via Drizzle
- `server/seed.ts` - Demo data seeder
- `client/src/App.tsx` - Main app with routing and auth guard
- `client/src/lib/auth.tsx` - Auth context provider
- `client/src/lib/constants.ts` - Payer data, CPT/ICD codes, status colors
- `client/src/components/app-sidebar.tsx` - Navigation sidebar
- `client/src/pages/` - All page components

## Pages
- `/` - Dashboard with stats and recent authorizations
- `/submit` - New prior authorization form
- `/history` - Authorization history with search/filter
- `/analytics` - Performance metrics and charts
- `/payer-intel` - Payer approval rates and denial patterns
- `/hipaa` - HIPAA compliance information
- `/admin` - Owner Portal (super admin only) — platform-wide user and authorization management

## Accounts
- Demo user: `demo` / `demo123`
- Super admin: `abel@argilette.com` / password via SUPER_ADMIN_PASSWORD env var (role: superadmin)
- Login supports both username and email

## Super Admin Features
- Owner Portal page with platform-wide stats, user list, and all authorizations
- Sidebar shows "ADMINISTRATION" section with Owner Portal link (superadmin only)
- Super admin sees ALL authorizations on dashboard/history/analytics pages
- Super admin can update status on any authorization (not ownership-restricted)
- Admin API routes: GET /api/admin/users, GET /api/admin/authorizations (requireSuperAdmin middleware)

## Database
- PostgreSQL via Drizzle ORM
- Tables: users, authorizations, session (auto-created by connect-pg-simple)

## Design
- Dark navy sidebar with blue accent colors
- Medical/healthcare professional theme
- Inter font family
- Primary color: hsl(207, 90%, 30%) light / hsl(207, 90%, 50%) dark
