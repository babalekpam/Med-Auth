import { eq, desc, ilike, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  users,
  authorizations,
  cptCodes,
  icdCodes,
  codePairs,
  emailVerifications,
  passwordResets,
  type User,
  type InsertUser,
  type Authorization,
  type InsertAuthorization,
  type CptCode,
  type IcdCode,
  type CodePair,
} from "@shared/schema";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  getAuthorizationsByUser(userId: string): Promise<Authorization[]>;
  getAllAuthorizations(): Promise<Authorization[]>;
  getAuthorization(id: string): Promise<Authorization | undefined>;
  createAuthorization(userId: string, auth: InsertAuthorization): Promise<Authorization>;
  updateAuthorizationStatus(id: string, status: string): Promise<Authorization | undefined>;
  createEmailVerification(userId: string, token: string, expiresAt: Date): Promise<void>;
  getEmailVerification(token: string): Promise<{ userId: string; expiresAt: Date; used: boolean } | undefined>;
  markEmailVerified(userId: string): Promise<void>;
  createPasswordReset(email: string, token: string, expiresAt: Date): Promise<void>;
  getPasswordReset(token: string): Promise<{ email: string; expiresAt: Date; used: boolean } | undefined>;
  markPasswordResetUsed(token: string): Promise<void>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<void>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createGoogleUser(data: { googleId: string; email: string; firstName: string; lastName: string; profileImageUrl?: string; hashedPassword: string }): Promise<User>;
  linkGoogleAccount(userId: string, googleId: string, profileImageUrl?: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async getAuthorizationsByUser(userId: string): Promise<Authorization[]> {
    return db
      .select()
      .from(authorizations)
      .where(eq(authorizations.userId, userId))
      .orderBy(desc(authorizations.submitted));
  }

  async getAllAuthorizations(): Promise<Authorization[]> {
    return db
      .select()
      .from(authorizations)
      .orderBy(desc(authorizations.submitted));
  }

  async getAuthorization(id: string): Promise<Authorization | undefined> {
    const [auth] = await db.select().from(authorizations).where(eq(authorizations.id, id));
    return auth;
  }

  async createAuthorization(userId: string, auth: InsertAuthorization): Promise<Authorization> {
    const authId = `PA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const risk = Math.floor(Math.random() * 40) + 10;
    const [created] = await db
      .insert(authorizations)
      .values({
        ...auth,
        authId,
        userId,
        risk,
      })
      .returning();
    return created;
  }

  async updateAuthorizationStatus(id: string, status: string): Promise<Authorization | undefined> {
    const [updated] = await db
      .update(authorizations)
      .set({ status })
      .where(eq(authorizations.id, id))
      .returning();
    return updated;
  }

  async searchCptCodes(query?: string, category?: string): Promise<CptCode[]> {
    let q = db.select().from(cptCodes);
    const conditions = [];
    if (query) {
      conditions.push(or(
        ilike(cptCodes.code, `%${query}%`),
        ilike(cptCodes.description, `%${query}%`)
      ));
    }
    if (category) {
      conditions.push(eq(cptCodes.category, category));
    }
    if (conditions.length > 0) {
      return q.where(conditions.length === 1 ? conditions[0]! : sql`${conditions[0]} AND ${conditions[1]}`);
    }
    return q;
  }

  async searchIcdCodes(query?: string, category?: string): Promise<IcdCode[]> {
    let q = db.select().from(icdCodes);
    const conditions = [];
    if (query) {
      conditions.push(or(
        ilike(icdCodes.code, `%${query}%`),
        ilike(icdCodes.description, `%${query}%`)
      ));
    }
    if (category) {
      conditions.push(eq(icdCodes.category, category));
    }
    if (conditions.length > 0) {
      return q.where(conditions.length === 1 ? conditions[0]! : sql`${conditions[0]} AND ${conditions[1]}`);
    }
    return q;
  }

  async getCodePairsForCpt(cptCode: string): Promise<string[]> {
    const pairs = await db.select().from(codePairs).where(eq(codePairs.cptCode, cptCode));
    return pairs.map(p => p.icdCode);
  }

  async getCptCategories(): Promise<string[]> {
    const result = await db.selectDistinct({ category: cptCodes.category }).from(cptCodes);
    return result.map(r => r.category).sort();
  }

  async getIcdCategories(): Promise<string[]> {
    const result = await db.selectDistinct({ category: icdCodes.category }).from(icdCodes);
    return result.map(r => r.category).sort();
  }

  async setEmailVerified(userId: string): Promise<void> {
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, userId));
  }

  async createEmailVerification(userId: string, token: string, expiresAt: Date): Promise<void> {
    await db.insert(emailVerifications).values({ userId, token, expiresAt });
  }

  async getEmailVerification(token: string): Promise<{ userId: string; expiresAt: Date; used: boolean } | undefined> {
    const [row] = await db.select().from(emailVerifications).where(eq(emailVerifications.token, token));
    return row ? { userId: row.userId, expiresAt: row.expiresAt, used: row.used } : undefined;
  }

  async markEmailVerificationUsed(token: string): Promise<void> {
    await db.update(emailVerifications).set({ used: true }).where(eq(emailVerifications.token, token));
  }

  async createPasswordReset(email: string, token: string, expiresAt: Date): Promise<void> {
    await db.insert(passwordResets).values({ email, token, expiresAt });
  }

  async getPasswordReset(token: string): Promise<{ email: string; expiresAt: Date; used: boolean } | undefined> {
    const [row] = await db.select().from(passwordResets).where(eq(passwordResets.token, token));
    return row ? { email: row.email, expiresAt: row.expiresAt, used: row.used } : undefined;
  }

  async markPasswordResetUsed(token: string): Promise<void> {
    await db.update(passwordResets).set({ used: true }).where(eq(passwordResets.token, token));
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, userId));
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user;
  }

  async createGoogleUser(data: { googleId: string; email: string; firstName: string; lastName: string; profileImageUrl?: string; hashedPassword: string }): Promise<User> {
    const randomUsername = `g_${data.email.split("@")[0]}_${Date.now().toString(36)}`;
    const [user] = await db.insert(users).values({
      username: randomUsername,
      password: data.hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      practiceName: "My Practice",
      emailVerified: true,
      googleId: data.googleId,
      profileImageUrl: data.profileImageUrl || null,
    }).returning();
    return user;
  }

  async linkGoogleAccount(userId: string, googleId: string, profileImageUrl?: string): Promise<void> {
    await db.update(users).set({
      googleId,
      profileImageUrl: profileImageUrl || undefined,
      emailVerified: true,
    }).where(eq(users.id, userId));
  }
}

export const storage = new DatabaseStorage();
