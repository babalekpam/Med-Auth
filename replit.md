# ARGILETTE MedAuth

Enterprise prior authorization management platform for healthcare practices. Fully automated PA workflows with AI-driven risk analysis, appeal generation, and payer intelligence.

## Overview
MedAuth helps medical practices manage prior authorization requests with payer intelligence, status tracking, and analytics. Features include smart code matching (CPT/ICD-10), denial risk scoring, automated appeal generation, payer approval rate insights, policy alerts, and HIPAA compliance controls.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI + Wouter (routing) + TanStack Query
- **Backend**: Express.js + TypeScript + PostgreSQL (Drizzle ORM)
- **Auth**: Session-based authentication with scrypt password hashing, trust proxy for production

## Key Files
- `shared/schema.ts` - Database schema (users, authorizations)
- `server/routes.ts` - API endpoints (auth, CRUD for authorizations, admin routes)
- `server/storage.ts` - Database operations via Drizzle
- `server/seed.ts` - Demo data seeder + super admin creation
- `client/src/App.tsx` - Main app with routing and auth guard
- `client/src/lib/auth.tsx` - Auth context provider
- `client/src/lib/constants.ts` - Payer data, CPT/ICD codes, status colors
- `client/src/components/app-sidebar.tsx` - Navigation sidebar (14 items + admin)
- `client/src/pages/` - All page components

## Pages (14 main tabs + admin)
- `/` - Dashboard with stats and recent authorizations
- `/submit` - New Auth (prior authorization submission form)
- `/risk-analyzer` - Risk Analyzer (denial risk scoring by CPT/ICD/payer)
- `/appeals` - Appeal Generator (auto-generate appeal letters for denied auths)
- `/payer-intel` - Payer Intel (approval rates, denial patterns by payer)
- `/auto-appeals` - Auto Appeals (automated appeal workflow tracking + config)
- `/denial-intel` - Denial Intel (denial pattern analysis and recommendations)
- `/policy-alerts` - Policy Alerts (payer policy change notifications)
- `/hipaa` - HIPAA Compliance information
- `/history` - Auth History (search/filter authorization records)
- `/analytics` - Analytics (performance metrics and charts)
- `/team` - Team management
- `/billing` - Billing/subscription info
- `/settings` - App settings and profile
- `/admin` - Owner Portal (super admin only)

## Accounts
- Demo user: `demo` / `demo123`
- Super admin: `abel@argilette.com` / password via SUPER_ADMIN_PASSWORD env var (role: superadmin)
- Login supports both username and email

## Super Admin Features
- Owner Portal page with platform-wide stats, user list, and all authorizations
- Sidebar shows "ADMINISTRATION" section with Owner Portal link (superadmin only)
- Super admin sees ALL authorizations on dashboard/history/analytics pages
- Super admin can update status on any authorization (not ownership-restricted)
- Admin API routes: GET /api/admin/users, GET /api/admin/authorizations

## Database
- PostgreSQL via Drizzle ORM
- Tables: users, authorizations, session (auto-created by connect-pg-simple)

## Design
- Dark navy sidebar with blue accent colors
- Medical/healthcare professional theme
- Inter font family
- Primary color: hsl(207, 90%, 30%) light / hsl(207, 90%, 50%) dark
