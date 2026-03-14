import { eq, desc, ilike, or, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  users, practices, authorizations,
  cptCodes, icdCodes, codePairs,
  emailVerifications, passwordResets,
  type User, type Practice, type InsertUser,
  type Authorization, type InsertAuthorization,
  type CptCode, type IcdCode,
} from "@shared/schema";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool);

// ─── INTERFACE ────────────────────────────────────────────────────────────────
export interface IStorage {
  // Practices
  createPractice(name: string, ownerId: string): Promise<Practice>;
  getPractice(id: string): Promise<Practice | undefined>;
  getPracticeByOwner(ownerId: string): Promise<Practice | undefined>;
  updatePracticePlan(id: string, plan: string): Promise<void>;
  updatePracticeStripe(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<void>;
  getPracticeByStripeCustomerId(customerId: string): Promise<Practice | undefined>;
  updatePracticeOwner(id: string, ownerId: string): Promise<void>;
  updatePracticeSettings(id: string, updates: Partial<{ name: string; settings: any }>): Promise<void>;
  getAllPractices(): Promise<Practice[]>;

  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<void>;
  linkGoogleAccount(userId: string, googleId: string, profileImageUrl?: string): Promise<void>;
  createGoogleUser(data: {
    googleId: string; email: string; firstName: string; lastName: string;
    profileImageUrl?: string; hashedPassword: string; practiceId: string; practiceName: string;
  }): Promise<User>;
  getAllUsers(): Promise<User[]>;
  getUsersByPractice(practiceId: string): Promise<User[]>;
  removeUserFromPractice(userId: string, practiceId: string): Promise<boolean>;
  updateUser(userId: string, updates: Record<string, any>): Promise<void>;

  // Authorizations — ALL scoped to practiceId
  getAuthorizationsByPractice(practiceId: string): Promise<Authorization[]>;
  getAuthorization(id: string): Promise<Authorization | undefined>;
  createAuthorization(practiceId: string, userId: string, auth: InsertAuthorization): Promise<Authorization>;
  updateAuthorizationStatus(id: string, practiceId: string, status: string): Promise<Authorization | undefined>;
  deleteAuthorization(id: string, practiceId: string): Promise<boolean>;
  getAllAuthorizations(): Promise<Authorization[]>;
  updateAuthorizationStatusAdmin(id: string, status: string): Promise<Authorization | undefined>;
  markPayerSubmitted(id: string, submissionId: string): Promise<void>;

  // Analytics — scoped to practiceId
  getAnalyticsByPractice(practiceId: string): Promise<{
    total: number; approved: number; denied: number; pending: number; appealing: number;
    approvalRate: number; byPayer: Record<string, { total: number; approved: number; denied: number }>;
  }>;

  // Email / Password tokens
  createEmailVerification(userId: string, token: string, expiresAt: Date): Promise<void>;
  getEmailVerification(token: string): Promise<{ userId: string; expiresAt: Date; used: boolean } | undefined>;
  setEmailVerified(userId: string): Promise<void>;
  markEmailVerificationUsed(token: string): Promise<void>;
  createPasswordReset(email: string, token: string, expiresAt: Date): Promise<void>;
  getPasswordReset(token: string): Promise<{ email: string; expiresAt: Date; used: boolean } | undefined>;
  markPasswordResetUsed(token: string): Promise<void>;

  // Codes (global, not tenant-scoped)
  searchCptCodes(query?: string, category?: string): Promise<CptCode[]>;
  searchIcdCodes(query?: string, category?: string): Promise<IcdCode[]>;
  getCodePairsForCpt(cptCode: string): Promise<string[]>;
  getCptCategories(): Promise<string[]>;
  getIcdCategories(): Promise<string[]>;
}

// ─── IMPLEMENTATION ───────────────────────────────────────────────────────────
export class DatabaseStorage implements IStorage {

  // ── Practices ──────────────────────────────────────────────────────────────
  async createPractice(name: string, ownerId: string): Promise<Practice> {
    const [practice] = await db.insert(practices).values({ name, ownerId }).returning();
    return practice!;
  }

  async getPractice(id: string): Promise<Practice | undefined> {
    const [p] = await db.select().from(practices).where(eq(practices.id, id));
    return p;
  }

  async getPracticeByOwner(ownerId: string): Promise<Practice | undefined> {
    const [p] = await db.select().from(practices).where(eq(practices.ownerId, ownerId));
    return p;
  }

  async updatePracticePlan(id: string, plan: string): Promise<void> {
    await db.update(practices).set({ plan }).where(eq(practices.id, id));
  }

  async updatePracticeStripe(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<void> {
    await db.update(practices).set({ stripeCustomerId, stripeSubscriptionId }).where(eq(practices.id, id));
  }

  async getPracticeByStripeCustomerId(customerId: string): Promise<Practice | undefined> {
    const [p] = await db.select().from(practices).where(eq(practices.stripeCustomerId, customerId));
    return p;
  }

  async getAllPractices(): Promise<Practice[]> {
    return db.select().from(practices).orderBy(desc(practices.createdAt));
  }

  // ── Users ──────────────────────────────────────────────────────────────────
  async getUser(id: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.id, id));
    return u;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.username, username));
    return u;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.email, email));
    return u;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.googleId, googleId));
    return u;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [u] = await db.insert(users).values(insertUser).returning();
    return u!;
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, userId));
  }

  async linkGoogleAccount(userId: string, googleId: string, profileImageUrl?: string): Promise<void> {
    await db.update(users).set({
      googleId, profileImageUrl: profileImageUrl ?? undefined, emailVerified: true,
    }).where(eq(users.id, userId));
  }

  async createGoogleUser(data: {
    googleId: string; email: string; firstName: string; lastName: string;
    profileImageUrl?: string; hashedPassword: string; practiceId: string; practiceName: string;
  }): Promise<User> {
    const username = `g_${data.email.split("@")[0]}_${Date.now().toString(36)}`;
    const [u] = await db.insert(users).values({
      username,
      password: data.hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      practiceName: data.practiceName,
      practiceId: data.practiceId,
      emailVerified: true,
      googleId: data.googleId,
      profileImageUrl: data.profileImageUrl ?? null,
    }).returning();
    return u!;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }

  // [TENANT] Only users in the same practice
  async getUsersByPractice(practiceId: string): Promise<User[]> {
    return db.select().from(users)
      .where(eq(users.practiceId, practiceId))
      .orderBy(desc(users.createdAt));
  }

  // [TENANT] Only remove users from own practice
  async removeUserFromPractice(userId: string, practiceId: string): Promise<boolean> {
    const [u] = await db.select().from(users)
      .where(and(eq(users.id, userId), eq(users.practiceId, practiceId)));
    if (!u) return false;
    await db.delete(users).where(eq(users.id, userId));
    return true;
  }

  // ── Authorizations ─────────────────────────────────────────────────────────
  // [TENANT] Primary read — scoped to practiceId
  async getAuthorizationsByPractice(practiceId: string): Promise<Authorization[]> {
    return db.select().from(authorizations)
      .where(eq(authorizations.practiceId, practiceId))
      .orderBy(desc(authorizations.submitted));
  }

  async getAuthorization(id: string): Promise<Authorization | undefined> {
    const [a] = await db.select().from(authorizations).where(eq(authorizations.id, id));
    return a;
  }

  // [TENANT] practiceId stamped at creation — never comes from request body
  async createAuthorization(
    practiceId: string,
    userId: string,
    auth: InsertAuthorization
  ): Promise<Authorization> {
    const authId = `PA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}`;
    const risk = Math.floor(Math.random() * 40) + 10;
    const [created] = await db.insert(authorizations).values({
      ...auth,
      authId,
      practiceId,  // ← stamped from session, never from body
      userId,
      risk,
    }).returning();
    return created!;
  }

  // [TENANT] Update only if practiceId matches
  async updateAuthorizationStatus(id: string, practiceId: string, status: string): Promise<Authorization | undefined> {
    const [updated] = await db.update(authorizations)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(authorizations.id, id), eq(authorizations.practiceId, practiceId)))
      .returning();
    return updated;
  }

  // [TENANT] Delete only if practiceId matches
  async deleteAuthorization(id: string, practiceId: string): Promise<boolean> {
    const result = await db.delete(authorizations)
      .where(and(eq(authorizations.id, id), eq(authorizations.practiceId, practiceId)));
    return (result.rowCount ?? 0) > 0;
  }

  // Superadmin only — returns everything across all tenants
  async getAllAuthorizations(): Promise<Authorization[]> {
    return db.select().from(authorizations).orderBy(desc(authorizations.submitted));
  }

  // [TENANT] Analytics computed from real data scoped to practice
  async getAnalyticsByPractice(practiceId: string): Promise<{
    total: number; approved: number; denied: number; pending: number; appealing: number;
    approvalRate: number; byPayer: Record<string, { total: number; approved: number; denied: number }>;
  }> {
    const auths = await this.getAuthorizationsByPractice(practiceId);
    const total     = auths.length;
    const approved  = auths.filter(a => a.status === "approved").length;
    const denied    = auths.filter(a => a.status === "denied").length;
    const pending   = auths.filter(a => a.status === "pending").length;
    const appealing = auths.filter(a => a.status === "appealing").length;
    const approvalRate = (approved + denied) > 0
      ? Math.round((approved / (approved + denied)) * 100) : 0;

    const byPayer: Record<string, { total: number; approved: number; denied: number }> = {};
    auths.forEach(a => {
      if (!byPayer[a.payer]) byPayer[a.payer] = { total: 0, approved: 0, denied: 0 };
      byPayer[a.payer]!.total++;
      if (a.status === "approved") byPayer[a.payer]!.approved++;
      if (a.status === "denied")   byPayer[a.payer]!.denied++;
    });

    return { total, approved, denied, pending, appealing, approvalRate, byPayer };
  }

  // ── Email / Password ───────────────────────────────────────────────────────
  async createEmailVerification(userId: string, token: string, expiresAt: Date): Promise<void> {
    await db.insert(emailVerifications).values({ userId, token, expiresAt });
  }

  async getEmailVerification(token: string) {
    const [r] = await db.select().from(emailVerifications).where(eq(emailVerifications.token, token));
    return r ? { userId: r.userId, expiresAt: r.expiresAt, used: r.used } : undefined;
  }

  async setEmailVerified(userId: string): Promise<void> {
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, userId));
  }

  async markEmailVerificationUsed(token: string): Promise<void> {
    await db.update(emailVerifications).set({ used: true }).where(eq(emailVerifications.token, token));
  }

  async createPasswordReset(email: string, token: string, expiresAt: Date): Promise<void> {
    await db.insert(passwordResets).values({ email, token, expiresAt });
  }

  async getPasswordReset(token: string) {
    const [r] = await db.select().from(passwordResets).where(eq(passwordResets.token, token));
    return r ? { email: r.email, expiresAt: r.expiresAt, used: r.used } : undefined;
  }

  async markPasswordResetUsed(token: string): Promise<void> {
    await db.update(passwordResets).set({ used: true }).where(eq(passwordResets.token, token));
  }

  // ── Medical Codes (global, not tenant-scoped) ──────────────────────────────
  async searchCptCodes(query?: string, category?: string): Promise<CptCode[]> {
    const conditions = [];
    if (query)    conditions.push(or(ilike(cptCodes.code, `%${query}%`), ilike(cptCodes.description, `%${query}%`))!);
    if (category) conditions.push(eq(cptCodes.category, category));
    const q = db.select().from(cptCodes);
    if (conditions.length === 0) return q.limit(200);
    if (conditions.length === 1) return q.where(conditions[0]!).limit(200);
    return q.where(and(...conditions)).limit(200);
  }

  async searchIcdCodes(query?: string, category?: string): Promise<CptCode[]> {
    const conditions = [];
    if (query)    conditions.push(or(ilike(icdCodes.code, `%${query}%`), ilike(icdCodes.description, `%${query}%`))!);
    if (category) conditions.push(eq(icdCodes.category, category));
    const q = db.select().from(icdCodes);
    if (conditions.length === 0) return q.limit(200);
    if (conditions.length === 1) return q.where(conditions[0]!).limit(200);
    return q.where(and(...conditions)).limit(200);
  }

  async getCodePairsForCpt(cptCode: string): Promise<string[]> {
    const pairs = await db.select().from(codePairs).where(eq(codePairs.cptCode, cptCode));
    return pairs.map(p => p.icdCode);
  }

  async getCptCategories(): Promise<string[]> {
    const r = await db.selectDistinct({ category: cptCodes.category }).from(cptCodes);
    return r.map(x => x.category).sort();
  }

  async getIcdCategories(): Promise<string[]> {
    const r = await db.selectDistinct({ category: icdCodes.category }).from(icdCodes);
    return r.map(x => x.category).sort();
  }

  async updatePracticeOwner(id: string, ownerId: string): Promise<void> {
    await db.update(practices).set({ ownerId }).where(eq(practices.id, id));
  }

  async updatePracticeSettings(id: string, updates: Partial<{ name: string; settings: any }>): Promise<void> {
    await db.update(practices).set(updates as any).where(eq(practices.id, id));
  }

  async updateUser(userId: string, updates: Record<string, any>): Promise<void> {
    await db.update(users).set(updates).where(eq(users.id, userId));
  }

  async updateAuthorizationStatusAdmin(id: string, status: string): Promise<Authorization | undefined> {
    const [updated] = await db.update(authorizations)
      .set({ status, updatedAt: new Date() })
      .where(eq(authorizations.id, id))
      .returning();
    return updated;
  }

  async markPayerSubmitted(id: string, submissionId: string): Promise<void> {
    await db.update(authorizations)
      .set({ payerSubmittedAt: new Date(), payerSubmissionId: submissionId })
      .where(eq(authorizations.id, id));
  }
}

export const storage = new DatabaseStorage();
