# Replit Agent Instructions — ARGILETTE MedAuth

I have uploaded a zip file called `medauth-v3-replit.zip`. Please do the following:

## 1. Extract the project
Extract the zip. The project root is inside `medauth-patched/`. Move all files from `medauth-patched/` to the project root so that `package.json` is at the top level.

## 2. Install dependencies
```
npm install
```

## 3. Set up the PostgreSQL database
Create a PostgreSQL database for this project and set the `DATABASE_URL` secret to the connection string.

## 4. Set these Secrets (Environment Variables)
- `DATABASE_URL` — the PostgreSQL connection string from step 3
- `SESSION_SECRET` — generate a random 32-character string
- `ANTHROPIC_API_KEY` — I will provide this
- `RESEND_API_KEY` — I will provide this
- `APP_URL` — set this to the Replit app's public URL (e.g. https://medauth.replit.app)
- `NODE_ENV` — set to `production`

## 5. Run database migrations
```
npm run db:push
```
This will create all tables: `practices`, `users`, `authorizations`, `cpt_codes`, `icd_codes`, `email_verifications`, `password_resets`.

## 6. Seed the superadmin account
```
npm run seed
```
This creates the platform owner account: `info@track-med.com`

## 7. Configure the Run button
Set the run command to:
```
npm run dev
```
Or for production:
```
npm run build && npm start
```

## 8. Verify it works
- The app should load at the Replit public URL
- Login with `info@track-med.com` to access the Admin Portal
- New user registrations create isolated practice accounts automatically

## Tech stack for context
- Frontend: React + TypeScript + Vite + TailwindCSS + shadcn/ui (in `client/`)
- Backend: Node.js + Express + TypeScript (in `server/`)
- Database: PostgreSQL + Drizzle ORM
- Auth: Session-based with express-session
- Port: the app listens on `process.env.PORT` — Replit sets this automatically

## Do NOT change
- `server/routes.ts` — tenant isolation logic is intentional
- `server/storage.ts` — all DB queries are scoped to `practiceId` by design
- `shared/schema.ts` — the `practiceId` columns are required for multi-tenancy
