/**
 * ANALYTICS DASHBOARD PAGE — client/src/pages/site-analytics.tsx
 *
 * HOW TO PLUG IN:
 * 1. Add route in client/src/App.tsx:
 *      import SiteAnalytics from "./pages/site-analytics";
 *      // Inside your router/switch, add:
 *      <Route path="/admin/analytics" component={SiteAnalytics} />
 *
 * 2. Or link to it from admin-portal.tsx with a button/tab.
 */

import { useState, useEffect } from "react";

const T = {
  bg:"#080d14", panel:"#0d1420", card:"#111a28", border:"#1e2d42",
  accent:"#0ea5e9", accentDim:"#0ea5e922", green:"#22c55e",
  amber:"#f59e0b", text:"#e2e8f0", textSub:"#64748b", textMid:"#94a3b8",
};

function timeAgo(ts: string | Date) {
  const sec = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (sec < 60)   return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec/60)}m ago`;
  if (sec < 86400)return `${Math.floor(sec/3600)}h ago`;
  return `${Math.floor(sec/86400)}d ago`;
}

function StatCard({ label, value, sub, color = T.accent }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:"18px 20px", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${color},transparent)` }}/>
      <div style={{ fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:8 }}>{label}</div>
      <div style={{ fontSize:30, fontWeight:900, color:T.text, lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:T.textSub, marginTop:6 }}>{sub}</div>}
    </div>
  );
}

function MiniBar({ data, color = T.accent }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:36 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex:1, height:`${(v/max)*100}%`, minHeight:3, background:color, borderRadius:"2px 2px 0 0", opacity:0.5+0.5*(i/data.length) }}/>
      ))}
    </div>
  );
}

function ReferrerBadge({ ref_ }: { ref_: string }) {
  const map: Record<string, { c: string; l: string }> = {
    "google.com":  { c:"#4285f4", l:"Google" }, "linkedin.com":{ c:"#0077b5", l:"LinkedIn" },
    "facebook.com":{ c:"#1877f2", l:"Facebook"}, "twitter.com": { c:"#1da1f2", l:"Twitter" },
    "bing.com":    { c:"#00b4d8", l:"Bing" },    "direct":      { c:T.textSub, l:"Direct" },
  };
  const m = map[ref_] || { c:T.textSub, l:ref_ };
  return <span style={{ fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:20, background:m.c+"22", color:m.c }}>{m.l}</span>;
}

export default function SiteAnalytics() {
  const [tab, setTab]             = useState<"visitors" | "searches">("visitors");
  const [visitorData, setVisitorData] = useState<any>(null);
  const [searchData, setSearchData]   = useState<any>(null);
  const [trend, setTrend]         = useState<number[]>(Array(24).fill(0));
  const [loading, setLoading]     = useState(true);
  const [range, setRange]         = useState("7d");

  const sinceMap: Record<string, number> = { "24h": 1, "7d": 7, "30d": 30 };

  useEffect(() => {
    async function load() {
      setLoading(true);
      const since = new Date(Date.now() - sinceMap[range] * 86400000).toISOString();
      try {
        const [vRes, sRes, tRes] = await Promise.all([
          fetch(`/api/admin/analytics/visitors?since=${since}&limit=200`).then(r => r.json()),
          fetch(`/api/admin/analytics/searches?since=${since}&limit=200`).then(r => r.json()),
          fetch("/api/admin/analytics/trend").then(r => r.json()),
        ]);
        setVisitorData(vRes);
        setSearchData(sRes);
        setTrend(tRes.hours || Array(24).fill(0));
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    load();
  }, [range]);

  const refresh = () => setRange(r => r); // re-trigger useEffect

  if (loading) return (
    <div style={{ background:T.bg, minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", color:T.textSub, fontFamily:"monospace" }}>
      Loading analytics...
    </div>
  );

  const v = visitorData || {};
  const s = searchData  || {};

  return (
    <div style={{ background:T.bg, minHeight:"100vh", color:T.text, fontFamily:"'DM Mono','Courier New',monospace", fontSize:13 }}>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}} ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#1e2d42}`}</style>

      {/* Header */}
      <div style={{ borderBottom:`1px solid ${T.border}`, padding:"0 28px", background:T.panel, position:"sticky", top:0, zIndex:100 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", height:56 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:14, fontWeight:700 }}>📡 tmbds.com — Visitor Analytics</span>
            <span style={{ width:8, height:8, borderRadius:"50%", background:T.green, display:"inline-block", boxShadow:`0 0 6px ${T.green}`, animation:"pulse 2s infinite" }}/>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            {["24h","7d","30d"].map(r => (
              <button key={r} onClick={() => setRange(r)} style={{ padding:"5px 12px", borderRadius:8, border:`1px solid ${range===r?T.accent:T.border}`, background:range===r?T.accentDim:"transparent", color:range===r?T.accent:T.textSub, fontSize:11, fontWeight:700, cursor:"pointer" }}>{r}</button>
            ))}
            <button onClick={refresh} style={{ padding:"5px 12px", borderRadius:8, border:`1px solid ${T.border}`, background:"transparent", color:T.textSub, fontSize:11, cursor:"pointer" }}>↻ Refresh</button>
          </div>
        </div>
      </div>

      <div style={{ padding:"24px 28px", maxWidth:1200, margin:"0 auto" }}>
        {/* Stat cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:20 }}>
          <StatCard label="Total Visitors" value={v.stats?.total || 0} sub={`${v.stats?.today || 0} today`} color={T.accent}/>
          <StatCard label="New Visitors" value={`${v.stats?.newPercent || 0}%`} sub="of all visitors" color={T.green}/>
          <StatCard label="Avg. Duration" value={`${v.stats?.avgDuration || 0}s`} color="#a78bfa"/>
          <StatCard label="Total Searches" value={s.stats?.total || 0} sub={`${s.stats?.clickThroughRate || 0}% click-through`} color={T.amber}/>
        </div>

        {/* Hourly trend */}
        <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:"16px 20px", marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:12 }}>Hourly Visitor Trend — Last 24h</div>
          <MiniBar data={trend}/>
          <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
            {Array.from({length:24},(_,i)=>{
              const h = new Date(Date.now()-(23-i)*3600000);
              return <span key={i} style={{ fontSize:9, color:T.textSub, flex:1, textAlign:"center" }}>{h.getHours()}h</span>;
            })}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:14 }}>
          {(["visitors","searches"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding:"7px 16px", borderRadius:8, border:`1px solid ${tab===t?T.accent:T.border}`, background:tab===t?T.accentDim:"transparent", color:tab===t?T.accent:T.textSub, fontSize:12, fontWeight:700, cursor:"pointer", textTransform:"capitalize" }}>{t}</button>
          ))}
        </div>

        {/* Visitors tab */}
        {tab === "visitors" && (
          <div style={{ display:"grid", gridTemplateColumns:"1.6fr 1fr", gap:14, animation:"fadeIn 0.3s ease" }}>
            {/* Visitor log */}
            <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, overflow:"hidden" }}>
              <div style={{ padding:"11px 16px", borderBottom:`1px solid ${T.border}`, background:T.panel, fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.08em" }}>
                Recent Visitors ({(v.visitors||[]).length})
              </div>
              <div style={{ maxHeight:460, overflowY:"auto" }}>
                {(v.visitors||[]).slice(0,50).map((vis: any) => (
                  <div key={vis.id} style={{ display:"grid", gridTemplateColumns:"110px 140px 80px 120px 70px", gap:0, padding:"10px 16px", borderBottom:`1px solid ${T.border}22`, alignItems:"center" }}>
                    <div style={{ fontSize:11, color:T.textSub }}>{timeAgo(vis.ts)}</div>
                    <div style={{ fontSize:12, color:T.textMid, fontFamily:"monospace" }}>{vis.city}, {vis.country}</div>
                    <div style={{ fontSize:11, color:T.textSub }}>{vis.device}</div>
                    <div style={{ fontSize:11, color:T.accent, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontFamily:"monospace" }}>{vis.page}</div>
                    <ReferrerBadge ref_={vis.referrer}/>
                  </div>
                ))}
                {!(v.visitors||[]).length && <div style={{ padding:40, textAlign:"center", color:T.textSub }}>No visits yet in this range.</div>}
              </div>
            </div>

            {/* Right column */}
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {/* Top pages */}
              <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:16 }}>
                <div style={{ fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12 }}>Top Pages</div>
                {(v.byPage||[]).map(({ page, count }: any, i: number) => {
                  const pct = Math.round((count / Math.max(...(v.byPage||[{count:1}]).map((p: any)=>p.count))) * 100);
                  return (
                    <div key={page} style={{ marginBottom:10 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, marginBottom:4 }}>
                        <span style={{ color:T.accent, fontFamily:"monospace", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:140 }}>{page}</span>
                        <span style={{ color:T.text, fontWeight:700 }}>{count}</span>
                      </div>
                      <div style={{ height:4, background:T.border, borderRadius:2, overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${pct}%`, background:i===0?T.green:T.accent, borderRadius:2, opacity:0.8 }}/>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Device breakdown */}
              <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:16 }}>
                <div style={{ fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12 }}>Devices</div>
                {(v.byDevice||[]).map(({ device, count }: any) => {
                  const total = (v.visitors||[]).length || 1;
                  return (
                    <div key={device} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                      <span style={{ fontSize:16 }}>{device==="Mobile"?"📱":device==="Tablet"?"📋":"🖥️"}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, marginBottom:3 }}>
                          <span style={{ color:T.textMid }}>{device}</span>
                          <span style={{ color:T.text, fontWeight:700 }}>{Math.round((count/total)*100)}%</span>
                        </div>
                        <div style={{ height:4, background:T.border, borderRadius:2, overflow:"hidden" }}>
                          <div style={{ height:"100%", width:`${(count/total)*100}%`, background:T.accent, borderRadius:2 }}/>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Top referrers */}
              <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:16 }}>
                <div style={{ fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12 }}>Traffic Sources</div>
                {(v.byReferrer||[]).map(({ referrer, count }: any) => (
                  <div key={referrer} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                    <ReferrerBadge ref_={referrer}/>
                    <span style={{ fontSize:11, color:T.textSub, fontWeight:700 }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Searches tab */}
        {tab === "searches" && (
          <div style={{ display:"grid", gridTemplateColumns:"1.6fr 1fr", gap:14, animation:"fadeIn 0.3s ease" }}>
            <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, overflow:"hidden" }}>
              <div style={{ padding:"11px 16px", borderBottom:`1px solid ${T.border}`, background:T.panel, fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.08em" }}>
                Search Log ({(s.searches||[]).length})
              </div>
              <div style={{ maxHeight:500, overflowY:"auto" }}>
                {(s.searches||[]).slice(0,60).map((srch: any) => (
                  <div key={srch.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 16px", borderBottom:`1px solid ${T.border}22` }}>
                    <span style={{ fontSize:16, flexShrink:0 }}>🔍</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, color:T.text, fontWeight:600, marginBottom:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>"{srch.query}"</div>
                      <div style={{ fontSize:10, color:T.textSub }}>{srch.page} · {srch.results} results · {srch.clicked?"clicked ✓":"no click"}</div>
                    </div>
                    <div style={{ fontSize:11, color:T.textSub, flexShrink:0 }}>{timeAgo(srch.ts)}</div>
                  </div>
                ))}
                {!(s.searches||[]).length && <div style={{ padding:40, textAlign:"center", color:T.textSub }}>No searches yet in this range.</div>}
              </div>
            </div>

            <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:16 }}>
              <div style={{ fontSize:11, fontWeight:700, color:T.textSub, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:14 }}>Top Search Queries</div>
              {(s.topQueries||[]).map(({ query, count }: any, i: number) => {
                const pct = Math.round((count / Math.max(...(s.topQueries||[{count:1}]).map((q: any)=>q.count))) * 100);
                return (
                  <div key={query} style={{ marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                      <span style={{ fontSize:12, color:T.text, fontWeight:600, flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", marginRight:8 }}>{i+1}. {query}</span>
                      <span style={{ fontSize:12, fontWeight:800, color:T.accent, flexShrink:0 }}>{count}×</span>
                    </div>
                    <div style={{ height:4, background:T.border, borderRadius:2, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg,${T.accent},#6366f1)`, borderRadius:2 }}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
