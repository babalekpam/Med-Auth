import { db } from "./storage";
import { users, practices, authorizations, emailVerifications } from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { eq } from "drizzle-orm";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function seedDatabase() {
  const legacyAuths = await db.select({ id: authorizations.id }).from(authorizations).where(eq(authorizations.practiceId, "legacy"));
  if (legacyAuths.length > 0) {
    await db.delete(authorizations).where(eq(authorizations.practiceId, "legacy"));
    console.log(`Cleaned up ${legacyAuths.length} legacy demo authorizations.`);
  }

  const legacyUsers = await db.select().from(users).where(eq(users.practiceId, "legacy"));
  for (const u of legacyUsers) {
    const practiceName = u.practiceName || `${u.firstName}'s Practice`;
    const [practice] = await db.insert(practices).values({
      name: practiceName,
      plan: "enterprise",
      ownerId: u.id,
    }).returning();
    await db.update(users).set({ practiceId: practice!.id }).where(eq(users.id, u.id));
    console.log(`Repaired legacy practiceId for ${u.email} -> practice ${practice!.id} (${practiceName})`);
  }

  const unverifiedUsers = await db.select({ id: users.id }).from(users).where(eq(users.emailVerified, false));
  for (const u of unverifiedUsers) {
    const [hasToken] = await db.select({ id: emailVerifications.id }).from(emailVerifications).where(eq(emailVerifications.userId, u.id)).limit(1);
    if (!hasToken) {
      await db.update(users).set({ emailVerified: true }).where(eq(users.id, u.id));
    }
  }

  const existingUsers = await db.select().from(users);

  const superAdminEmail = "info@track-med.com";
  const hasSuperAdmin = existingUsers.some(u => u.email === superAdminEmail);
  if (!hasSuperAdmin) {
    const adminPw = process.env.SUPERADMIN_PASSWORD || "TrackMed2025!";
    console.log("Creating super admin account...");

    const [practice] = await db.insert(practices).values({
      name: "Track-Med Billing Solutions",
      plan: "enterprise",
      ownerId: "temp",
    }).returning();

    const superAdminPassword = await hashPassword(adminPw);
    const [adminUser] = await db.insert(users).values({
      username: "superadmin",
      password: superAdminPassword,
      firstName: "Track-Med",
      lastName: "Admin",
      email: superAdminEmail,
      role: "superadmin",
      practiceName: "Track-Med Billing Solutions",
      practiceId: practice!.id,
      emailVerified: true,
    }).returning();

    await db.update(practices).set({ ownerId: adminUser!.id }).where(eq(practices.id, practice!.id));
    console.log("Super admin account created.");
  }

  const abelEmail = "abel@argilette.com";
  const hasAbel = existingUsers.some(u => u.email === abelEmail);
  if (!hasAbel && process.env.SUPER_ADMIN_PASSWORD) {
    console.log("Creating abel@argilette.com super admin...");

    const [practice] = await db.insert(practices).values({
      name: "ARGILETTE LLC",
      plan: "enterprise",
      ownerId: "temp",
    }).returning();

    const pw = await hashPassword(process.env.SUPER_ADMIN_PASSWORD);
    const [abelUser] = await db.insert(users).values({
      username: "abel",
      password: pw,
      firstName: "Abel",
      lastName: "Argilette",
      email: abelEmail,
      role: "admin",
      practiceName: "ARGILETTE LLC",
      practiceId: practice!.id,
      emailVerified: true,
    }).returning();

    await db.update(practices).set({ ownerId: abelUser!.id }).where(eq(practices.id, practice!.id));
    console.log("abel@argilette.com super admin created.");
  }

}
