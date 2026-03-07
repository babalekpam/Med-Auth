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
      role: "superadmin",
      practiceName: "ARGILETTE LLC",
      practiceId: practice!.id,
      emailVerified: true,
    }).returning();

    await db.update(practices).set({ ownerId: abelUser!.id }).where(eq(practices.id, practice!.id));
    console.log("abel@argilette.com super admin created.");
  }

  if (existingUsers.length > 0) return;

  console.log("Seeding database with demo data...");

  const [demoPractice] = await db.insert(practices).values({
    name: "Coastal Orthopedic Associates",
    plan: "professional",
    ownerId: "temp",
  }).returning();

  const password = await hashPassword("demo123");
  const [demoUser] = await db
    .insert(users)
    .values({
      username: "demo",
      password,
      firstName: "Sarah",
      lastName: "Mitchell",
      email: "sarah@coastalortho.com",
      practiceName: "Coastal Orthopedic Associates",
      practiceId: demoPractice!.id,
      emailVerified: true,
    })
    .returning();

  await db.update(practices).set({ ownerId: demoUser!.id }).where(eq(practices.id, demoPractice!.id));

  const sampleAuths = [
    {
      authId: "PA-R2K8M-XJQL",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Anderson, James",
      dob: "1958-03-15",
      payer: "UnitedHealthcare",
      cpt: "27447",
      procedure: "Total Knee Arthroplasty (TKA)",
      icd: "M17.11",
      dx: "Primary osteoarthritis, right knee",
      status: "approved",
      urgency: "standard",
      physician: "Dr. Sarah Mitchell",
      risk: 18,
      notes: "Patient has failed 6 months of conservative treatment including PT and cortisone injections.",
    },
    {
      authId: "PA-N5T3W-BFHK",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Rodriguez, Maria",
      dob: "1972-08-22",
      payer: "Aetna",
      cpt: "29827",
      procedure: "Arthroscopic Rotator Cuff Repair",
      icd: "M75.121",
      dx: "Complete rotator cuff tear, right shoulder",
      status: "pending",
      urgency: "urgent",
      physician: "Dr. Sarah Mitchell",
      risk: 35,
      notes: "MRI confirmed full-thickness tear. Patient unable to perform daily activities.",
    },
    {
      authId: "PA-K7Y1P-MGVD",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Chen, William",
      dob: "1965-11-09",
      payer: "Blue Cross Blue Shield",
      cpt: "27130",
      procedure: "Total Hip Arthroplasty (THA)",
      icd: "M16.11",
      dx: "Unilateral primary osteoarthritis, right hip",
      status: "approved",
      urgency: "standard",
      physician: "Dr. Sarah Mitchell",
      risk: 12,
      notes: "Bone-on-bone arthritis confirmed on imaging. Harris Hip Score: 42.",
    },
    {
      authId: "PA-Q9A6L-RSWN",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Thompson, Linda",
      dob: "1980-05-30",
      payer: "Cigna",
      cpt: "70553",
      procedure: "MRI Brain with and without Contrast",
      icd: "G47.33",
      dx: "Obstructive sleep apnea (adult)",
      status: "denied",
      urgency: "standard",
      physician: "Dr. David Park",
      risk: 52,
      notes: "Referred for evaluation of persistent headaches and suspected sleep disorder.",
    },
    {
      authId: "PA-H4F2C-YPKT",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Williams, Robert",
      dob: "1950-01-18",
      payer: "Medicare",
      cpt: "93306",
      procedure: "Transthoracic Echocardiography Complete",
      icd: "I50.22",
      dx: "Chronic systolic heart failure",
      status: "approved",
      urgency: "urgent",
      physician: "Dr. Emily Torres",
      risk: 8,
      notes: "Worsening dyspnea on exertion. Need to evaluate LV function.",
    },
    {
      authId: "PA-B1G8R-ZCVT",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Patel, Anita",
      dob: "1975-07-14",
      payer: "Anthem",
      cpt: "64483",
      procedure: "Transforaminal Epidural Injection, Lumbar",
      icd: "M54.16",
      dx: "Radiculopathy, lumbar region",
      status: "pending",
      urgency: "standard",
      physician: "Dr. Sarah Mitchell",
      risk: 42,
      notes: "Failed PT and oral medications. MRI shows L4-L5 disc herniation with nerve impingement.",
    },
    {
      authId: "PA-E3D5N-FLMX",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Brown, Michael",
      dob: "1988-12-03",
      payer: "Humana",
      cpt: "90837",
      procedure: "Psychotherapy, 60 Minutes",
      icd: "F32.9",
      dx: "Major depressive disorder, single episode",
      status: "approved",
      urgency: "standard",
      physician: "Dr. Lisa Chang",
      risk: 15,
      notes: "PHQ-9 score: 18. Ongoing treatment plan with bi-weekly sessions.",
    },
    {
      authId: "PA-W6J4V-HNTQ",
      practiceId: demoPractice!.id,
      userId: demoUser!.id,
      patient: "Garcia, Elena",
      dob: "1962-04-27",
      payer: "Molina Healthcare",
      cpt: "72148",
      procedure: "MRI Lumbar Spine without Contrast",
      icd: "M54.5",
      dx: "Low back pain",
      status: "denied",
      urgency: "standard",
      physician: "Dr. Sarah Mitchell",
      risk: 48,
      notes: "Chronic low back pain unresponsive to 8 weeks of conservative treatment.",
    },
  ];

  await db.insert(authorizations).values(sampleAuths);
  console.log(`Seeded ${sampleAuths.length} authorizations for demo user.`);
}
