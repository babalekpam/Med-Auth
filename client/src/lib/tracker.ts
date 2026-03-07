/**
 * VISITOR TRACKER CLIENT — client/src/lib/tracker.ts
 *
 * HOW TO PLUG IN:
 * In client/src/main.tsx, add at the top:
 *   import "./lib/tracker";
 *
 * That's it. It auto-tracks every page visit and session duration.
 * For search tracking, call: trackSearch("query text") anywhere in your app.
 */

const SESSION_KEY = "tm_session";

// ── Generate or reuse session ID ───────────────────────────────────────────
function getSessionId(): string {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

// ── Detect if new visitor (hasn't visited in last 30 days) ────────────────
function isNewVisitor(): boolean {
  const key = "tm_last_visit";
  const last = localStorage.getItem(key);
  localStorage.setItem(key, Date.now().toString());
  if (!last) return true;
  return Date.now() - parseInt(last) > 30 * 86400 * 1000;
}

// ── Track page visit ───────────────────────────────────────────────────────
const sessionId  = getSessionId();
const sessionStart = Date.now();
let pagesViewed  = parseInt(sessionStorage.getItem("tm_pages") || "0") + 1;
sessionStorage.setItem("tm_pages", pagesViewed.toString());

fetch("/api/track/visit", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    page:        window.location.pathname + window.location.hash,
    referrer:    document.referrer
                   ? new URL(document.referrer).hostname
                   : "direct",
    sessionId,
    pagesViewed,
    isNew:       isNewVisitor(),
  }),
  keepalive: true,
}).catch(() => {/* silently ignore */});

// ── Update duration when user leaves ──────────────────────────────────────
function sendDuration() {
  const duration = Math.round((Date.now() - sessionStart) / 1000);
  navigator.sendBeacon(
    `/api/track/session/${sessionId}`,
    JSON.stringify({ duration, pagesViewed })
  );
}
window.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") sendDuration();
});
window.addEventListener("beforeunload", sendDuration);

// ── Export search tracker ─────────────────────────────────────────────────
export function trackSearch(query: string, results = 0, clicked = false) {
  if (!query.trim()) return;
  fetch("/api/track/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      page:  window.location.pathname,
      results,
      clicked,
      sessionId,
    }),
    keepalive: true,
  }).catch(() => {/* silently ignore */});
}
