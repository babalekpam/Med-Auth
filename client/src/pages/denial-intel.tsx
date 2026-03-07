import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PAYER_DATA, STATUS_COLORS } from "@/lib/constants";
import type { Authorization } from "@shared/schema";
import {
  ShieldAlert,
  TrendingDown,
  AlertTriangle,
  BarChart3,
  Lightbulb,
  Building2,
  Target,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

function getAllDenialReasons() {
  const reasonMap: Record<string, { count: number; payers: string[] }> = {};
  for (const [payer, data] of Object.entries(PAYER_DATA)) {
    for (const reason of data.denials) {
      if (!reasonMap[reason]) {
        reasonMap[reason] = { count: 0, payers: [] };
      }
      reasonMap[reason].count += 1;
      reasonMap[reason].payers.push(payer);
    }
  }
  return Object.entries(reasonMap)
    .map(([reason, info]) => ({ reason, ...info }))
    .sort((a, b) => b.count - a.count);
}

function getPayerDenialProfiles() {
  return Object.entries(PAYER_DATA)
    .map(([name, data]) => ({
      name,
      approvalRate: data.rate,
      denialRate: 100 - data.rate,
      avgDays: data.days,
      topReasons: data.denials,
    }))
    .sort((a, b) => b.denialRate - a.denialRate);
}

const RECOMMENDATIONS = [
  {
    title: "Pre-submission documentation audit",
    description: "Verify all clinical documentation meets payer-specific criteria before submitting. Address medical necessity language upfront.",
    impact: "high",
    category: "Documentation",
  },
  {
    title: "Complete step therapy documentation",
    description: "Ensure conservative treatment history is fully documented with dates, outcomes, and rationale for escalation.",
    impact: "high",
    category: "Process",
  },
  {
    title: "Peer-to-peer review readiness",
    description: "Prepare clinical summaries in advance for payers known to require peer-to-peer reviews (Aetna, Cigna).",
    impact: "medium",
    category: "Clinical",
  },
  {
    title: "Network verification workflow",
    description: "Implement pre-authorization network checks to prevent out-of-network denials, especially for BCBS.",
    impact: "high",
    category: "Process",
  },
  {
    title: "LCD/NCD compliance checks",
    description: "Cross-reference Medicare Local Coverage Determinations before submission to reduce medical necessity denials.",
    impact: "medium",
    category: "Compliance",
  },
  {
    title: "Timely filing tracking",
    description: "Set automated reminders for payer-specific filing deadlines to prevent administrative denials.",
    impact: "medium",
    category: "Administrative",
  },
];

const impactColors: Record<string, string> = {
  high: "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400",
  medium: "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
  low: "bg-muted text-muted-foreground",
};

export default function DenialIntel() {
  const { data: auths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const deniedAuths = auths?.filter((a) => a.status === "denied") || [];
  const allAuths = auths || [];
  const totalDenials = deniedAuths.length;
  const overallDenialRate = allAuths.length > 0
    ? Math.round((totalDenials / allAuths.length) * 100)
    : 0;

  const denialsByPayer: Record<string, number> = {};
  for (const auth of deniedAuths) {
    denialsByPayer[auth.payer] = (denialsByPayer[auth.payer] || 0) + 1;
  }

  const allReasons = getAllDenialReasons();
  const payerProfiles = getPayerDenialProfiles();

  const topRiskPayers = payerProfiles.slice(0, 5);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="denial-intel-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-denial-intel-title">Denial Intelligence</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Analyze denial patterns and get actionable insights to improve approval rates
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-total-denials">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Denials</p>
                <p className="text-2xl font-bold">{totalDenials}</p>
                <p className="text-xs text-muted-foreground">across all payers</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-denial-rate">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Denial Rate</p>
                <p className="text-2xl font-bold">{overallDenialRate}%</p>
                <p className="text-xs text-muted-foreground">of total submissions</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-unique-reasons">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Unique Denial Reasons</p>
                <p className="text-2xl font-bold">{allReasons.length}</p>
                <p className="text-xs text-muted-foreground">across {Object.keys(PAYER_DATA).length} payers</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card data-testid="card-top-denial-reasons">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Top Denial Reasons</h3>
            </div>
            <Badge variant="secondary" className="text-xs">{allReasons.length} reasons</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {allReasons.slice(0, 10).map((item, idx) => {
              const maxCount = allReasons[0]?.count || 1;
              const pct = Math.round((item.count / maxCount) * 100);
              return (
                <div key={idx} data-testid={`denial-reason-${idx}`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-xs font-medium truncate flex-1">{item.reason}</p>
                    <span className="text-xs text-muted-foreground flex-shrink-0">{item.count} payer{item.count > 1 ? "s" : ""}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 dark:bg-red-600 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 truncate">
                    {item.payers.join(", ")}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card data-testid="card-payer-risk-ranking">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Payer Denial Risk Ranking</h3>
            </div>
            <Badge variant="secondary" className="text-xs">By denial rate</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {topRiskPayers.map((payer, idx) => {
              const actualDenials = denialsByPayer[payer.name] || 0;
              return (
                <div key={payer.name} className="p-3 rounded-lg border" data-testid={`payer-risk-${idx}`}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground w-5">#{idx + 1}</span>
                      <span className="text-sm font-medium">{payer.name}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {actualDenials > 0 && (
                        <Badge variant="secondary" className="text-[11px]">{actualDenials} denied</Badge>
                      )}
                      <Badge
                        variant="secondary"
                        className={`text-[11px] ${payer.denialRate >= 30 ? "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400" : payer.denialRate >= 20 ? "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400" : "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"}`}
                      >
                        {payer.denialRate}% denial rate
                      </Badge>
                    </div>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${payer.denialRate >= 30 ? "bg-red-500" : payer.denialRate >= 20 ? "bg-amber-500" : "bg-emerald-500"}`}
                      style={{ width: `${payer.denialRate}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Top reason: {payer.topReasons[0]}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card data-testid="card-payer-breakdown">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Payer Denial Breakdown</h3>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {payerProfiles.map((payer) => (
                  <div key={payer.name} className="px-5 py-3.5" data-testid={`payer-breakdown-${payer.name.replace(/\s+/g, "-").toLowerCase()}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-sm font-medium truncate">{payer.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          Avg {payer.avgDays}d turnaround
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{payer.approvalRate}%</span>
                          <span className="text-[11px] text-muted-foreground ml-1">approved</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-semibold text-red-600 dark:text-red-400">{payer.denialRate}%</span>
                          <span className="text-[11px] text-muted-foreground ml-1">denied</span>
                        </div>
                      </div>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden flex">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${payer.approvalRate}%` }}
                      />
                      <div
                        className="h-full bg-red-500 transition-all duration-500"
                        style={{ width: `${payer.denialRate}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {payer.topReasons.map((reason, i) => (
                        <span key={i} className="text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card data-testid="card-recommendations">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <h3 className="font-semibold text-sm">Recommendations</h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {RECOMMENDATIONS.map((rec, idx) => (
              <div key={idx} className="p-3 rounded-lg border" data-testid={`recommendation-${idx}`}>
                <div className="flex items-start gap-2 mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                      <span className="text-xs font-semibold">{rec.title}</span>
                      <Badge variant="secondary" className={`text-[10px] ${impactColors[rec.impact]}`}>
                        {rec.impact} impact
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{rec.description}</p>
                    <span className="text-[10px] text-muted-foreground mt-1 inline-block">{rec.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {deniedAuths.length > 0 && (
        <Card data-testid="card-recent-denials">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <h3 className="font-semibold text-sm">Recent Denied Authorizations</h3>
            </div>
            <Badge variant="secondary" className="text-xs">{deniedAuths.length} denied</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {deniedAuths.slice(0, 6).map((auth) => {
                const sc = STATUS_COLORS.denied;
                const payerData = PAYER_DATA[auth.payer];
                return (
                  <div key={auth.id} className="px-5 py-3.5 flex items-center gap-4" data-testid={`denied-auth-${auth.authId}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-xs font-mono font-semibold text-primary">{auth.authId}</span>
                        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sc.bg} ${sc.text}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          Denied
                        </div>
                      </div>
                      <p className="text-sm font-medium truncate">{auth.patient}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {auth.procedure} &middot; {auth.payer}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {payerData && (
                        <p className="text-[11px] text-muted-foreground">
                          Likely: {payerData.denials[0]}
                        </p>
                      )}
                      <div className="flex items-center gap-1 justify-end mt-1 text-xs text-primary">
                        <span>View details</span>
                        <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
