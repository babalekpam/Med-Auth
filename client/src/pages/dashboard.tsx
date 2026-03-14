import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_COLORS } from "@/lib/constants";
import type { Authorization } from "@shared/schema";
import {
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  BarChart3,
  ArrowRight,
  Plus,
  Sparkles,
  ShieldCheck,
  FileSearch,
  Bell,
  Zap,
  ChevronRight,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

function MetricCard({
  title,
  value,
  icon: Icon,
  subtitle,
  iconBg,
  iconColor,
  testId,
}: {
  title: string;
  value: string | number;
  icon: any;
  subtitle?: string;
  iconBg: string;
  iconColor: string;
  testId: string;
}) {
  return (
    <Card className="hover-elevate" data-testid={testId}>
      <CardContent className="p-5">
        <div className="flex items-center gap-4 flex-wrap">
          <div className={`w-11 h-11 rounded-md flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-extrabold tabular-nums leading-tight mt-0.5" data-testid={`${testId}-value`}>{value}</p>
            {subtitle && (
              <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickAction({
  icon: Icon,
  label,
  description,
  href,
  testId,
}: {
  icon: any;
  label: string;
  description: string;
  href: string;
  testId: string;
}) {
  return (
    <Link href={href} className="block hover-elevate rounded-md" data-testid={testId}>
      <Card>
        <CardContent className="p-4 flex items-center gap-3 flex-wrap">
          <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Icon className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-[11px] text-muted-foreground truncate">{description}</p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        </CardContent>
      </Card>
    </Link>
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

  const recentAuths = auths?.slice(0, 6) || [];
  const urgentAuths = auths?.filter((a) => a.urgency === "urgent" && a.status === "pending") || [];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2"><Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card></div>
          <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="p-6 space-y-6" data-testid="dashboard-page">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight" data-testid="text-dashboard-title">
            {greeting}, {user?.firstName || "Doctor"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1" data-testid="text-practice-date">
            {user?.practiceName || "Your Practice"} — {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>
        <Button asChild className="gap-2" data-testid="button-new-auth">
          <Link href="/submit">
            <Plus className="w-4 h-4" /> New Authorization
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Total Authorizations"
          value={stats.total}
          icon={FileCheck}
          iconBg="bg-primary/10"
          iconColor="text-primary"
          testId="stat-total"
        />
        <MetricCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock}
          subtitle={stats.pending > 0 ? "Awaiting payer response" : undefined}
          iconBg="bg-amber-100 dark:bg-amber-950/40"
          iconColor="text-amber-600 dark:text-amber-400"
          testId="stat-pending"
        />
        <MetricCard
          title="Approved"
          value={stats.approved}
          icon={CheckCircle2}
          subtitle={stats.approvalRate > 0 ? `${stats.approvalRate}% approval rate` : undefined}
          iconBg="bg-emerald-100 dark:bg-emerald-950/40"
          iconColor="text-emerald-600 dark:text-emerald-400"
          testId="stat-approved"
        />
        <MetricCard
          title="Denied"
          value={stats.denied}
          icon={XCircle}
          subtitle={stats.denied > 0 ? "Review and appeal" : undefined}
          iconBg="bg-red-100 dark:bg-red-950/40"
          iconColor="text-red-600 dark:text-red-400"
          testId="stat-denied"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Recent Authorizations</h3>
              </div>
              {recentAuths.length > 0 && (
                <Button asChild variant="ghost" size="sm" className="text-xs gap-1" data-testid="link-view-all-auths">
                  <Link href="/history">
                    View all <ArrowRight className="w-3 h-3" />
                  </Link>
                </Button>
              )}
            </div>
            <CardContent className="p-0 pb-2">
              {recentAuths.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="w-16 h-16 rounded-md bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <FileCheck className="w-8 h-8 text-muted-foreground/40" />
                  </div>
                  <p className="font-semibold text-sm">No authorizations yet</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                    Submit your first prior authorization to start tracking approvals, denials, and payer responses.
                  </p>
                  <Button asChild size="sm" className="mt-4 gap-1.5" data-testid="button-first-auth">
                    <Link href="/submit">
                      <Plus className="w-3.5 h-3.5" /> Submit First Authorization
                    </Link>
                  </Button>
                </div>
              ) : (
                <div>
                  {recentAuths.map((auth, idx) => {
                    const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                    return (
                      <div
                        key={auth.id}
                        className={`px-5 py-3.5 flex items-center gap-4 ${idx < recentAuths.length - 1 ? "border-b border-border" : ""}`}
                        data-testid={`auth-row-${auth.authId}`}
                      >
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${sc.dot}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-muted-foreground">{auth.authId}</span>
                            <Badge variant="secondary" className={`text-[10px] font-semibold ${sc.bg} ${sc.text} no-default-active-elevate`}>
                              {auth.status.charAt(0).toUpperCase() + auth.status.slice(1).replace("_", " ")}
                            </Badge>
                            {auth.urgency === "urgent" && (
                              <Badge variant="secondary" className="text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 no-default-active-elevate">
                                Urgent
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm font-medium truncate mt-1">{auth.patient}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {auth.procedure} · {auth.payer}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0 hidden sm:block">
                          <p className="text-[11px] text-muted-foreground">
                            {formatDistanceToNow(new Date(auth.submitted), { addSuffix: true })}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">{auth.physician}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {stats.total > 0 && (
            <Card>
              <div className="px-5 pt-5 pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-semibold text-sm">Performance Overview</h3>
                </div>
              </div>
              <CardContent className="px-5 pb-5 space-y-5">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/20" data-testid="perf-approval-rate">
                    <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{stats.approvalRate}%</p>
                    <p className="text-[11px] text-muted-foreground mt-1">Approval Rate</p>
                  </div>
                  <div className="text-center p-3 rounded-md bg-amber-50 dark:bg-amber-950/20" data-testid="perf-pending-rate">
                    <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                      {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}%
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">Pending Rate</p>
                  </div>
                  <div className="text-center p-3 rounded-md bg-red-50 dark:bg-red-950/20" data-testid="perf-denial-rate">
                    <p className="text-2xl font-extrabold text-red-600 dark:text-red-400 tabular-nums">
                      {stats.total > 0 ? Math.round((stats.denied / stats.total) * 100) : 0}%
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">Denial Rate</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground font-medium">Approved</span>
                      <span className="font-semibold tabular-nums">{stats.approved} of {stats.total}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                        style={{ width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground font-medium">Pending</span>
                      <span className="font-semibold tabular-nums">{stats.pending} of {stats.total}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-700"
                        style={{ width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground font-medium">Denied</span>
                      <span className="font-semibold tabular-nums">{stats.denied} of {stats.total}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full">
                      <div
                        className="h-full bg-red-500 rounded-full transition-all duration-700"
                        style={{ width: `${stats.total > 0 ? (stats.denied / stats.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Quick Actions</h3>
            <div className="space-y-2">
              <QuickAction
                icon={Plus}
                label="New Authorization"
                description="Submit a prior auth request"
                href="/submit"
                testId="quick-action-submit"
              />
              <QuickAction
                icon={Sparkles}
                label="Risk Analyzer"
                description="AI denial risk scoring"
                href="/risk-analyzer"
                testId="quick-action-risk"
              />
              <QuickAction
                icon={FileSearch}
                label="Appeal Generator"
                description="Auto-generate appeal letters"
                href="/appeals"
                testId="quick-action-appeals"
              />
              <QuickAction
                icon={ShieldCheck}
                label="Payer Intelligence"
                description="Approval rates by payer"
                href="/payer-intel"
                testId="quick-action-payer"
              />
            </div>
          </div>

          {(stats.denied > 0 || urgentAuths.length > 0) && (
            <Card>
              <div className="px-4 pt-4 pb-2">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-semibold text-sm">Notifications</h3>
                </div>
              </div>
              <CardContent className="px-4 pb-4 space-y-2">
                {stats.denied > 0 && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-red-50 dark:bg-red-950/20" data-testid="notification-denied">
                    <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-red-700 dark:text-red-400" data-testid="text-denied-count">
                        {stats.denied} denied authorization{stats.denied > 1 ? "s" : ""}
                      </p>
                      <p className="text-[11px] text-red-600/70 dark:text-red-400/60 mt-0.5">
                        Review and file appeals to recover revenue
                      </p>
                    </div>
                  </div>
                )}
                {urgentAuths.length > 0 && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-amber-50 dark:bg-amber-950/20" data-testid="notification-urgent">
                    <Zap className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400" data-testid="text-urgent-count">
                        {urgentAuths.length} urgent pending
                      </p>
                      <p className="text-[11px] text-amber-600/70 dark:text-amber-400/60 mt-0.5">
                        Requires immediate attention
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {stats.total === 0 && (
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Getting Started</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { step: "1", text: "Submit your first authorization", done: false },
                    { step: "2", text: "Run AI risk analysis before submitting", done: false },
                    { step: "3", text: "Track payer responses in real-time", done: false },
                    { step: "4", text: "Auto-generate appeals for any denials", done: false },
                  ].map((item) => (
                    <div key={item.step} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-[10px] font-bold text-primary">{item.step}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.text}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
