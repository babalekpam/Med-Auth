import { pgTable, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";

// ── Page visits ────────────────────────────────────────────────────────────────
export const pageVisits = pgTable("page_visits", {
  id:          serial("id").primaryKey(),
  ts:          timestamp("ts").notNull().defaultNow(),
  page:        text("page").notNull(),
  referrer:    text("referrer").notNull().default("direct"),
  device:      text("device").notNull().default("Desktop"),   // Desktop | Mobile | Tablet
  browser:     text("browser").notNull().default("Unknown"),
  ip:          text("ip").notNull().default(""),
  city:        text("city").notNull().default("Unknown"),
  country:     text("country").notNull().default("US"),
  sessionId:   text("session_id").notNull().default(""),
  duration:    integer("duration").notNull().default(0),      // seconds — updated on session end
  pagesViewed: integer("pages_viewed").notNull().default(1),
  isNew:       boolean("is_new").notNull().default(true),
});

// ── Search queries ─────────────────────────────────────────────────────────────
export const searchEvents = pgTable("search_events", {
  id:       serial("id").primaryKey(),
  ts:       timestamp("ts").notNull().defaultNow(),
  query:    text("query").notNull(),
  page:     text("page").notNull().default("/"),
  results:  integer("results").notNull().default(0),
  clicked:  boolean("clicked").notNull().default(false),
  sessionId:text("session_id").notNull().default(""),
});

export type PageVisit   = typeof pageVisits.$inferSelect;
export type SearchEvent = typeof searchEvents.$inferSelect;
