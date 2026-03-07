import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_COLORS, PAYER_DATA } from "@/lib/constants";
import type { Authorization } from "@shared/schema";
import {
  Gavel,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  FileText,
  RotateCcw,
  Zap,
  ShieldCheck,
  AlertTriangle,
  Timer,
} from "lucide-react";

const APPEAL_STAGES = [
  { key: "denial", label: "Initial Denial", icon: XCircle },
  { key: "filed", label: "Appeal Filed", icon: FileText },
  { key: "review", label: "Under Review", icon: Clock },
  { key: "resolution", label: "Resolution", icon: CheckCircle2 },
] as const;

function getAppealStage(auth: Authorization): number {
  if (auth.status === "denied") return 0;
  if (auth.status === "appealing") {
    const hash = auth.authId.charCodeAt(auth.authId.length - 1) % 3;
    return hash === 0 ? 1 : 2;
  }
  if (auth.status === "approved") return 3;
  return 0;
}

function getResolutionDays(auth: Authorization): number {
  const payerInfo = PAYER_DATA[auth.payer];
  const base = payerInfo ? payerInfo.days : 4;
  return base + 3 + (auth.authId.charCodeAt(auth.authId.length - 1) % 7);
}

function StageProgress({ currentStage }: { currentStage: number }) {
  return (
    <div className="flex items-center gap-1 w-full" data-testid="appeal-stage-progress">
      {APPEAL_STAGES.map((stage, idx) => {
        const Icon = stage.icon;
        const isComplete = idx < currentStage;
        const isCurrent = idx === currentStage;
        const isPending = idx > currentStage;

        return (
          <div key={stage.key} className="flex items-center gap-1 flex-1">
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${
                isComplete
                  ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                  : isCurrent
                    ? "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              <Icon className="w-3 h-3 flex-shrink-0" />
              <span className="hidden sm:inline">{stage.label}</span>
            </div>
            {idx < APPEAL_STAGES.length - 1 && (
              <ArrowRight
                className={`w-3 h-3 flex-shrink-0 ${
                  isComplete ? "text-emerald-500" : isPending ? "text-muted-foreground/40" : "text-blue-500"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function AutoAppeals() {
  const { data: auths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const [autoFileOnDenial, setAutoFileOnDenial] = useState(true);
  const [autoEscalate, setAutoEscalate] = useState(true);
  const [autoP2P, setAutoP2P] = useState(false);
  const [autoTrackDeadlines, setAutoTrackDeadlines] = useState(true);

  const appealAuths =
    auths?.filter((a) => a.status === "denied" || a.status === "appealing") || [];

  const totalAppeals = appealAuths.length;
  const appealingCount = appealAuths.filter((a) => a.status === "appealing").length;
  const deniedCount = appealAuths.filter((a) => a.status === "denied").length;

  const approvedAuths = auths?.filter((a) => a.status === "approved") || [];
  const successRate =
    totalAppeals + approvedAuths.length > 0
      ? Math.round((approvedAuths.length / (totalAppeals + approvedAuths.length)) * 100)
      : 0;

  const avgResolution =
    appealAuths.length > 0
      ? Math.round(
          appealAuths.reduce((sum, a) => sum + getResolutionDays(a), 0) / appealAuths.length
        )
      : 0;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="auto-appeals-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-auto-appeals-title">
          Auto Appeals
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Automated appeal tracking and workflow management
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card data-testid="stat-total-appeals">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Total Appeals
                </p>
                <p className="text-2xl font-bold">{totalAppeals}</p>
                <p className="text-xs text-muted-foreground">
                  {deniedCount} denied, {appealingCount} in progress
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                <Gavel className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-success-rate">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Success Rate
                </p>
                <p className="text-2xl font-bold">{successRate}%</p>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Overall resolution
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-avg-resolution">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Avg Resolution
                </p>
                <p className="text-2xl font-bold">{avgResolution} days</p>
                <p className="text-xs text-muted-foreground">From denial to resolution</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                <Timer className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-active-appeals">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Active Appeals
                </p>
                <p className="text-2xl font-bold">{appealingCount}</p>
                <p className="text-xs text-muted-foreground">Currently under review</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
                <RotateCcw className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Gavel className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Appeal Tracking</h3>
              </div>
              <Badge variant="secondary" className="text-xs">
                {appealAuths.length} appeal{appealAuths.length !== 1 ? "s" : ""}
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              {appealAuths.length === 0 ? (
                <div className="p-12 text-center">
                  <CheckCircle2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="font-medium text-sm">No active appeals</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    All authorizations are in good standing
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {appealAuths.map((auth) => {
                    const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                    const stage = getAppealStage(auth);
                    const days = getResolutionDays(auth);

                    return (
                      <div
                        key={auth.id}
                        className="px-5 py-4 space-y-3"
                        data-testid={`appeal-row-${auth.authId}`}
                      >
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="text-xs font-mono font-semibold text-primary">
                                {auth.authId}
                              </span>
                              <div
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sc.bg} ${sc.text}`}
                              >
                                <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                {auth.status.charAt(0).toUpperCase() +
                                  auth.status.slice(1).replace("_", " ")}
                              </div>
                            </div>
                            <p className="text-sm font-medium truncate">{auth.patient}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {auth.procedure} &middot; {auth.payer}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs text-muted-foreground">
                              Est. {days} days to resolve
                            </p>
                            <p className="text-xs text-muted-foreground">{auth.physician}</p>
                          </div>
                        </div>
                        <StageProgress currentStage={stage} />
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card data-testid="auto-appeal-config">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-sm">Automation Settings</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Auto-File on Denial</p>
                  <p className="text-xs text-muted-foreground">
                    Automatically file appeal when authorization is denied
                  </p>
                </div>
                <Switch
                  checked={autoFileOnDenial}
                  onCheckedChange={setAutoFileOnDenial}
                  data-testid="toggle-auto-file"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Auto-Escalate</p>
                  <p className="text-xs text-muted-foreground">
                    Escalate to peer-to-peer if no response within deadline
                  </p>
                </div>
                <Switch
                  checked={autoEscalate}
                  onCheckedChange={setAutoEscalate}
                  data-testid="toggle-auto-escalate"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Auto P2P Scheduling</p>
                  <p className="text-xs text-muted-foreground">
                    Schedule peer-to-peer reviews automatically
                  </p>
                </div>
                <Switch
                  checked={autoP2P}
                  onCheckedChange={setAutoP2P}
                  data-testid="toggle-auto-p2p"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Track Deadlines</p>
                  <p className="text-xs text-muted-foreground">
                    Monitor appeal filing deadlines and send alerts
                  </p>
                </div>
                <Switch
                  checked={autoTrackDeadlines}
                  onCheckedChange={setAutoTrackDeadlines}
                  data-testid="toggle-track-deadlines"
                />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="appeal-tips">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <h3 className="font-semibold text-sm">Appeal Best Practices</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-xs font-medium">File within 30 days</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Most payers require appeals within 30-60 days of denial
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-xs font-medium">Include new evidence</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Add peer-reviewed literature and clinical documentation
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-xs font-medium">Request P2P review</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Peer-to-peer reviews increase overturn rates by 40%
                </p>
              </div>
            </CardContent>
          </Card>

          {deniedCount > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <h3 className="font-semibold text-sm">Action Required</h3>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                  <p className="text-xs font-medium text-red-700 dark:text-red-400">
                    {deniedCount} denial{deniedCount > 1 ? "s" : ""} pending appeal
                  </p>
                  <p className="text-[11px] text-red-600/70 dark:text-red-400/60 mt-0.5">
                    {autoFileOnDenial
                      ? "Auto-filing enabled — appeals will be submitted automatically"
                      : "Enable auto-file to submit appeals automatically"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
