import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { STATUS_COLORS } from "@/lib/constants";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Authorization, User } from "@shared/schema";
import {
  Crown,
  Users,
  FileCheck,
  Building2,
  Mail,
  Shield,
  CheckCircle2,
  Clock,
  XCircle,
  BarChart3,
  ShieldAlert,
  DollarSign,
  TrendingUp,
  Activity,
  AlertTriangle,
  Zap,
  Globe,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useEffect, useMemo, useState } from "react";

type AdminStats = {
  totalPractices: number;
  totalUsers: number;
  totalAuths: number;
  activeSubs: number;
  trialCount: number;
  starterCount: number;
  proCount: number;
  entCount: number;
  mrr: number;
};

type PracticeInfo = {
  id: string;
  name: string;
  plan: string;
  ownerId: string;
  createdAt: string;
  ownerEmail?: string;
  memberCount: number;
  authCount: number;
};

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-1.5 bg-muted rounded-full overflow-hidden w-full">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function StatCard({ label, value, icon: Icon, iconBg, iconColor, subtitle, trend }: {
  label: string; value: string | number; icon: any; iconBg: string; iconColor: string; subtitle?: string; trend?: { value: string; positive: boolean };
}) {
  return (
    <Card data-testid={`admin-stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
            {trend && (
              <div className={`flex items-center gap-1 text-[11px] font-medium ${trend.positive ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                {trend.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {trend.value}
              </div>
            )}
          </div>
          <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminPortal() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (user && user.role !== "superadmin") setLocation("/");
  }, [user, setLocation]);

  if (!user || user.role !== "superadmin") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <ShieldAlert className="w-12 h-12 text-muted-foreground/30 mx-auto" />
          <p className="font-medium text-sm">Access restricted to platform owners</p>
        </div>
      </div>
    );
  }

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({ queryKey: ["/api/admin/stats"] });
  const { data: allUsers, isLoading: usersLoading } = useQuery<Omit<User, "password">[]>({ queryKey: ["/api/admin/users"] });
  const { data: allAuths, isLoading: authsLoading } = useQuery<Authorization[]>({ queryKey: ["/api/admin/authorizations"] });
  const { data: practices, isLoading: practicesLoading } = useQuery<PracticeInfo[]>({ queryKey: ["/api/admin/practices"] });

  const updatePlan = useMutation({
    mutationFn: async ({ id, plan }: { id: string; plan: string }) => {
      await apiRequest("PATCH", `/api/admin/practices/${id}/plan`, { plan });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/practices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "Plan updated", description: "Subscription plan has been changed." });
    },
  });

  const isLoading = statsLoading || usersLoading || authsLoading || practicesLoading;
  const users = allUsers || [];
  const auths = allAuths || [];
  const pList = practices || [];

  const computed = useMemo(() => {
    if (!stats) return null;
    const approved = auths.filter(a => a.status === "approved").length;
    const denied = auths.filter(a => a.status === "denied").length;
    const pending = auths.filter(a => a.status === "pending").length;
    const appealing = auths.filter(a => a.status === "appealing").length;
    const decided = approved + denied;
    const approvalRate = decided > 0 ? Math.round((approved / decided) * 100) : 0;

    const byPayer: Record<string, { total: number; approved: number; denied: number }> = {};
    auths.forEach(a => {
      if (!byPayer[a.payer]) byPayer[a.payer] = { total: 0, approved: 0, denied: 0 };
      byPayer[a.payer].total++;
      if (a.status === "approved") byPayer[a.payer].approved++;
      if (a.status === "denied") byPayer[a.payer].denied++;
    });
    const topPayers = Object.entries(byPayer).sort((a, b) => b[1].total - a[1].total).slice(0, 6);

    const byStatus = [
      { label: "Approved", count: approved, color: "bg-emerald-500", textColor: "text-emerald-600 dark:text-emerald-400" },
      { label: "Pending", count: pending, color: "bg-amber-500", textColor: "text-amber-600 dark:text-amber-400" },
      { label: "Denied", count: denied, color: "bg-red-500", textColor: "text-red-600 dark:text-red-400" },
      { label: "Appealing", count: appealing, color: "bg-blue-500", textColor: "text-blue-600 dark:text-blue-400" },
    ];

    const recentAuths = [...auths].sort((a, b) => new Date(b.submitted).getTime() - new Date(a.submitted).getTime()).slice(0, 8);
    const recentUsers = [...users].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

    return { approved, denied, pending, appealing, approvalRate, byPayer, topPayers, byStatus, recentAuths, recentUsers };
  }, [stats, auths, users]);

  if (isLoading || !stats || !computed) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <div className="space-y-1.5"><Skeleton className="h-6 w-48" /><Skeleton className="h-4 w-72" /></div>
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>)}
        </div>
      </div>
    );
  }

  const planColors: Record<string, string> = {
    trial: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    starter: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
    professional: "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400",
    enterprise: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  };

  return (
    <div className="p-6 space-y-6" data-testid="admin-portal-page">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Owner Portal</h1>
            <p className="text-muted-foreground text-sm">Platform administration & revenue oversight</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="/admin/analytics" data-testid="link-site-analytics">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> Site Analytics
            </Button>
          </a>
          <Badge variant="outline" className="text-[10px] gap-1 px-2.5 py-1">
            <Globe className="w-3 h-3" /> Live
          </Badge>
          <Badge variant="outline" className="text-[10px] gap-1 px-2.5 py-1">
            <Activity className="w-3 h-3" /> {stats.totalPractices} tenants
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Monthly Revenue" value={`$${stats.mrr.toLocaleString()}`} icon={DollarSign}
          iconBg="bg-emerald-100 dark:bg-emerald-950/40" iconColor="text-emerald-600 dark:text-emerald-400"
          subtitle={`${stats.activeSubs} paid subscriptions`} />
        <StatCard label="Total Practices" value={stats.totalPractices} icon={Building2}
          iconBg="bg-blue-100 dark:bg-blue-950/40" iconColor="text-blue-600 dark:text-blue-400"
          subtitle={`${stats.trialCount} on trial`} />
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users}
          iconBg="bg-purple-100 dark:bg-purple-950/40" iconColor="text-purple-600 dark:text-purple-400"
          subtitle={`${(stats.totalUsers / Math.max(stats.totalPractices, 1)).toFixed(1)} avg per practice`} />
        <StatCard label="Authorizations" value={stats.totalAuths} icon={FileCheck}
          iconBg="bg-indigo-100 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400"
          subtitle={`${computed.approvalRate}% approval rate`} />
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Starter Plans" value={stats.starterCount} icon={Zap}
          iconBg="bg-blue-50 dark:bg-blue-950/30" iconColor="text-blue-500"
          subtitle={`$${stats.starterCount * 297}/mo`} />
        <StatCard label="Professional" value={stats.proCount} icon={Sparkles}
          iconBg="bg-purple-50 dark:bg-purple-950/30" iconColor="text-purple-500"
          subtitle={`$${stats.proCount * 497}/mo`} />
        <StatCard label="Enterprise" value={stats.entCount} icon={Crown}
          iconBg="bg-amber-50 dark:bg-amber-950/30" iconColor="text-amber-500"
          subtitle={`$${stats.entCount * 997}/mo`} />
        <StatCard label="Approval Rate" value={`${computed.approvalRate}%`} icon={TrendingUp}
          iconBg="bg-emerald-50 dark:bg-emerald-950/30" iconColor="text-emerald-500"
          subtitle={`${computed.approved} of ${computed.approved + computed.denied} decided`} />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">
            <BarChart3 className="w-4 h-4 mr-1.5" /> Overview
          </TabsTrigger>
          <TabsTrigger value="practices" data-testid="tab-practices">
            <Building2 className="w-4 h-4 mr-1.5" /> Practices ({pList.length})
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="w-4 h-4 mr-1.5" /> Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="authorizations" data-testid="tab-authorizations">
            <FileCheck className="w-4 h-4 mr-1.5" /> Authorizations ({auths.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <Card className="xl:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Authorization Status</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {computed.byStatus.map(s => (
                  <div key={s.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{s.label}</span>
                      <span className={`font-bold ${s.textColor}`}>{s.count}</span>
                    </div>
                    <MiniBar value={s.count} max={auths.length} color={s.color} />
                  </div>
                ))}
                <div className="pt-2 border-t">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-bold">{auths.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Top Payers</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {computed.topPayers.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No data yet</p>
                ) : (
                  computed.topPayers.map(([name, data]) => {
                    const rate = (data.approved + data.denied) > 0 ? Math.round((data.approved / (data.approved + data.denied)) * 100) : 0;
                    return (
                      <div key={name} className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">{name}</p>
                          <p className="text-[10px] text-muted-foreground">{data.total} auths</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className={`text-xs font-bold ${rate >= 75 ? "text-emerald-600 dark:text-emerald-400" : rate >= 50 ? "text-amber-600 dark:text-amber-400" : "text-red-500"}`}>{rate}%</p>
                          <p className="text-[10px] text-muted-foreground">approval</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            <Card className="xl:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Revenue Breakdown</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Starter ($297/mo)", count: stats.starterCount, revenue: stats.starterCount * 297, color: "bg-blue-500" },
                  { label: "Professional ($497/mo)", count: stats.proCount, revenue: stats.proCount * 497, color: "bg-purple-500" },
                  { label: "Enterprise ($997/mo)", count: stats.entCount, revenue: stats.entCount * 997, color: "bg-amber-500" },
                ].map(tier => (
                  <div key={tier.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{tier.label}</span>
                      <span className="font-bold">${tier.revenue.toLocaleString()}</span>
                    </div>
                    <MiniBar value={tier.revenue} max={stats.mrr || 1} color={tier.color} />
                    <p className="text-[10px] text-muted-foreground">{tier.count} {tier.count === 1 ? "practice" : "practices"}</p>
                  </div>
                ))}
                <div className="pt-3 border-t">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Total MRR</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">${stats.mrr.toLocaleString()}/mo</span>
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-muted-foreground">ARR</span>
                    <span className="font-bold">${(stats.mrr * 12).toLocaleString()}/yr</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Recent Authorizations</h3>
                </div>
              </CardHeader>
              <CardContent>
                {computed.recentAuths.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">No authorizations yet</p>
                ) : (
                  <div className="space-y-2">
                    {computed.recentAuths.map(auth => {
                      const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                      const owner = users.find(u => u.id === auth.userId);
                      return (
                        <div key={auth.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/40" data-testid={`recent-auth-${auth.authId}`}>
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${sc.dot}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-primary">{auth.authId}</span>
                              <span className="text-xs text-muted-foreground truncate">{auth.patient}</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground">
                              {auth.payer} · {owner ? `${owner.firstName} ${owner.lastName}` : "Unknown"}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${sc.bg} ${sc.text}`}>
                              {auth.status}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {formatDistanceToNow(new Date(auth.submitted), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Recent Users</h3>
                </div>
              </CardHeader>
              <CardContent>
                {computed.recentUsers.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">No users yet</p>
                ) : (
                  <div className="space-y-2">
                    {computed.recentUsers.map(u => (
                      <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/40" data-testid={`recent-user-${u.id}`}>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-[11px] font-bold text-primary">{u.firstName[0]}{u.lastName[0]}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{u.firstName} {u.lastName}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{u.email}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <Badge variant="secondary" className="text-[9px]">{u.role}</Badge>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="practices" className="mt-4">
          <div className="space-y-3">
            {pList.length === 0 ? (
              <Card><CardContent className="p-12 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="font-medium text-sm">No practices registered</p>
              </CardContent></Card>
            ) : (
              pList.map(p => (
                <Card key={p.id} data-testid={`admin-practice-${p.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4 flex-wrap">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{p.name}</span>
                          <Badge className={`text-[10px] ${planColors[p.plan] || planColors.trial}`}>{p.plan}</Badge>
                        </div>
                        <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{p.ownerEmail || "—"}</span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.memberCount} members</span>
                          <span className="flex items-center gap-1"><FileCheck className="w-3 h-3" />{p.authCount} auths</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{format(new Date(p.createdAt), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <Select
                          value={p.plan}
                          onValueChange={(plan) => updatePlan.mutate({ id: p.id, plan })}
                        >
                          <SelectTrigger className="h-8 text-xs w-[140px]" data-testid={`select-plan-${p.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="trial">Trial</SelectItem>
                            <SelectItem value="starter">Starter</SelectItem>
                            <SelectItem value="professional">Professional</SelectItem>
                            <SelectItem value="enterprise">Enterprise</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <div className="space-y-2">
            {users.map(u => (
              <Card key={u.id} data-testid={`admin-user-${u.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-primary">{u.firstName[0]}{u.lastName[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="font-semibold text-sm">{u.firstName} {u.lastName}</span>
                        {u.role === "superadmin" && (
                          <Badge variant="default" className="text-[10px]"><Crown className="w-3 h-3 mr-1" />Super Admin</Badge>
                        )}
                        {u.role === "admin" && <Badge variant="secondary" className="text-[10px]">Admin</Badge>}
                        {u.emailVerified ? (
                          <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-300"><CheckCircle2 className="w-3 h-3 mr-1" />Verified</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300"><AlertTriangle className="w-3 h-3 mr-1" />Unverified</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" />{u.email}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><Building2 className="w-3 h-3" />{u.practiceName}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><Shield className="w-3 h-3" />@{u.username}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 hidden sm:block space-y-1">
                      <p className="text-xs font-semibold">{auths.filter(a => a.userId === u.id).length} auths</p>
                      <p className="text-[10px] text-muted-foreground">
                        Joined {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="authorizations" className="mt-4">
          {auths.length === 0 ? (
            <Card><CardContent className="p-12 text-center">
              <FileCheck className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="font-medium text-sm">No authorizations across the platform</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-2">
              {auths.map(auth => {
                const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                const owner = users.find(u => u.id === auth.userId);
                return (
                  <Card key={auth.id} data-testid={`admin-auth-${auth.authId}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="text-xs font-mono font-bold text-primary">{auth.authId}</span>
                            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sc.bg} ${sc.text}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                              {auth.status.charAt(0).toUpperCase() + auth.status.slice(1).replace("_", " ")}
                            </div>
                            {auth.risk >= 40 && (
                              <Badge variant="outline" className="text-[10px] text-red-500 border-red-300">
                                <AlertTriangle className="w-3 h-3 mr-1" />Risk {auth.risk}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm font-semibold">{auth.patient}</p>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-xs text-muted-foreground">{auth.cpt} - {auth.procedure}</span>
                            <span className="text-xs text-muted-foreground">{auth.payer}</span>
                            {owner && <span className="text-xs text-primary/70">by {owner.firstName} {owner.lastName} ({owner.practiceName})</span>}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 hidden sm:block">
                          <p className="text-xs text-muted-foreground">{format(new Date(auth.submitted), "MMM d, yyyy")}</p>
                          <p className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(auth.submitted), { addSuffix: true })}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
