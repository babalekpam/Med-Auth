import { sql } from "drizzle-orm";
import {
  pgTable, text, varchar, integer, timestamp, boolean, jsonb, serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ─── PRACTICES ────────────────────────────────────────────────────────────────
// One row per paying customer (medical practice / clinic).
// This is the SaaS tenant boundary — ALL data must be scoped to practiceId.
export const practices = pgTable("practices", {
  id:                   varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name:                 text("name").notNull(),
  plan:                 text("plan").notNull().default("trial"),
  ownerId:              varchar("owner_id"),
  stripeCustomerId:     text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt:            timestamp("created_at").notNull().defaultNow(),
  settings:             jsonb("settings").default(sql`'{}'::jsonb`),
});

// ─── USERS ────────────────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id:              varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username:        text("username").notNull().unique(),
  password:        text("password").notNull(),
  firstName:       text("first_name").notNull(),
  lastName:        text("last_name").notNull(),
  email:           text("email").notNull().unique(),
  role:            text("role").notNull().default("admin"),
  practiceName:    text("practice_name").notNull(),
  practiceId:      varchar("practice_id").notNull(),  // ← TENANT KEY
  emailVerified:   boolean("email_verified").notNull().default(false),
  googleId:        text("google_id").unique(),
  profileImageUrl: text("profile_image_url"),
  createdAt:       timestamp("created_at").notNull().defaultNow(),
});

// ─── AUTHORIZATIONS ───────────────────────────────────────────────────────────
export const authorizations = pgTable("authorizations", {
  id:         varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authId:     text("auth_id").notNull().unique(),
  practiceId: varchar("practice_id").notNull(),  // ← TENANT KEY — always filter by this
  userId:     varchar("user_id").notNull(),
  patient:    text("patient").notNull(),
  dob:        text("dob").notNull(),
  payer:          text("payer").notNull(),
  memberId:       text("member_id"),
  groupNumber:    text("group_number"),
  subscriberName: text("subscriber_name"),
  subscriberDob:  text("subscriber_dob"),
  planType:       text("plan_type"),
  cpt:            text("cpt").notNull(),
  procedure:  text("procedure_name").notNull(),
  icd:        text("icd").notNull(),
  dx:         text("dx").notNull(),
  status:     text("status").notNull().default("pending"),
  urgency:    text("urgency").notNull().default("standard"),
  physician:  text("physician").notNull(),
  risk:       integer("risk").notNull().default(0),
  notes:      text("notes"),
  submitted:          timestamp("submitted").notNull().defaultNow(),
  updatedAt:          timestamp("updated_at").notNull().defaultNow(),
  payerSubmittedAt:   timestamp("payer_submitted_at"),
  payerSubmissionId:  text("payer_submission_id"),
});

// ─── CPT / ICD / CODE PAIRS ───────────────────────────────────────────────────
export const cptCodes = pgTable("cpt_codes", {
  id:           serial("id").primaryKey(),
  code:         text("code").notNull().unique(),
  description:  text("description").notNull(),
  category:     text("category").notNull(),
  requiresAuth: boolean("requires_auth").notNull().default(true),
});

export const icdCodes = pgTable("icd_codes", {
  id:          serial("id").primaryKey(),
  code:        text("code").notNull().unique(),
  description: text("description").notNull(),
  category:    text("category").notNull(),
});

export const codePairs = pgTable("code_pairs", {
  id:      serial("id").primaryKey(),
  cptCode: text("cpt_code").notNull(),
  icdCode: text("icd_code").notNull(),
});

export const emailVerifications = pgTable("email_verifications", {
  id:        serial("id").primaryKey(),
  userId:    varchar("user_id").notNull(),
  token:     text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used:      boolean("used").notNull().default(false),
});

export const passwordResets = pgTable("password_resets", {
  id:        serial("id").primaryKey(),
  email:     text("email").notNull(),
  token:     text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used:      boolean("used").notNull().default(false),
});

// ─── ZOD SCHEMAS ─────────────────────────────────────────────────────────────
export const insertUserSchema = createInsertSchema(users).pick({
  username: true, password: true, firstName: true, lastName: true,
  email: true, practiceName: true, practiceId: true,
});

export const insertAuthorizationSchema = createInsertSchema(authorizations).pick({
  patient: true, dob: true, payer: true, memberId: true, groupNumber: true,
  subscriberName: true, subscriberDob: true, planType: true,
  cpt: true, procedure: true, icd: true, dx: true,
  urgency: true, physician: true, notes: true,
});

// ─── TYPES ────────────────────────────────────────────────────────────────────
export type Practice            = typeof practices.$inferSelect;
export type InsertPractice      = typeof practices.$inferInsert;
export type InsertUser          = z.infer<typeof insertUserSchema>;
export type User                = typeof users.$inferSelect;
export type InsertAuthorization = z.infer<typeof insertAuthorizationSchema>;
export type Authorization       = typeof authorizations.$inferSelect;
export type CptCode             = typeof cptCodes.$inferSelect;
export type IcdCode             = typeof icdCodes.$inferSelect;
export type CodePair            = typeof codePairs.$inferSelect;

export * from "./tracker-schema";
