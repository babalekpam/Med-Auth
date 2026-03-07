import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { insertAuthorizationSchema } from "@shared/schema";
import connectPgSimple from "connect-pg-simple";
import { suggestMedicalCodes, analyzeRiskAI, generateAppealLetterAI } from "./ai";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const buf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(Buffer.from(hashed, "hex"), buf);
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

async function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "superadmin") {
    return res.status(403).json({ message: "Super admin access required" });
  }
  next();
}

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const PgSession = connectPgSimple(session);

  app.set("trust proxy", 1);

  app.use(
    session({
      store: new PgSession({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    })
  );

  app.post("/api/register", async (req, res) => {
    try {
      const { username, password, firstName, lastName, email, practiceName } = req.body;
      if (!username || !password || !firstName || !lastName || !email || !practiceName) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "An account with this email already exists" });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        firstName,
        lastName,
        email,
        practiceName,
      });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username/email and password required" });
      }

      let user = await storage.getUserByUsername(username);
      if (!user) {
        user = await storage.getUserByEmail(username);
      }
      if (!user || !(await comparePasswords(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ ok: true });
    });
  });

  app.get("/api/user", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const { password: _, ...safeUser } = user;
    res.json(safeUser);
  });

  app.get("/api/authorizations", requireAuth, async (req, res) => {
    const currentUser = await storage.getUser(req.session.userId!);
    if (currentUser?.role === "superadmin") {
      const auths = await storage.getAllAuthorizations();
      return res.json(auths);
    }
    const auths = await storage.getAuthorizationsByUser(req.session.userId!);
    res.json(auths);
  });

  app.post("/api/authorizations", requireAuth, async (req, res) => {
    try {
      const parsed = insertAuthorizationSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid authorization data", errors: parsed.error.errors });
      }
      const auth = await storage.createAuthorization(req.session.userId!, parsed.data);
      res.json(auth);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.patch("/api/authorizations/:id/status", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["pending", "approved", "denied", "appealing", "info_requested"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const existing = await storage.getAuthorization(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Authorization not found" });
      }
      const currentUser = await storage.getUser(req.session.userId!);
      if (existing.userId !== req.session.userId && currentUser?.role !== "superadmin") {
        return res.status(403).json({ message: "Not authorized" });
      }
      const auth = await storage.updateAuthorizationStatus(req.params.id, status);
      res.json(auth);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get("/api/codes/cpt", requireAuth, async (req, res) => {
    const q = req.query.q as string | undefined;
    const category = req.query.category as string | undefined;
    const codes = await storage.searchCptCodes(q, category);
    res.json(codes);
  });

  app.get("/api/codes/icd", requireAuth, async (req, res) => {
    const q = req.query.q as string | undefined;
    const category = req.query.category as string | undefined;
    const codes = await storage.searchIcdCodes(q, category);
    res.json(codes);
  });

  app.get("/api/codes/pairs/:cptCode", requireAuth, async (req, res) => {
    const icdCodes = await storage.getCodePairsForCpt(req.params.cptCode);
    res.json(icdCodes);
  });

  app.get("/api/codes/categories", requireAuth, async (_req, res) => {
    const [cptCategories, icdCategories] = await Promise.all([
      storage.getCptCategories(),
      storage.getIcdCategories(),
    ]);
    res.json({ cpt: cptCategories, icd: icdCategories });
  });

  app.get("/api/admin/users", requireSuperAdmin, async (_req, res) => {
    const allUsers = await storage.getAllUsers();
    const safeUsers = allUsers.map(({ password: _, ...u }) => u);
    res.json(safeUsers);
  });

  app.get("/api/admin/authorizations", requireSuperAdmin, async (_req, res) => {
    const allAuths = await storage.getAllAuthorizations();
    res.json(allAuths);
  });

  app.post("/api/ai/suggest-codes", requireAuth, async (req, res) => {
    try {
      const { patientDescription, age, payer } = req.body;
      const suggestion = await suggestMedicalCodes(patientDescription, age, payer);
      res.json(suggestion);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/ai/analyze-risk", requireAuth, async (req, res) => {
    try {
      const { payer, cptCode, cptDescription, icdCode, icdDescription, patientAge, clinicalNotes } = req.body;
      const analysis = await analyzeRiskAI(payer, cptCode, cptDescription, icdCode, icdDescription, patientAge, clinicalNotes);
      res.json(analysis);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/ai/generate-appeal", requireAuth, async (req, res) => {
    try {
      const { patientName, patientDOB, payer, cptCode, cptDescription, icdCode, icdDescription, physician, clinicalNotes, denialReason, urgency } = req.body;
      const letter = await generateAppealLetterAI(patientName, patientDOB, payer, cptCode, cptDescription, icdCode, icdDescription, physician, clinicalNotes, denialReason, urgency);
      res.json({ letter });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  return httpServer;
}
