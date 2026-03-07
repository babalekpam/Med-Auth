import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Authorization } from "@shared/schema";
import {
  CreditCard,
  CheckCircle2,
  Zap,
  FileText,
  ArrowUpRight,
  Calendar,
  Crown,
  Sparkles,
  Shield,
  AlertTriangle,
  X,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useSearch } from "wouter";

const PLANS = [
  {
    key: "trial",
    name: "Free Trial",
    price: "$0",
    period: "14 days",
    features: [
      "Up to 10 prior authorizations",
      "Basic risk analysis",
      "Email support",
      "1 user seat",
    ],
    icon: Shield,
    color: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800",
    badgeBg: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  {
    key: "starter",
    name: "Starter",
    price: "$297",
    period: "per month",
    features: [
      "Up to 100 prior authorizations/mo",
      "AI-powered risk analysis",
      "Appeal generation",
      "Payer intelligence",
      "HIPAA-compliant storage",
      "Email support",
      "Up to 3 user seats",
    ],
    icon: Zap,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 dark:bg-blue-950/40",
    badgeBg: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
  },
  {
    key: "professional",
    name: "Professional",
    price: "$497",
    period: "per month",
    popular: true,
    features: [
      "Unlimited prior authorizations",
      "AI-powered risk analysis",
      "Automated appeal generation",
      "Payer intelligence dashboard",
      "HIPAA-compliant storage",
      "Priority support",
      "Up to 10 user seats",
      "Custom analytics & reports",
      "Denial intelligence",
      "Policy alerts",
    ],
    icon: Sparkles,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-100 dark:bg-purple-950/40",
    badgeBg: "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400",
  },
  {
    key: "enterprise",
    name: "Enterprise",
    price: "$997",
    period: "per month",
    features: [
      "Everything in Professional",
      "Unlimited user seats",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee (99.9% uptime)",
      "Advanced analytics & BI",
      "Multi-location support",
      "White-label option",
      "Phone & Zoom support",
      "Custom training sessions",
    ],
    icon: Crown,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 dark:bg-amber-950/40",
    badgeBg: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  },
];

const PLAN_ORDER: Record<string, number> = { trial: 0, starter: 1, professional: 2, enterprise: 3 };

export default function Billing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [upgradeDialog, setUpgradeDialog] = useState<string | null>(null);
  const [cancelDialog, setCancelDialog] = useState(false);

  const { data: billingData, isLoading: billingLoading } = useQuery<{ plan: string; practiceId: string }>({
    queryKey: ["/api/billing/plan"],
  });

  const { data: auths } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);

  useEffect(() => {
    if (searchParams.get("success") === "true") {
      const plan = searchParams.get("plan");
      queryClient.invalidateQueries({ queryKey: ["/api/billing/plan"] });
      toast({
        title: "Subscription activated!",
        description: plan ? `You are now on the ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan.` : "Your plan has been updated.",
      });
      window.history.replaceState({}, "", "/billing");
    }
    if (searchParams.get("cancelled") === "true") {
      toast({ title: "Checkout cancelled", description: "No changes were made to your plan." });
      window.history.replaceState({}, "", "/billing");
    }
  }, []);

  const upgradeMutation = useMutation({
    mutationFn: async (plan: string) => {
      const res = await apiRequest("POST", "/api/billing/upgrade", { plan });
      return res.json();
    },
    onSuccess: (data: any, plan: string) => {
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["/api/billing/plan"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Plan upgraded!", description: `You are now on the ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan.` });
      setUpgradeDialog(null);
    },
    onError: (err: any) => {
      toast({ title: "Upgrade failed", description: err.message, variant: "destructive" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/billing/cancel");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/plan"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Subscription cancelled", description: "Your account has been downgraded to the free trial." });
      setCancelDialog(false);
    },
    onError: (err: any) => {
      toast({ title: "Cancel failed", description: err.message, variant: "destructive" });
    },
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/billing/portal");
      return res.json();
    },
    onSuccess: (data: any) => {
      if (data.url) window.location.href = data.url;
    },
    onError: (err: any) => {
      toast({ title: "Could not open billing portal", description: err.message, variant: "destructive" });
    },
  });

  const currentPlan = billingData?.plan || "trial";
  const currentPlanInfo = PLANS.find(p => p.key === currentPlan) || PLANS[0];
  const currentPlanOrder = PLAN_ORDER[currentPlan] || 0;

  const usage = useMemo(() => {
    const authCount = auths?.length || 0;
    const thisMonth = auths?.filter(a => {
      const d = new Date(a.submitted);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length || 0;
    const appealing = auths?.filter(a => a.status === "appealing" || a.status === "denied").length || 0;
    return { total: authCount, thisMonth, appealing };
  }, [auths]);

  if (billingLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-1.5"><Skeleton className="h-7 w-52" /><Skeleton className="h-4 w-80" /></div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2"><Skeleton className="h-64 w-full" /></div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="billing-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-billing-title">Billing & Subscription</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your subscription plan and billing information</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card data-testid="card-current-plan">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <currentPlanInfo.icon className={`w-4 h-4 ${currentPlanInfo.color}`} />
                <h3 className="font-semibold text-sm">Current Plan</h3>
              </div>
              <Badge className={`text-xs ${currentPlanInfo.badgeBg}`}>
                {currentPlan === "trial" ? "Trial" : "Active"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-3xl font-bold" data-testid="text-plan-name">{currentPlanInfo.name}</span>
                <span className={`text-2xl font-bold ${currentPlanInfo.color}`} data-testid="text-plan-price">{currentPlanInfo.price}</span>
                <span className="text-sm text-muted-foreground">{currentPlanInfo.period}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {currentPlanInfo.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2 flex-wrap">
                {currentPlanOrder < 3 && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      const nextPlan = PLANS.find(p => (PLAN_ORDER[p.key] || 0) > currentPlanOrder);
                      if (nextPlan) setUpgradeDialog(nextPlan.key);
                    }}
                    data-testid="button-change-plan"
                  >
                    <ArrowUpRight className="w-4 h-4 mr-2" />
                    Upgrade Plan
                  </Button>
                )}
                {currentPlan !== "trial" && (
                  <Button
                    variant="outline"
                    onClick={() => portalMutation.mutate()}
                    disabled={portalMutation.isPending}
                    data-testid="button-manage-billing"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {portalMutation.isPending ? "Opening..." : "Manage Billing"}
                  </Button>
                )}
                {currentPlan !== "trial" && (
                  <Button
                    variant="ghost"
                    className="text-red-600 dark:text-red-400"
                    onClick={() => setCancelDialog(true)}
                    data-testid="button-cancel-plan"
                  >
                    Cancel Subscription
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-plans">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">Available Plans</h3>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PLANS.filter(p => p.key !== "trial").map(plan => {
                  const planOrder = PLAN_ORDER[plan.key] || 0;
                  const isCurrent = plan.key === currentPlan;
                  const isDowngrade = planOrder < currentPlanOrder;
                  const isUpgrade = planOrder > currentPlanOrder;
                  return (
                    <div
                      key={plan.key}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        isCurrent ? "border-primary bg-primary/5" : plan.popular ? "border-purple-300 dark:border-purple-800" : "border-muted"
                      }`}
                      data-testid={`plan-card-${plan.key}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg ${plan.bg} flex items-center justify-center`}>
                            <plan.icon className={`w-4 h-4 ${plan.color}`} />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{plan.name}</p>
                            {plan.popular && <Badge variant="secondary" className="text-[9px] mt-0.5">Most Popular</Badge>}
                          </div>
                        </div>
                        {isCurrent && <Badge className="text-[10px]">Current</Badge>}
                      </div>
                      <div className="flex items-baseline gap-1 mb-3">
                        <span className="text-xl font-bold">{plan.price}</span>
                        <span className="text-xs text-muted-foreground">/{plan.period.replace("per ", "")}</span>
                      </div>
                      <ul className="space-y-1.5 mb-4">
                        {plan.features.slice(0, 4).map((f, i) => (
                          <li key={i} className="text-xs flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                        {plan.features.length > 4 && (
                          <li className="text-xs text-muted-foreground">+ {plan.features.length - 4} more features</li>
                        )}
                      </ul>
                      {isUpgrade && (
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => setUpgradeDialog(plan.key)}
                          data-testid={`button-upgrade-${plan.key}`}
                        >
                          Upgrade to {plan.name}
                        </Button>
                      )}
                      {isCurrent && (
                        <Button size="sm" className="w-full" variant="outline" disabled>
                          Current Plan
                        </Button>
                      )}
                      {isDowngrade && (
                        <Button size="sm" className="w-full" variant="ghost" disabled>
                          Included in your plan
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card data-testid="card-usage">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Usage Summary</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div data-testid="usage-stat-auths-month">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Authorizations this month</span>
                  <span className="font-semibold">{usage.thisMonth}</span>
                </div>
              </div>
              <div data-testid="usage-stat-auths-total">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Total authorizations</span>
                  <span className="font-semibold">{usage.total}</span>
                </div>
              </div>
              <div data-testid="usage-stat-appeals">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Denied / Appealing</span>
                  <span className="font-semibold">{usage.appealing}</span>
                </div>
              </div>
              <div data-testid="usage-stat-practice">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Practice</span>
                  <span className="font-semibold truncate ml-2">{user?.practiceName}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-plan-info">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Plan Details</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current plan</span>
                <Badge className={`text-[10px] ${currentPlanInfo.badgeBg}`}>{currentPlanInfo.name}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price</span>
                <span className="font-semibold">{currentPlanInfo.price} {currentPlanInfo.period}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Practice ID</span>
                <span className="font-mono text-[10px] text-muted-foreground">{billingData?.practiceId?.slice(0, 8)}...</span>
              </div>
              {currentPlan !== "trial" && (
                <div className="pt-2 border-t">
                  <p className="text-muted-foreground">Need help with billing? Contact us at <span className="text-primary font-medium">info@track-med.com</span></p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={!!upgradeDialog} onOpenChange={() => setUpgradeDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upgrade to {PLANS.find(p => p.key === upgradeDialog)?.name}</DialogTitle>
            <DialogDescription>
              You're about to upgrade from {currentPlanInfo.name} to {PLANS.find(p => p.key === upgradeDialog)?.name} ({PLANS.find(p => p.key === upgradeDialog)?.price}/{PLANS.find(p => p.key === upgradeDialog)?.period.replace("per ", "")}).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm font-medium">What you'll get:</p>
            <ul className="space-y-1.5">
              {PLANS.find(p => p.key === upgradeDialog)?.features.map((f, i) => (
                <li key={i} className="text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpgradeDialog(null)} data-testid="button-cancel-upgrade">
              Cancel
            </Button>
            <Button
              onClick={() => upgradeDialog && upgradeMutation.mutate(upgradeDialog)}
              disabled={upgradeMutation.isPending}
              data-testid="button-confirm-upgrade"
            >
              {upgradeMutation.isPending ? "Upgrading..." : "Confirm Upgrade"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelDialog} onOpenChange={setCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Cancel Subscription
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your {currentPlanInfo.name} subscription? Your account will be downgraded to the free trial with limited features.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">You will lose access to:</p>
            <ul className="space-y-1.5">
              {currentPlanInfo.features.slice(0, 5).map((f, i) => (
                <li key={i} className="text-sm flex items-center gap-2 text-muted-foreground">
                  <X className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialog(false)} data-testid="button-keep-plan">
              Keep My Plan
            </Button>
            <Button
              variant="destructive"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
              data-testid="button-confirm-cancel"
            >
              {cancelMutation.isPending ? "Cancelling..." : "Cancel Subscription"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
