/**
 * TRACKER ROUTES — server/tracker-routes.ts
 *
 * HOW TO PLUG IN:
 * In server/routes.ts, add at the top:
 *   import { registerTrackerRoutes } from "./tracker-routes";
 * Then inside registerRoutes(), before `return httpServer;`, add:
 *   registerTrackerRoutes(app);
 */

import type { Express } from "express";
import { db } from "./storage";
import { pageVisits, searchEvents } from "@shared/tracker-schema";
import { desc, gte, sql, eq, count } from "drizzle-orm";

// ── Simple geo lookup from IP (free, no API key needed) ───────────────────────
async function getCityFromIP(ip: string): Promise<{ city: string; country: string }> {
  try {
    if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168"))
      return { city: "Local", country: "US" };
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=city,countryCode`, { signal: AbortSignal.timeout(2000) });
    const data = await res.json() as { city?: string; countryCode?: string };
    return { city: data.city || "Unknown", country: data.countryCode || "US" };
  } catch {
    return { city: "Unknown", country: "US" };
  }
}

function parseDevice(ua: string): string {
  if (/iPad|Tablet/i.test(ua)) return "Tablet";
  if (/Mobi|Android|iPhone/i.test(ua)) return "Mobile";
  return "Desktop";
}

function parseBrowser(ua: string): string {
  if (/Edg\//i.test(ua))    return "Edge";
  if (/Chrome\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua)) return "Safari";
  if (/Firefox\//i.test(ua))return "Firefox";
  return "Other";
}

function getIP(req: any): string {
  return (req.headers["x-forwarded-for"] as string || "").split(",")[0].trim()
      || req.socket?.remoteAddress
      || "";
}

// ─────────────────────────────────────────────────────────────────────────────
export function registerTrackerRoutes(app: Express) {

  // ── Track page visit ───────────────────────────────────────────────────────
  app.post("/api/track/visit", async (req, res) => {
    try {
      const { page, referrer, sessionId, duration, pagesViewed, isNew } = req.body;
      const ua      = req.headers["user-agent"] || "";
      const ip      = getIP(req);
      const device  = parseDevice(ua);
      const browser = parseBrowser(ua);
      const { city, country } = await getCityFromIP(ip);

      await db.insert(pageVisits).values({
        page:        page || "/",
        referrer:    referrer || "direct",
        device,
        browser,
        ip,
        city,
        country,
        sessionId:   sessionId || "",
        duration:    duration || 0,
        pagesViewed: pagesViewed || 1,
        isNew:       isNew !== false,
      });

      res.json({ ok: true });
    } catch (e: any) {
      console.error("[tracker/visit]", e.message);
      res.status(500).json({ ok: false });
    }
  });

  // ── Update session on page exit (duration, pages) ─────────────────────────
  app.patch("/api/track/session/:sessionId", async (req, res) => {
    try {
      const { duration, pagesViewed } = req.body;
      await db.update(pageVisits)
        .set({ duration: duration || 0, pagesViewed: pagesViewed || 1 })
        .where(eq(pageVisits.sessionId, req.params.sessionId));
      res.json({ ok: true });
    } catch (e: any) {
      res.status(500).json({ ok: false });
    }
  });

  // ── Track search query ─────────────────────────────────────────────────────
  app.post("/api/track/search", async (req, res) => {
    try {
      const { query, page, results, clicked, sessionId } = req.body;
      if (!query?.trim()) return res.json({ ok: false });

      await db.insert(searchEvents).values({
        query:     query.trim().toLowerCase(),
        page:      page || "/",
        results:   results || 0,
        clicked:   clicked || false,
        sessionId: sessionId || "",
      });

      res.json({ ok: true });
    } catch (e: any) {
      console.error("[tracker/search]", e.message);
      res.status(500).json({ ok: false });
    }
  });

  // ── Auth guard: only superadmin can view analytics ─────────────────────────
  function requireSuperAdmin(req: any, res: any, next: any) {
    if (!req.isAuthenticated?.() || !req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (req.user.role !== "superadmin") {
      return res.status(403).json({ message: "Forbidden — superadmin only" });
    }
    next();
  }

  // ── Analytics read endpoints (protected — superadmin only) ─────────────────

  // GET /api/admin/analytics/visitors — recent visitors + stats
  app.get("/api/admin/analytics/visitors", requireSuperAdmin, async (req, res) => {
    try {
      const limit  = Math.min(Number(req.query.limit) || 100, 500);
      const since  = req.query.since ? new Date(req.query.since as string) : new Date(Date.now() - 30*86400000);

      const [recent, totalCount, todayCount, deviceStats, pageStats, referrerStats] = await Promise.all([
        // Recent visitors
        db.select().from(pageVisits)
          .where(gte(pageVisits.ts, since))
          .orderBy(desc(pageVisits.ts))
          .limit(limit),

        // Total all time
        db.select({ count: count() }).from(pageVisits),

        // Today
        db.select({ count: count() }).from(pageVisits)
          .where(gte(pageVisits.ts, new Date(new Date().setHours(0,0,0,0)))),

        // By device
        db.select({ device: pageVisits.device, count: count() })
          .from(pageVisits).where(gte(pageVisits.ts, since))
          .groupBy(pageVisits.device),

        // By page
        db.select({ page: pageVisits.page, count: count() })
          .from(pageVisits).where(gte(pageVisits.ts, since))
          .groupBy(pageVisits.page)
          .orderBy(desc(count()))
          .limit(10),

        // By referrer
        db.select({ referrer: pageVisits.referrer, count: count() })
          .from(pageVisits).where(gte(pageVisits.ts, since))
          .groupBy(pageVisits.referrer)
          .orderBy(desc(count()))
          .limit(8),
      ]);

      const newCount = recent.filter(v => v.isNew).length;
      const avgDur   = recent.length ? Math.round(recent.reduce((a,v)=>a+v.duration,0)/recent.length) : 0;

      res.json({
        visitors:   recent,
        stats: {
          total:      totalCount[0]?.count || 0,
          today:      todayCount[0]?.count || 0,
          newPercent: recent.length ? Math.round((newCount/recent.length)*100) : 0,
          avgDuration: avgDur,
        },
        byDevice:   deviceStats,
        byPage:     pageStats,
        byReferrer: referrerStats,
      });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // GET /api/admin/analytics/searches — search queries + top terms
  app.get("/api/admin/analytics/searches", requireSuperAdmin, async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit) || 100, 500);
      const since = req.query.since ? new Date(req.query.since as string) : new Date(Date.now() - 30*86400000);

      const [recent, topQueries, clickRate] = await Promise.all([
        db.select().from(searchEvents)
          .where(gte(searchEvents.ts, since))
          .orderBy(desc(searchEvents.ts))
          .limit(limit),

        db.select({ query: searchEvents.query, count: count() })
          .from(searchEvents).where(gte(searchEvents.ts, since))
          .groupBy(searchEvents.query)
          .orderBy(desc(count()))
          .limit(20),

        db.select({ clicked: searchEvents.clicked, count: count() })
          .from(searchEvents).where(gte(searchEvents.ts, since))
          .groupBy(searchEvents.clicked),
      ]);

      const clicked    = clickRate.find(r=>r.clicked)?.count || 0;
      const notClicked = clickRate.find(r=>!r.clicked)?.count || 0;
      const total      = clicked + notClicked;

      res.json({
        searches:   recent,
        topQueries,
        stats: {
          total,
          clickThroughRate: total ? Math.round((clicked/total)*100) : 0,
        },
      });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // ── Hourly trend (last 24h) ────────────────────────────────────────────────
  app.get("/api/admin/analytics/trend", requireSuperAdmin, async (_req, res) => {
    try {
      const since = new Date(Date.now() - 24*3600000);
      const rows = await db.select().from(pageVisits).where(gte(pageVisits.ts, since));

      const hours: number[] = Array(24).fill(0);
      rows.forEach(r => {
        const h = 23 - Math.floor((Date.now() - r.ts.getTime()) / 3600000);
        if (h >= 0 && h < 24) hours[h]++;
      });

      res.json({ hours });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });
}
