/**
 * Seeds a superadmin account for info@track-med.com
 * Run: npx tsx server/seed-superadmin.ts
 */
import { db } from "./storage";
import { users, practices } from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { eq } from "drizzle-orm";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function seed() {
  const email = process.env.SUPERADMIN_EMAIL || "info@track-med.com";
  const password = process.env.SUPERADMIN_PASSWORD || "TrackMed2025!";

  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    console.log(`[seed] Superadmin ${email} already exists.`);
    process.exit(0);
  }

  // Create platform practice
  const [practice] = await db.insert(practices).values({
    name: "Track-Med Billing Solutions",
    plan: "enterprise",
    ownerId: "temp",
  }).returning();

  // Create superadmin user
  const [user] = await db.insert(users).values({
    username: "superadmin",
    password: await hashPassword(password),
    firstName: "Track-Med",
    lastName: "Admin",
    email,
    practiceName: "Track-Med Billing Solutions",
    practiceId: practice!.id,
    role: "superadmin",
    emailVerified: true,
  }).returning();

  // Update practice ownerId
  await db.update(practices).set({ ownerId: user!.id }).where(eq(practices.id, practice!.id));

  console.log(`[seed] ✅ Superadmin created: ${email}`);
  console.log(`[seed] Practice: ${practice!.id}`);
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
