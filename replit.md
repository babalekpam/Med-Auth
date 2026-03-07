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

## Demo Account
- Username: `demo` / Password: `demo123`

## Database
- PostgreSQL via Drizzle ORM
- Tables: users, authorizations, session (auto-created by connect-pg-simple)

## Design
- Dark navy sidebar with blue accent colors
- Medical/healthcare professional theme
- Inter font family
- Primary color: hsl(207, 90%, 30%) light / hsl(207, 90%, 50%) dark
