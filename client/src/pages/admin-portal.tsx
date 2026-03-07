import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STATUS_COLORS } from "@/lib/constants";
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
} from "lucide-react";
import { format } from "date-fns";
import { useEffect } from "react";

export default function AdminPortal() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      setLocation("/");
    }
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
  const { data: allUsers, isLoading: usersLoading } = useQuery<Omit<User, "password">[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: allAuths, isLoading: authsLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/admin/authorizations"],
  });

  const isLoading = usersLoading || authsLoading;

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  const users = allUsers || [];
  const auths = allAuths || [];

  const stats = {
    totalUsers: users.length,
    totalAuths: auths.length,
    approved: auths.filter((a) => a.status === "approved").length,
    denied: auths.filter((a) => a.status === "denied").length,
    pending: auths.filter((a) => a.status === "pending").length,
    practices: new Set(users.map((u) => u.practiceName)).size,
  };

  return (
    <div className="p-6 space-y-6" data-testid="admin-portal-page">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
          <Crown className="w-5 h-5 text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Owner Portal</h1>
          <p className="text-muted-foreground text-sm">Platform-wide administration and oversight</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card data-testid="admin-stat-users">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="admin-stat-auths">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Authorizations</p>
                <p className="text-2xl font-bold">{stats.totalAuths}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="admin-stat-practices">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Practices</p>
                <p className="text-2xl font-bold">{stats.practices}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Approval Rate</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.totalAuths > 0
                    ? Math.round((stats.approved / Math.max(stats.totalAuths - stats.pending, 1)) * 100)
                    : 0}%
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="w-4 h-4 mr-1.5" />
            Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="authorizations" data-testid="tab-authorizations">
            <FileCheck className="w-4 h-4 mr-1.5" />
            All Authorizations ({auths.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <div className="space-y-2">
            {users.map((user) => (
              <Card key={user.id} data-testid={`admin-user-${user.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-primary">
                        {user.firstName[0]}{user.lastName[0]}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="font-semibold text-sm">{user.firstName} {user.lastName}</span>
                        {user.role === "superadmin" && (
                          <Badge variant="default" className="text-[10px]">
                            <Crown className="w-3 h-3 mr-1" />
                            Super Admin
                          </Badge>
                        )}
                        {user.role === "admin" && (
                          <Badge variant="secondary" className="text-[10px]">Admin</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" />{user.email}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Building2 className="w-3 h-3" />{user.practiceName}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Shield className="w-3 h-3" />@{user.username}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 hidden sm:block">
                      <p className="text-xs text-muted-foreground">
                        {auths.filter((a) => a.userId === user.id).length} authorizations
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
            <Card>
              <CardContent className="p-12 text-center">
                <FileCheck className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="font-medium text-sm">No authorizations across the platform</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {auths.map((auth) => {
                const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                const owner = users.find((u) => u.id === auth.userId);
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
                          </div>
                          <p className="text-sm font-semibold">{auth.patient}</p>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-xs text-muted-foreground">{auth.cpt} - {auth.procedure}</span>
                            <span className="text-xs text-muted-foreground">{auth.payer}</span>
                            {owner && (
                              <span className="text-xs text-primary/70">
                                by {owner.firstName} {owner.lastName}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 hidden sm:block">
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(auth.submitted), "MMM d, yyyy")}
                          </p>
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
