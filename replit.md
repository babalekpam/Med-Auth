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
- `server/email.ts` - Email service (nodemailer + Plesk SMTP) for verification and password reset
- `server/seed-codes.ts` - Medical codes seeder (192 CPT, 159 ICD-10, 138 code pairs)
- `client/src/hooks/use-medical-codes.ts` - React hooks for medical code API queries
- `client/src/lib/constants.ts` - Payer data, status colors
- `client/src/components/app-sidebar.tsx` - Navigation sidebar (14 items + admin)
- `client/src/pages/landing-page.tsx` - Public landing page (hero, features, testimonials, pricing, FAQ)
- `client/src/pages/` - All page components

## Pages (landing + 14 main tabs + admin)
- `/` - Landing page (non-authenticated) / Dashboard (authenticated)
- `/auth` - Login/Register page with Google OAuth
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

## Public Pages (no auth required)
- `/verify-email?token=` - Email verification page
- `/forgot-password` - Password reset request form
- `/reset-password?token=` - Password reset form

## Email System
- Sends from info@track-med.com via Plesk SMTP (nodemailer)
- **Signup**: Sends verification email with 24-hour expiry link
- **Password Reset**: Sends reset email with 1-hour expiry link
- Env vars: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
- API routes: POST /api/verify-email, POST /api/resend-verification, POST /api/forgot-password, POST /api/reset-password
- Users table has `emailVerified` boolean field
- Professional HTML email templates with ARGILETTE branding

## Google OAuth
- Users can sign in/sign up with Google (passport-google-oauth20)
- Google OAuth routes: GET /api/auth/google (initiate), GET /api/auth/google/callback (callback)
- On first Google login: creates new user with auto-generated username, email verified automatically
- If Google email matches existing account: links Google ID to existing account
- Users table has `googleId` and `profileImageUrl` fields
- Env vars: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
- Callback URLs configured for both dev (replit.dev) and prod (tmbds.com)

## Accounts
- Demo user: `demo` / `demo123` (email verified)
- Super admin: `abel@argilette.com` / password via SUPER_ADMIN_PASSWORD env var (role: superadmin, email verified)
- Login supports username, email, and Google OAuth

## Super Admin Features
- Owner Portal page with platform-wide stats, user list, and all authorizations
- Sidebar shows "ADMINISTRATION" section with Owner Portal link (superadmin only)
- Super admin sees ALL authorizations on dashboard/history/analytics pages
- Super admin can update status on any authorization (not ownership-restricted)
- Admin API routes: GET /api/admin/users, GET /api/admin/authorizations

## Database
- PostgreSQL via Drizzle ORM
- Tables: users, authorizations, session, cpt_codes, icd_codes, code_pairs, email_verifications, password_resets

## Medical Codes API
- GET /api/codes/cpt?q=&category= — search CPT codes (192 codes across 20 categories)
- GET /api/codes/icd?q=&category= — search ICD-10 codes (159 codes across 13 categories)
- GET /api/codes/pairs/:cptCode — get valid ICD codes for a CPT code (138 pairings)
- GET /api/codes/categories — get all CPT and ICD categories
- Frontend uses useCptCodes, useIcdCodes, useCodePairs, useCodeCategories hooks
- New Auth page has searchable code selectors with auto-suggestion of ICD codes based on selected CPT

## AI-Powered Automation (OpenAI Integration)
- **POST /api/ai/suggest-codes** — AI auto-completes form based on patient description
  - Input: patientDescription, age (optional), payer (optional)
  - Output: CPT code, ICD codes, descriptions, and clinical justification
- **POST /api/ai/analyze-risk** — AI-driven denial risk assessment
  - Input: payer, CPT code, ICD code, descriptions, clinical notes (optional)
  - Output: Risk score (0-100), risk level, denial likelihood, specific denial reasons, recommendations
- **POST /api/ai/generate-appeal** — AI-generated professional appeal letters
  - Input: patient info, codes, clinical notes, denial reason, urgency
  - Output: Personalized appeal letter with medical evidence and clinical justification
- All AI endpoints require authentication
- Uses Claude (via OpenAI integration) for medical expertise and natural language generation

## Design
- Dark navy sidebar with blue accent colors
- Medical/healthcare professional theme
- Inter font family
- Primary color: hsl(207, 90%, 30%) light / hsl(207, 90%, 50%) dark
