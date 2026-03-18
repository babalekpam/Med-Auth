import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { insertAuthorizationSchema } from "@shared/schema";
import connectPgSimple from "connect-pg-simple";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { suggestMedicalCodes, analyzeRiskAI, generateAppealLetterAI } from "./ai";
import { sendVerificationEmail, sendPasswordResetEmail, generateToken, getTokenExpiry, sendPayerSubmission, sendAppealEmail, PAYER_EMAILS } from "./email";
import { createCheckoutSession, cancelSubscription, createPortalSession, handleWebhook } from "./stripe";
import { registerTrackerRoutes } from "./tracker-routes";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  if (!hashed || !salt) return false;
  const buf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(Buffer.from(hashed, "hex"), buf);
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });
  next();
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });
  const user = await storage.getUser(req.session.userId);
  if (!user || (user.role !== "admin" && user.role !== "superadmin"))
    return res.status(403).json({ message: "Admin access required" });
  next();
}

async function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "superadmin")
    return res.status(403).json({ message: "Super admin access required" });
  next();
}

declare module "express-session" {
  interface SessionData { userId: string; }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  app.get("/og-image.png", (req, res) => {
    const candidates: string[] = [];
    const cwd = process.cwd();
    
    candidates.push(path.resolve(cwd, "client", "public", "og-image.png"));
    candidates.push(path.resolve(cwd, "dist", "public", "og-image.png"));
    
    try {
      const dir = path.dirname(new URL(import.meta.url).pathname);
      candidates.push(path.resolve(dir, "public", "og-image.png"));
      candidates.push(path.resolve(dir, "..", "client", "public", "og-image.png"));
      candidates.push(path.resolve(dir, "..", "dist", "public", "og-image.png"));
    } catch {}
    
    if (typeof __dirname !== "undefined") {
      candidates.push(path.resolve(__dirname, "public", "og-image.png"));
      candidates.push(path.resolve(__dirname, "..", "client", "public", "og-image.png"));
    }

    for (const p of candidates) {
      if (fs.existsSync(p)) {
        res.set("Cache-Control", "public, max-age=86400");
        return res.type("image/png").sendFile(p);
      }
    }
    console.log("og-image.png NOT FOUND. cwd=" + cwd + ", candidates=" + JSON.stringify(candidates));
    res.status(404).send("Not found");
  });

  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://tmbds.com/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://tmbds.com/auth</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://tmbds.com/forgot-password</loc><changefreq>monthly</changefreq><priority>0.3</priority></url>
</urlset>`);
  });

  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").send(`User-agent: facebookexternalhit
Allow: /

User-agent: Twitterbot
Allow: /

User-agent: LinkedInBot
Allow: /

User-agent: WhatsApp
Allow: /

User-agent: Slackbot
Allow: /

User-agent: *
Allow: /
Disallow: /submit
Disallow: /history
Disallow: /appeals
Disallow: /analytics
Disallow: /settings
Disallow: /billing
Disallow: /team
Disallow: /admin
Disallow: /risk-analyzer
Disallow: /payer-intel
Disallow: /auto-appeals
Disallow: /denial-intel
Disallow: /policy-alerts
Disallow: /hipaa
Disallow: /verify-email
Disallow: /reset-password

Sitemap: https://tmbds.com/sitemap.xml`);
  });

  const PgSession = connectPgSimple(session);
  app.set("trust proxy", 1);
  app.use(session({
    store: new PgSession({ conString: process.env.DATABASE_URL, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7*24*60*60*1000, httpOnly: true, secure: process.env.NODE_ENV==="production", sameSite: "lax" },
  }));

  // Google OAuth
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    const callbackURL = `${process.env.APP_URL || "https://app.track-med.com"}/api/auth/google/callback`;
    passport.use(new GoogleStrategy(
      { clientID: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, callbackURL },
      async (_at, _rt, profile, done) => {
        try {
          const googleId = profile.id;
          const email = profile.emails?.[0]?.value;
          const firstName = profile.name?.givenName || "User";
          const lastName = profile.name?.familyName || "";
          const profileImageUrl = profile.photos?.[0]?.value;
          let user = await storage.getUserByGoogleId(googleId);
          if (user) return done(null, user);
          if (email) {
            user = await storage.getUserByEmail(email);
            if (user) { await storage.linkGoogleAccount(user.id, googleId, profileImageUrl); return done(null, (await storage.getUser(user.id))!); }
          }
          if (!email) return done(null, false, { message: "no_email" });
          const practiceName = `${firstName}'s Practice`;
          const practice = await storage.createPractice(practiceName, "temp");
          const hashedPw = await hashPassword(`google_${randomBytes(32).toString("hex")}`);
          user = await storage.createGoogleUser({ googleId, email, firstName, lastName, profileImageUrl, hashedPassword: hashedPw, practiceId: practice.id, practiceName });
          await storage.updatePracticeOwner(practice.id, user.id);
          return done(null, user);
        } catch (err) { return done(err as Error); }
      }
    ));
    passport.serializeUser((user: any, done) => done(null, user.id));
    passport.deserializeUser(async (id: string, done) => { try { done(null, await storage.getUser(id)||null); } catch(e) { done(e); } });
    app.use(passport.initialize());
    app.use(passport.session());
    app.get("/api/auth/google", passport.authenticate("google", { scope: ["profile","email"] }));
    app.get("/api/auth/google/callback", passport.authenticate("google", { failureRedirect: "/?error=google_auth_failed" }), (req, res) => {
      const user = req.user as any;
      if (user?.id) req.session.userId = user.id;
      res.redirect("/");
    });
  }

  // Register
  app.post("/api/register", async (req, res) => {
    try {
      const { username, password, firstName, lastName, email, practiceName } = req.body;
      if (!username||!password||!firstName||!lastName||!email||!practiceName) return res.status(400).json({ message: "All fields are required" });
      if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
      if (await storage.getUserByUsername(username)) return res.status(400).json({ message: "Username already taken" });
      if (await storage.getUserByEmail(email.toLowerCase())) return res.status(400).json({ message: "Email already registered" });
      const hashedPassword = await hashPassword(password);
      const practice = await storage.createPractice(practiceName, "temp");
      const user = await storage.createUser({ username, password: hashedPassword, firstName, lastName, email: email.toLowerCase(), practiceName, practiceId: practice.id });
      await storage.updatePracticeOwner(practice.id, user.id);
      const token = generateToken();
      await storage.createEmailVerification(user.id, token, getTokenExpiry(24));
      try { await sendVerificationEmail(email.toLowerCase(), firstName, token); } catch(e: any) { console.error("Email err:", e.message); }
      const { password: _, ...safeUser } = user;
      res.status(201).json({ ...safeUser, practice, verificationEmailSent: true, requiresVerification: true });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  // Login
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username||!password) return res.status(400).json({ message: "Username/email and password required" });
      let user = await storage.getUserByUsername(username);
      if (!user) user = await storage.getUserByEmail(username.toLowerCase());
      const hash = user ? user.password : "invalid.hash";
      const valid = await comparePasswords(password, hash).catch(()=>false);
      if (!user||!valid) return res.status(401).json({ message: "Invalid credentials" });
      if (!user.emailVerified) return res.status(403).json({ message: "Please verify your email before logging in.", emailUnverified: true, email: user.email });
      req.session.userId = user.id;
      const practice = await storage.getPractice(user.practiceId);
      const { password: _, ...safeUser } = user;
      res.json({ ...safeUser, practice });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/logout", (req, res) => { req.session.destroy(() => res.json({ ok: true })); });

  // Email verification
  app.post("/api/verify-email", async (req, res) => {
    try {
      const { token } = req.body;
      if (!token) return res.status(400).json({ message: "Token required" });
      const v = await storage.getEmailVerification(token);
      if (!v) return res.status(400).json({ message: "Invalid link" });
      if (v.used) return res.status(400).json({ message: "Already used" });
      if (new Date() > v.expiresAt) return res.status(400).json({ message: "Link expired" });
      await storage.setEmailVerified(v.userId);
      await storage.markEmailVerificationUsed(token);
      res.json({ message: "Email verified successfully" });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/resend-verification", async (req, res) => {
    try {
      const { email } = req.body;
      const user = await storage.getUserByEmail(email?.toLowerCase());
      if (!user) return res.status(400).json({ message: "No account found" });
      if (user.emailVerified) return res.json({ message: "Already verified" });
      const token = generateToken();
      await storage.createEmailVerification(user.id, token, getTokenExpiry(24));
      await sendVerificationEmail(email, user.firstName, token);
      res.json({ message: "Verification email sent" });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  // Password reset
  app.post("/api/forgot-password", async (req, res) => {
    res.json({ message: "If an account with that email exists, a reset link has been sent." });
    try {
      const user = await storage.getUserByEmail(req.body.email?.toLowerCase());
      if (!user) return;
      const token = generateToken();
      await storage.createPasswordReset(user.email, token, getTokenExpiry(1));
      await sendPasswordResetEmail(user.email, user.firstName, token);
    } catch(e: any) { console.error("[forgot-pw]", e.message); }
  });

  app.post("/api/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      if (!token||!password) return res.status(400).json({ message: "Token and password required" });
      if (password.length < 8) return res.status(400).json({ message: "Password too short" });
      const r = await storage.getPasswordReset(token);
      if (!r||r.used) return res.status(400).json({ message: "Invalid or used reset link" });
      if (new Date() > r.expiresAt) return res.status(400).json({ message: "Link expired" });
      const user = await storage.getUserByEmail(r.email);
      if (!user) return res.status(400).json({ message: "Account not found" });
      await storage.updateUserPassword(user.id, await hashPassword(password));
      await storage.markPasswordResetUsed(token);
      res.json({ message: "Password reset successfully" });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  // ── PROTECTED ──────────────────────────────────────────────────────────────

  // Current user
  app.get("/api/user", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Not found" });
    const { password: _, ...safe } = user;
    res.json({ ...safe, practice: await storage.getPractice(user.practiceId) });
  });

  // Update user profile
  app.patch("/api/user", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const { firstName, lastName, email, practiceName } = req.body;
      const updates: Record<string, any> = {};
      if (typeof firstName === "string" && firstName.trim()) updates.firstName = firstName.trim();
      if (typeof lastName === "string" && lastName.trim()) updates.lastName = lastName.trim();
      if (typeof email === "string" && email.trim()) {
        const newEmail = email.trim().toLowerCase();
        if (newEmail !== user.email) {
          const existing = await storage.getUserByEmail(newEmail);
          if (existing && existing.id !== user.id) return res.status(409).json({ message: "Email already in use" });
          updates.email = newEmail;
        }
      }
      if (Object.keys(updates).length > 0) {
        if (updates.firstName || updates.lastName) {
          updates.practiceName = practiceName?.trim() || user.practiceName;
        }
        await storage.updateUser(user.id, updates);
      }
      if (typeof practiceName === "string" && practiceName.trim() && practiceName.trim() !== user.practiceName) {
        await storage.updatePracticeSettings(user.practiceId, { name: practiceName.trim() });
        if (!updates.practiceName) {
          await storage.updateUser(user.id, { practiceName: practiceName.trim() });
        }
      }
      const updated = await storage.getUser(user.id);
      if (!updated) return res.status(500).json({ message: "Update failed" });
      const { password: _, ...safe } = updated;
      res.json({ ...safe, practice: await storage.getPractice(updated.practiceId) });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  // Authorizations — [TENANT] scoped to practiceId
  app.get("/api/authorizations", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      if (user.role === "superadmin") return res.json(await storage.getAllAuthorizations());
      res.json(await storage.getAuthorizationsByPractice(user.practiceId));
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/authorizations", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const parsed = insertAuthorizationSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Invalid data", errors: parsed.error.errors });
      const created = await storage.createAuthorization(user.practiceId, user.id, parsed.data);

      const payerEmail = PAYER_EMAILS[created.payer];
      if (payerEmail) {
        try {
          const emailResult = await sendPayerSubmission({
            payerEmail,
            payerName: created.payer,
            authId: created.authId,
            patient: created.patient,
            dob: created.dob,
            cpt: created.cpt,
            procedureName: created.procedure,
            icd: created.icd,
            dx: created.dx,
            physician: created.physician,
            practiceName: user.practiceName,
            practiceEmail: user.email,
            urgency: created.urgency,
            notes: created.notes,
            memberId: created.memberId,
            groupNumber: created.groupNumber,
            subscriberName: created.subscriberName,
            subscriberDob: created.subscriberDob,
            planType: created.planType,
          });
          await storage.markPayerSubmitted(created.id, emailResult.id);
          const updated = await storage.getAuthorization(created.id);
          return res.status(201).json(updated || created);
        } catch (emailErr: any) {
          console.error(`[payer-submit] Failed to send to ${payerEmail}:`, emailErr.message);
          return res.status(201).json({ ...created, payerSubmissionError: emailErr.message });
        }
      }

      res.status(201).json(created);
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.patch("/api/authorizations/:id/status", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const { status } = req.body;
      if (!["pending","approved","denied","appealing","info_requested"].includes(status))
        return res.status(400).json({ message: "Invalid status" });
      const updated = await storage.updateAuthorizationStatus(req.params.id, user.role==="superadmin"?"__super__":user.practiceId, status);
      if (!updated) return res.status(404).json({ message: "Not found or access denied" });
      res.json(updated);
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.delete("/api/authorizations/:id", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const deleted = await storage.deleteAuthorization(req.params.id, user.practiceId);
      if (!deleted) return res.status(404).json({ message: "Not found or access denied" });
      res.json({ deleted: true });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/authorizations/:id/send-appeal", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const auth = await storage.getAuthorization(req.params.id);
      if (!auth) return res.status(404).json({ message: "Authorization not found" });
      if (user.role !== "superadmin" && auth.practiceId !== user.practiceId)
        return res.status(403).json({ message: "Access denied" });

      if (auth.status !== "denied" && auth.status !== "appealing")
        return res.status(409).json({ message: `Cannot appeal an authorization with status "${auth.status}". Only denied or appealing authorizations can be appealed.` });

      const { appealText } = req.body;
      if (!appealText || typeof appealText !== "string")
        return res.status(400).json({ message: "Appeal text is required" });

      const payerEmail = PAYER_EMAILS[auth.payer];
      if (!payerEmail)
        return res.status(400).json({ message: `No email configured for ${auth.payer}` });

      let senderPracticeName = user.practiceName;
      let senderEmail = user.email;
      if (user.role === "superadmin" && auth.practiceId !== user.practiceId) {
        const practice = await storage.getPractice(auth.practiceId);
        if (practice) {
          senderPracticeName = practice.name;
          const owner = practice.ownerId ? await storage.getUser(practice.ownerId) : null;
          if (owner) senderEmail = owner.email;
        }
      }

      const emailResult = await sendAppealEmail({
        payerEmail,
        payerName: auth.payer,
        authId: auth.authId,
        patient: auth.patient,
        dob: auth.dob,
        cpt: auth.cpt,
        procedureName: auth.procedure,
        icd: auth.icd,
        dx: auth.dx,
        physician: auth.physician,
        practiceName: senderPracticeName,
        practiceEmail: senderEmail,
        urgency: auth.urgency,
        appealText,
      });

      if (auth.status === "denied") {
        await storage.updateAuthorizationStatus(req.params.id, user.role === "superadmin" ? "__super__" : user.practiceId, "appealing");
      }

      const statusUpdated = auth.status === "denied";
      res.json({ sent: true, emailId: emailResult.id, payerEmail, statusUpdated });
    } catch (e: any) {
      console.error("[appeal-send]", e.message);
      res.status(500).json({ message: e.message });
    }
  });

  // Analytics — [TENANT]
  app.get("/api/analytics", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      res.json(await storage.getAnalyticsByPractice(user.practiceId));
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  // Practice
  app.get("/api/practice", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Not found" });
    res.json(await storage.getPractice(user.practiceId));
  });

  // Team — [TENANT]
  app.get("/api/team", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Not found" });
    const members = await storage.getUsersByPractice(user.practiceId);
    res.json(members.map(({ password: _, ...u }) => u));
  });

  app.post("/api/team/invite", requireAdmin, async (req, res) => {
    try {
      const inviter = await storage.getUser(req.session.userId!);
      if (!inviter) return res.status(401).json({ message: "Not found" });
      const { email, firstName, lastName, role } = req.body;
      if (!email||!firstName||!role) return res.status(400).json({ message: "email, firstName, role required" });
      const emailLower = email.toLowerCase();
      if (await storage.getUserByEmail(emailLower)) return res.status(400).json({ message: "Email already registered" });
      const tempPw = randomBytes(8).toString("hex");
      const practice = await storage.getPractice(inviter.practiceId);
      const newUser = await storage.createUser({
        username: `${emailLower.split("@")[0]}_${Date.now().toString(36)}`,
        password: await hashPassword(tempPw),
        firstName, lastName: lastName||"", email: emailLower,
        practiceName: practice?.name||inviter.practiceName,
        practiceId: inviter.practiceId,
      });
      const appUrl = process.env.APP_URL || "https://app.track-med.com";
      const { password: _, ...safe } = newUser;
      res.status(201).json({ ...safe, inviteUrl: `${appUrl}/accept-invite?email=${encodeURIComponent(emailLower)}&temp=${tempPw}` });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/users/invite", requireAdmin, async (req, res) => { req.url="/api/team/invite"; app.handle(req,res); });

  app.delete("/api/team/:userId", requireAdmin, async (req, res) => {
    try {
      const admin = await storage.getUser(req.session.userId!);
      if (!admin) return res.status(401).json({ message: "Not found" });
      if (req.params.userId === admin.id) return res.status(400).json({ message: "Cannot remove yourself" });
      const removed = await storage.removeUserFromPractice(req.params.userId, admin.practiceId);
      if (!removed) return res.status(404).json({ message: "User not found in your practice" });
      res.json({ removed: true });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  // Billing
  app.get("/api/billing/plan", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Not found" });
    res.json({ plan: (await storage.getPractice(user.practiceId))?.plan||"trial", practiceId: user.practiceId });
  });

  app.post("/api/billing/upgrade", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const validPlans = ["starter", "professional", "enterprise"];
      if (!validPlans.includes(req.body.plan)) return res.status(400).json({ message: "Invalid plan" });

      const practice = await storage.getPractice(user.practiceId);
      if (!practice) return res.status(404).json({ message: "Practice not found" });
      const planOrder: Record<string, number> = { trial: 0, starter: 1, professional: 2, enterprise: 3 };
      if ((planOrder[req.body.plan] || 0) <= (planOrder[practice.plan] || 0)) {
        return res.status(400).json({ message: "Can only upgrade to a higher plan" });
      }

      const appUrl = process.env.APP_URL || `https://${req.headers.host}`;
      const result = await createCheckoutSession(
        user.practiceId,
        req.body.plan,
        user.email,
        `${appUrl}/billing?success=true&plan=${req.body.plan}`,
        `${appUrl}/billing?cancelled=true`,
      );

      if (result === "upgraded") {
        return res.json({ success: true, plan: req.body.plan, upgraded: true });
      }
      res.json({ success: true, url: result });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/billing/cancel", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const practice = await storage.getPractice(user.practiceId);
      if (!practice) return res.status(404).json({ message: "Practice not found" });
      if (practice.plan === "trial") return res.status(400).json({ message: "Already on free trial" });
      await cancelSubscription(user.practiceId);
      res.json({ success: true, plan: "trial" });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/billing/portal", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "Not found" });
      const appUrl = process.env.APP_URL || `https://${req.headers.host}`;
      const url = await createPortalSession(user.practiceId, `${appUrl}/billing`);
      res.json({ url });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/webhooks/stripe", async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!sig || !secret) {
      return res.status(400).json({ message: "Missing signature or webhook secret" });
    }
    try {
      const rawBody = (req as any).rawBody as Buffer;
      if (!rawBody) return res.status(400).json({ message: "Missing raw body for signature verification" });
      await handleWebhook(rawBody, sig as string, secret);
      res.json({ received: true });
    } catch (e: any) {
      console.error("Stripe webhook error:", e.message);
      res.status(400).json({ message: e.message });
    }
  });

  // Medical codes
  app.get("/api/codes/cpt", requireAuth, async (req, res) => res.json(await storage.searchCptCodes(req.query.q as string, req.query.category as string)));
  app.get("/api/codes/icd", requireAuth, async (req, res) => res.json(await storage.searchIcdCodes(req.query.q as string, req.query.category as string)));
  app.get("/api/codes/pairs/:cptCode", requireAuth, async (req, res) => res.json(await storage.getCodePairsForCpt(req.params.cptCode)));
  app.get("/api/codes/categories", requireAuth, async (_req, res) => {
    const [cpt, icd] = await Promise.all([storage.getCptCategories(), storage.getIcdCategories()]);
    res.json({ cpt, icd });
  });

  // AI — all protected
  app.post("/api/ai/suggest-codes", requireAuth, async (req, res) => {
    try { res.json(await suggestMedicalCodes(req.body.patientDescription, req.body.age, req.body.payer)); }
    catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/ai/analyze-risk", requireAuth, async (req, res) => {
    try {
      const { payer, cptCode, cptDescription, icdCode, icdDescription, patientAge, clinicalNotes } = req.body;
      res.json(await analyzeRiskAI(payer, cptCode, cptDescription, icdCode, icdDescription, patientAge, clinicalNotes));
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/ai/generate-appeal", requireAuth, async (req, res) => {
    try {
      const { patientName, patientDOB, payer, cptCode, cptDescription, icdCode, icdDescription, physician, clinicalNotes, denialReason, urgency } = req.body;
      res.json({ letter: await generateAppealLetterAI(patientName, patientDOB, payer, cptCode, cptDescription, icdCode, icdDescription, physician, clinicalNotes, denialReason, urgency) });
    } catch(e: any) { res.status(500).json({ message: e.message }); }
  });

  // Super admin
  app.get("/api/admin/users", requireSuperAdmin, async (_req, res) => {
    res.json((await storage.getAllUsers()).map(({ password: _, ...u }) => u));
  });

  app.get("/api/admin/authorizations", requireSuperAdmin, async (_req, res) => res.json(await storage.getAllAuthorizations()));

  app.get("/api/admin/practices", requireSuperAdmin, async (_req, res) => {
    const [ps, us, as_] = await Promise.all([storage.getAllPractices(), storage.getAllUsers(), storage.getAllAuthorizations()]);
    res.json(ps.map(p => ({ ...p, ownerEmail: us.find(u => u.id===p.ownerId)?.email, memberCount: us.filter(u => u.practiceId===p.id).length, authCount: as_.filter(a => a.practiceId===p.id).length })));
  });

  app.patch("/api/admin/practices/:id/plan", requireSuperAdmin, async (req, res) => {
    if (!["trial","starter","professional","enterprise"].includes(req.body.plan)) return res.status(400).json({ message: "Invalid plan" });
    await storage.updatePracticePlan(req.params.id, req.body.plan);
    res.json({ updated: true });
  });

  app.get("/api/admin/stats", requireSuperAdmin, async (_req, res) => {
    const [ps, us, as_] = await Promise.all([storage.getAllPractices(), storage.getAllUsers(), storage.getAllAuthorizations()]);
    const s=ps.filter(p=>p.plan==="starter").length, p=ps.filter(p=>p.plan==="professional").length, e=ps.filter(p=>p.plan==="enterprise").length;
    res.json({ totalPractices:ps.length, totalUsers:us.length, totalAuths:as_.length, activeSubs:s+p+e, trialCount:ps.filter(p=>p.plan==="trial").length, starterCount:s, proCount:p, entCount:e, mrr:s*297+p*497+e*997 });
  });

  registerTrackerRoutes(app);

  return httpServer;
}
