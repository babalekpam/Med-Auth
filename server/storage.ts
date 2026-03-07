import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  users,
  authorizations,
  type User,
  type InsertUser,
  type Authorization,
  type InsertAuthorization,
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
}

export const storage = new DatabaseStorage();
