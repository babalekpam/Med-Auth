import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Authorization } from "@shared/schema";
import { BarChart3, PieChart, TrendingUp, Clock } from "lucide-react";
import { PAYER_DATA } from "@/lib/constants";

export default function Analytics() {
  const { data: auths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-48 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  const all = auths || [];
  const byStatus: Record<string, number> = {};
  const byPayer: Record<string, { total: number; approved: number; denied: number; pending: number }> = {};
  const byCpt: Record<string, { code: string; count: number; name: string }> = {};

  all.forEach((a) => {
    byStatus[a.status] = (byStatus[a.status] || 0) + 1;
    if (!byPayer[a.payer]) byPayer[a.payer] = { total: 0, approved: 0, denied: 0, pending: 0 };
    byPayer[a.payer].total++;
    if (a.status === "approved") byPayer[a.payer].approved++;
    if (a.status === "denied") byPayer[a.payer].denied++;
    if (a.status === "pending") byPayer[a.payer].pending++;
    if (!byCpt[a.cpt]) byCpt[a.cpt] = { code: a.cpt, count: 0, name: a.procedure };
    byCpt[a.cpt].count++;
  });

  const statusColors: Record<string, string> = {
    pending: "bg-amber-500",
    approved: "bg-emerald-500",
    denied: "bg-red-500",
    appealing: "bg-blue-500",
    info_requested: "bg-purple-500",
  };

  const topPayers = Object.entries(byPayer)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 8);

  const topCpts = Object.values(byCpt)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const maxPayerCount = Math.max(...topPayers.map(([, v]) => v.total), 1);

  return (
    <div className="p-6 space-y-6" data-testid="analytics-page">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          Analytics
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Authorization performance metrics and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Submitted</p>
            <p className="text-3xl font-bold">{all.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Approval Rate</p>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              {all.length ? Math.round(((byStatus.approved || 0) / Math.max(all.length - (byStatus.pending || 0), 1)) * 100) : 0}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Unique Payers</p>
            <p className="text-3xl font-bold">{Object.keys(byPayer).length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Procedures</p>
            <p className="text-3xl font-bold">{Object.keys(byCpt).length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Status Distribution</h3>
            </div>
          </CardHeader>
          <CardContent>
            {all.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(byStatus).sort((a, b) => b[1] - a[1]).map(([status, count]) => (
                  <div key={status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize font-medium">{status.replace("_", " ")}</span>
                      <span className="text-muted-foreground">{count} ({Math.round((count / all.length) * 100)}%)</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${statusColors[status] || "bg-gray-500"}`}
                        style={{ width: `${(count / all.length) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Performance by Payer</h3>
            </div>
          </CardHeader>
          <CardContent>
            {topPayers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
            ) : (
              <div className="space-y-3">
                {topPayers.map(([payer, stats]) => (
                  <div key={payer}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium truncate mr-2">{payer}</span>
                      <span className="text-muted-foreground flex-shrink-0">{stats.total} auth{stats.total > 1 ? "s" : ""}</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden flex">
                      {stats.approved > 0 && (
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${(stats.approved / maxPayerCount) * 100}%` }}
                        />
                      )}
                      {stats.pending > 0 && (
                        <div
                          className="h-full bg-amber-500"
                          style={{ width: `${(stats.pending / maxPayerCount) * 100}%` }}
                        />
                      )}
                      {stats.denied > 0 && (
                        <div
                          className="h-full bg-red-500"
                          style={{ width: `${(stats.denied / maxPayerCount) * 100}%` }}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm">Top Procedures</h3>
          </div>
        </CardHeader>
        <CardContent>
          {topCpts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topCpts.map((cpt) => (
                <div key={cpt.code} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-mono font-bold text-primary">{cpt.code}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{cpt.name}</p>
                    <p className="text-xs text-muted-foreground">{cpt.count} authorization{cpt.count > 1 ? "s" : ""}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
