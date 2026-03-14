# ARGILETTE MedAuth

Enterprise prior authorization management platform for healthcare practices. Multi-tenant SaaS with AI-driven risk analysis, appeal generation, and payer intelligence.

## Overview
MedAuth helps medical practices manage prior authorization requests with payer intelligence, status tracking, and analytics. Features include smart code matching (CPT/ICD-10), denial risk scoring, automated appeal generation, payer approval rate insights, policy alerts, and HIPAA compliance controls. Multi-tenant architecture scopes all data to `practiceId`.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI + Wouter (routing) + TanStack Query
- **Backend**: Express.js + TypeScript + PostgreSQL (Drizzle ORM)
- **Auth**: Session-based authentication with scrypt password hashing, Google OAuth
- **AI**: Anthropic Claude (claude-sonnet-4-20250514) for medical code suggestions, risk analysis, appeal letters
- **Email**: Resend API (from: info@track-med.com)
- **Multi-tenancy**: All data scoped to `practiceId` — practices table is the tenant boundary

## Key Files
- `shared/schema.ts` - Database schema (practices, users, authorizations, codes, email/password tokens)
- `server/routes.ts` - API endpoints (auth, CRUD, admin, AI, codes) — tenant isolation logic
- `server/storage.ts` - Database operations via Drizzle — all queries scoped to `practiceId`
- `server/seed.ts` - Startup seeder: auto-verifies legacy users, creates super admin accounts, seeds demo data
- `server/seed-superadmin.ts` - Standalone superadmin seeder (info@track-med.com)
- `server/seed-codes.ts` - Medical codes seeder (192 CPT, 159 ICD-10, 138 code pairs)
- `server/ai.ts` - Anthropic Claude integration (code suggestions, risk analysis, appeal generation)
- `server/email.ts` - Resend API email service (verification, password reset, invites)
- `server/tracker-routes.ts` - Visitor & search analytics tracking API routes
- `shared/tracker-schema.ts` - Schema for page_visits and search_events tables
- `client/src/lib/tracker.ts` - Client-side visitor tracking (auto-runs on page load)
- `client/src/pages/site-analytics.tsx` - Site Analytics dashboard page
- `client/src/App.tsx` - Main app with routing and auth guard
- `client/src/lib/auth.tsx` - Auth context provider
- `client/src/hooks/use-medical-codes.ts` - React hooks for medical code API queries
- `client/src/lib/constants.ts` - Payer data, status colors
- `client/src/components/app-sidebar.tsx` - Navigation sidebar
- `client/src/pages/` - All page components

## Pages
- `/` - Landing page (non-authenticated) / Dashboard (authenticated)
- `/auth` - Login/Register page with Google OAuth
- `/submit` - New Auth (prior authorization submission form)
- `/risk-analyzer` - Risk Analyzer (denial risk scoring)
- `/appeals` - Appeal Generator (auto-generate appeal letters)
- `/payer-intel` - Payer Intel (approval rates, denial patterns)
- `/auto-appeals` - Auto Appeals (automated appeal workflow)
- `/denial-intel` - Denial Intel (denial pattern analysis)
- `/policy-alerts` - Policy Alerts (payer policy change notifications)
- `/hipaa` - HIPAA Compliance
- `/history` - Auth History (search/filter records)
- `/analytics` - Analytics (charts and metrics)
- `/team` - Team management
- `/billing` - Billing/subscription
- `/settings` - App settings and profile
- `/admin` - Owner Portal (super admin only)
- `/admin/analytics` - Site Analytics (visitor tracking, search queries, device/referrer breakdowns)
- `/verify-email?token=` - Email verification (public)
- `/forgot-password` - Password reset request (public)
- `/reset-password?token=` - Password reset (public)

## Email System
- Sends from info@track-med.com via Resend API
- **Signup**: Sends verification email with 24-hour expiry link
- **Password Reset**: Sends reset email with 1-hour expiry link
- **Team Invites**: Sends invite email with 48-hour expiry link
- **Direct Payer Submission**: When a prior auth is submitted, a professional HTML email is automatically sent to the payer's prior auth department. Each payer has a designated priorAuthEmail address in PAYER_EMAILS (server/email.ts) and PAYER_DATA (client constants). The submission is tracked via payerSubmittedAt and payerSubmissionId columns on the authorizations table. Email includes insurance coverage details (member ID, group number, plan type, subscriber info) when provided.
- Env var: RESEND_API_KEY

## Google OAuth
- Sign in/up with Google (passport-google-oauth20)
- On first Google login: creates new practice + user, email verified automatically
- If Google email matches existing account: links Google ID to existing account
- Env vars: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET

## Accounts
- Platform superadmin: `info@track-med.com` / `TrackMed2025!` (role: superadmin — manages users and subscriptions)
- User account: `abel@argilette.com` / via SUPER_ADMIN_PASSWORD env var (role: admin — regular practice user)
- Demo user: removed (test data cleaned)

## Database
- PostgreSQL via Drizzle ORM
- Tables: practices, users, authorizations, cpt_codes, icd_codes, code_pairs, email_verifications, password_resets, session, page_visits, search_events
- Authorizations table includes insurance coverage columns: member_id, group_number, subscriber_name, subscriber_dob, plan_type (all nullable)
- Migration: migrations/0002_insurance_coverage.sql

## Stripe Integration
- Real Stripe Checkout for subscription payments
- Plans: Starter ($297/mo), Professional ($497/mo), Enterprise ($997/mo)
- POST /api/billing/upgrade → creates Stripe Checkout session → redirects to Stripe
- POST /api/billing/cancel → cancels Stripe subscription → downgrades to trial
- POST /api/billing/portal → opens Stripe Customer Portal for billing management
- POST /api/webhooks/stripe → handles Stripe webhook events (checkout.session.completed, subscription.updated/deleted)
- practices table has stripe_customer_id and stripe_subscription_id columns
- server/stripe.ts — Stripe SDK integration module
- STRIPE_WEBHOOK_SECRET needed for production webhook verification

## Environment Variables
- DATABASE_URL - PostgreSQL connection string
- SESSION_SECRET - Session encryption key
- ANTHROPIC_API_KEY - Anthropic Claude API key (AI features)
- RESEND_API_KEY - Resend email API key
- STRIPE_SECRET_KEY - Stripe Live secret key (billing)
- STRIPE_WEBHOOK_SECRET - Stripe webhook endpoint secret (optional, for production webhooks)
- GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET - Google OAuth
- SUPER_ADMIN_PASSWORD - abel@argilette.com password
- APP_URL - Production URL (e.g., https://tmbds.com)

## DO NOT CHANGE
- `server/routes.ts` — tenant isolation logic is intentional
- `server/storage.ts` — all DB queries are scoped to `practiceId` by design
- `shared/schema.ts` — the `practiceId` columns are required for multi-tenancy

## Design
- Dark navy sidebar with blue accent colors
- Medical/healthcare professional theme
- Inter font family
