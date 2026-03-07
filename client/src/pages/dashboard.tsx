import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_COLORS } from "@/lib/constants";
import type { Authorization } from "@shared/schema";
import {
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Activity,
  BarChart3,
} from "lucide-react";
import { format } from "date-fns";

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  color,
  testId,
}: {
  title: string;
  value: string | number;
  icon: any;
  trend?: string;
  color: string;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {trend && (
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-500" />
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{trend}</span>
              </div>
            )}
          </div>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: auths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const stats = {
    total: auths?.length || 0,
    pending: auths?.filter((a) => a.status === "pending").length || 0,
    approved: auths?.filter((a) => a.status === "approved").length || 0,
    denied: auths?.filter((a) => a.status === "denied").length || 0,
    approvalRate: auths?.length
      ? Math.round(
          ((auths.filter((a) => a.status === "approved").length) /
            Math.max(auths.filter((a) => a.status !== "pending").length, 1)) *
            100
        )
      : 0,
  };

  const recentAuths = auths?.slice(0, 8) || [];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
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
    <div className="p-6 space-y-6" data-testid="dashboard-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-dashboard-title">
          Welcome back, {user?.firstName || "Doctor"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {user?.practiceName || "Your Practice"} — {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Authorizations"
          value={stats.total}
          icon={FileCheck}
          color="bg-primary/10 text-primary"
          testId="stat-total"
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
          testId="stat-pending"
        />
        <StatCard
          title="Approved"
          value={stats.approved}
          icon={CheckCircle2}
          trend={stats.approvalRate > 0 ? `${stats.approvalRate}% rate` : undefined}
          color="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
          testId="stat-approved"
        />
        <StatCard
          title="Denied"
          value={stats.denied}
          icon={XCircle}
          color="bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
          testId="stat-denied"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Recent Authorizations</h3>
              </div>
              <Badge variant="secondary" className="text-xs">{recentAuths.length} shown</Badge>
            </CardHeader>
            <CardContent className="p-0">
              {recentAuths.length === 0 ? (
                <div className="p-12 text-center">
                  <FileCheck className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="font-medium text-sm">No authorizations yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Submit your first prior authorization to get started</p>
                </div>
              ) : (
                <div className="divide-y">
                  {recentAuths.map((auth) => {
                    const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                    return (
                      <div key={auth.id} className="px-5 py-3.5 flex items-center gap-4" data-testid={`auth-row-${auth.authId}`}>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs font-mono font-semibold text-primary">{auth.authId}</span>
                            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sc.bg} ${sc.text}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                              {auth.status.charAt(0).toUpperCase() + auth.status.slice(1).replace("_", " ")}
                            </div>
                          </div>
                          <p className="text-sm font-medium truncate">{auth.patient}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {auth.procedure} &middot; {auth.payer}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(auth.submitted), "MMM d")}
                          </p>
                          <p className="text-xs text-muted-foreground">{auth.physician}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Quick Stats</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Approval Rate</span>
                  <span className="font-semibold">{stats.approvalRate}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${stats.approvalRate}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Pending</span>
                  <span className="font-semibold">
                    {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Denial Rate</span>
                  <span className="font-semibold">
                    {stats.total > 0 ? Math.round((stats.denied / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full transition-all duration-500"
                    style={{ width: `${stats.total > 0 ? (stats.denied / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-sm">Alerts</h3>
              </div>
            </CardHeader>
            <CardContent>
              {stats.denied > 0 ? (
                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                    <p className="text-xs font-medium text-red-700 dark:text-red-400">
                      {stats.denied} authorization{stats.denied > 1 ? "s" : ""} denied
                    </p>
                    <p className="text-[11px] text-red-600/70 dark:text-red-400/60 mt-0.5">Review and file appeals promptly</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-3">
                  No alerts at this time
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
