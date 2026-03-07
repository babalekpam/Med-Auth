import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CreditCard,
  CheckCircle2,
  Zap,
  FileText,
  ArrowUpRight,
  Calendar,
} from "lucide-react";

const CURRENT_PLAN = {
  name: "Professional",
  price: "$299",
  period: "per month",
  renewalDate: "February 15, 2025",
  features: [
    "Unlimited prior authorizations",
    "AI-powered risk analysis",
    "Automated appeal generation",
    "Payer intelligence dashboard",
    "HIPAA-compliant storage",
    "Priority support",
    "Team collaboration (up to 10 users)",
    "Custom analytics & reports",
  ],
};

const USAGE_STATS = [
  { label: "Authorizations this month", used: 47, limit: null, unit: "submitted" },
  { label: "Appeals generated", used: 12, limit: null, unit: "generated" },
  { label: "Team seats", used: 5, limit: 10, unit: "used" },
  { label: "API calls", used: 1240, limit: 5000, unit: "calls" },
];

const INVOICES = [
  { id: "INV-2025-001", date: "Jan 1, 2025", amount: "$299.00", status: "paid" },
  { id: "INV-2024-012", date: "Dec 1, 2024", amount: "$299.00", status: "paid" },
  { id: "INV-2024-011", date: "Nov 1, 2024", amount: "$299.00", status: "paid" },
  { id: "INV-2024-010", date: "Oct 1, 2024", amount: "$299.00", status: "paid" },
  { id: "INV-2024-009", date: "Sep 1, 2024", amount: "$249.00", status: "paid" },
];

export default function Billing() {
  return (
    <div className="p-6 space-y-6" data-testid="billing-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-billing-title">Billing & Subscription</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your subscription plan and billing information
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card data-testid="card-current-plan">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">Current Plan</h3>
              </div>
              <Badge className="text-xs">Active</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-3xl font-bold" data-testid="text-plan-name">{CURRENT_PLAN.name}</span>
                <span className="text-2xl font-bold text-primary" data-testid="text-plan-price">{CURRENT_PLAN.price}</span>
                <span className="text-sm text-muted-foreground">{CURRENT_PLAN.period}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>Next renewal: {CURRENT_PLAN.renewalDate}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {CURRENT_PLAN.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2 flex-wrap">
                <Button variant="outline" data-testid="button-change-plan">
                  <ArrowUpRight className="w-4 h-4 mr-2" />
                  Upgrade Plan
                </Button>
                <Button variant="ghost" data-testid="button-cancel-plan">Cancel Subscription</Button>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-invoices">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Recent Invoices</h3>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {INVOICES.map((invoice) => (
                  <div key={invoice.id} className="px-5 py-3.5 flex items-center justify-between gap-4" data-testid={`invoice-row-${invoice.id}`}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium font-mono" data-testid={`text-invoice-id-${invoice.id}`}>{invoice.id}</p>
                      <p className="text-xs text-muted-foreground">{invoice.date}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm font-semibold">{invoice.amount}</span>
                      <Badge variant="secondary" className="text-xs capitalize">{invoice.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card data-testid="card-usage">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Usage This Month</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {USAGE_STATS.map((stat, i) => (
                <div key={i} data-testid={`usage-stat-${i}`}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">{stat.label}</span>
                    <span className="font-semibold">
                      {stat.limit ? `${stat.used} / ${stat.limit}` : `${stat.used} ${stat.unit}`}
                    </span>
                  </div>
                  {stat.limit && (
                    <Progress value={(stat.used / stat.limit) * 100} className="h-2" />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card data-testid="card-payment-method">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Payment Method</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg border flex items-center gap-3">
                <div className="w-10 h-7 rounded bg-muted flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" data-testid="text-card-ending">Visa ending in 4242</p>
                  <p className="text-xs text-muted-foreground">Expires 12/2026</p>
                </div>
              </div>
              <Button variant="outline" className="w-full" data-testid="button-update-payment">
                Update Payment Method
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
