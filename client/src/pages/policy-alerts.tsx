import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bell,
  AlertTriangle,
  Info,
  ShieldAlert,
  Calendar,
  Filter,
  FileText,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { PAYER_LIST } from "@/lib/constants";

type Severity = "critical" | "warning" | "info";
type ChangeType = "new_requirement" | "coverage_change" | "code_update";

interface PolicyAlert {
  id: number;
  payer: string;
  title: string;
  description: string;
  changeType: ChangeType;
  severity: Severity;
  effectiveDate: string;
  publishedDate: string;
  impactArea: string;
}

const SEVERITY_STYLES: Record<Severity, { bg: string; text: string; dot: string; label: string }> = {
  critical: {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-red-700 dark:text-red-400",
    dot: "bg-red-500",
    label: "Critical",
  },
  warning: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
    label: "Warning",
  },
  info: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-blue-700 dark:text-blue-400",
    dot: "bg-blue-500",
    label: "Info",
  },
};

const CHANGE_TYPE_LABELS: Record<ChangeType, string> = {
  new_requirement: "New Requirement",
  coverage_change: "Coverage Change",
  code_update: "Code Update",
};

const POLICY_ALERTS: PolicyAlert[] = [
  {
    id: 1,
    payer: "UnitedHealthcare",
    title: "Updated Prior Auth Requirements for Spinal Fusion Procedures",
    description: "Effective July 1, 2025, UnitedHealthcare will require peer-to-peer review and submission of conservative treatment documentation spanning at least 6 months for all spinal fusion procedures (CPT 22551, 22612, 22630). Failure to include updated imaging within 60 days of the request will result in automatic denial.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2025-07-01",
    publishedDate: "2025-05-15",
    impactArea: "Orthopedic / Spine Surgery",
  },
  {
    id: 2,
    payer: "Aetna",
    title: "Step Therapy Protocol Update for Biologic Medications",
    description: "Aetna has revised step therapy requirements for biologic medications used in rheumatoid arthritis and psoriatic arthritis. Patients must now trial two conventional DMARDs (including methotrexate) for a minimum of 12 weeks each before biologic authorization will be considered.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2025-06-15",
    publishedDate: "2025-05-10",
    impactArea: "Rheumatology",
  },
  {
    id: 3,
    payer: "Blue Cross Blue Shield",
    title: "MRI Authorization Threshold Change",
    description: "BCBS is lowering the authorization threshold for outpatient MRI studies. MRI of extremities (CPT 73721, 73221) will no longer require prior authorization when ordered by an orthopedic specialist. However, repeat MRI within 12 months will still require PA.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2025-06-01",
    publishedDate: "2025-05-08",
    impactArea: "Radiology",
  },
  {
    id: 4,
    payer: "Cigna",
    title: "New eviCore Partnership for Cardiology Procedures",
    description: "Cigna will transition all cardiology prior authorization reviews to eviCore beginning August 1, 2025. This includes echocardiograms, cardiac catheterizations, and stress tests. Providers must register with the eviCore portal and submit through their system.",
    changeType: "new_requirement",
    severity: "warning",
    effectiveDate: "2025-08-01",
    publishedDate: "2025-05-12",
    impactArea: "Cardiology",
  },
  {
    id: 5,
    payer: "Medicare",
    title: "LCD Revision for Lumbar Epidural Steroid Injections",
    description: "CMS has issued a revised Local Coverage Determination (LCD) for lumbar epidural steroid injections (CPT 64483). The new LCD limits injections to 3 per region per rolling 12-month period and requires documented failure of physical therapy (minimum 6 weeks).",
    changeType: "coverage_change",
    severity: "warning",
    effectiveDate: "2025-07-15",
    publishedDate: "2025-05-14",
    impactArea: "Pain Management",
  },
  {
    id: 6,
    payer: "Humana",
    title: "CPT Code Crosswalk Update for 2025 Q3",
    description: "Humana has released updated CPT code crosswalks effective Q3 2025. Several orthopedic procedure codes have been remapped. Providers should verify that their billing systems reflect the updated code mappings to avoid claim rejections.",
    changeType: "code_update",
    severity: "info",
    effectiveDate: "2025-07-01",
    publishedDate: "2025-05-11",
    impactArea: "Billing / All Specialties",
  },
  {
    id: 7,
    payer: "Anthem",
    title: "Mandatory Gold Card Program Enrollment",
    description: "Anthem is expanding its Gold Card program. Providers with approval rates above 90% over the past 12 months are now automatically enrolled and will have PA requirements waived for select procedures. Providers below 80% approval rate will face enhanced review requirements.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2025-06-15",
    publishedDate: "2025-05-09",
    impactArea: "All Specialties",
  },
  {
    id: 8,
    payer: "UnitedHealthcare",
    title: "Genetic Testing Prior Auth Expansion",
    description: "UnitedHealthcare is expanding prior authorization requirements to include all molecular and genetic testing panels (CPT 81400-81479). Ordering providers must now submit clinical rationale and family history documentation. Turnaround time for genetic testing PAs is expected to be 7-10 business days.",
    changeType: "new_requirement",
    severity: "warning",
    effectiveDate: "2025-08-15",
    publishedDate: "2025-05-16",
    impactArea: "Genetics / Oncology",
  },
  {
    id: 9,
    payer: "Medicaid",
    title: "Telehealth Parity Extension Through 2025",
    description: "State Medicaid programs have extended telehealth parity through December 2025. Audio-only visits (CPT 99441-99443) remain covered at the same rate as in-person visits. No prior authorization is required for established patient telehealth encounters.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2025-01-01",
    publishedDate: "2025-05-01",
    impactArea: "Telehealth / Primary Care",
  },
  {
    id: 10,
    payer: "Cigna",
    title: "Urgent: Sleep Study Authorization Changes",
    description: "Effective immediately, Cigna requires a completed Epworth Sleepiness Scale (ESS) score and STOP-BANG questionnaire with all polysomnography (CPT 95811) authorization requests. Submissions without these validated screening tools will be auto-denied.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2025-05-20",
    publishedDate: "2025-05-18",
    impactArea: "Sleep Medicine",
  },
  {
    id: 11,
    payer: "Kaiser Permanente",
    title: "Updated Formulary for Specialty Medications",
    description: "Kaiser Permanente has updated its specialty formulary for Q3 2025. Several high-cost biologics have been moved to non-preferred tier, requiring step therapy through biosimilar alternatives first. Existing patients on these medications will be grandfathered for 90 days.",
    changeType: "coverage_change",
    severity: "warning",
    effectiveDate: "2025-07-01",
    publishedDate: "2025-05-13",
    impactArea: "Pharmacy / Specialty",
  },
  {
    id: 12,
    payer: "Tricare",
    title: "New Referral Documentation Standards",
    description: "Tricare has updated referral documentation standards effective June 2025. All specialist referrals must now include the referring provider's clinical notes from the most recent visit, along with relevant diagnostic results. Referrals older than 90 days will no longer be accepted.",
    changeType: "new_requirement",
    severity: "warning",
    effectiveDate: "2025-06-01",
    publishedDate: "2025-05-07",
    impactArea: "All Specialties",
  },
];

function SeverityIcon({ severity }: { severity: Severity }) {
  switch (severity) {
    case "critical":
      return <ShieldAlert className="w-4 h-4 text-red-500" />;
    case "warning":
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    case "info":
      return <Info className="w-4 h-4 text-blue-500" />;
  }
}

export default function PolicyAlerts() {
  const [payerFilter, setPayerFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredAlerts = useMemo(() => {
    return POLICY_ALERTS.filter((alert) => {
      if (payerFilter !== "all" && alert.payer !== payerFilter) return false;
      if (severityFilter !== "all" && alert.severity !== severityFilter) return false;
      if (typeFilter !== "all" && alert.changeType !== typeFilter) return false;
      return true;
    }).sort((a, b) => {
      const severityOrder: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }, [payerFilter, severityFilter, typeFilter]);

  const criticalCount = POLICY_ALERTS.filter((a) => a.severity === "critical").length;
  const warningCount = POLICY_ALERTS.filter((a) => a.severity === "warning").length;
  const infoCount = POLICY_ALERTS.filter((a) => a.severity === "info").length;

  const uniquePayers = Array.from(new Set(POLICY_ALERTS.map((a) => a.payer))).sort();

  return (
    <div className="p-6 space-y-6" data-testid="policy-alerts-page">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Policy Alerts</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Payer policy changes and compliance notifications
          </p>
        </div>
        <Button variant="outline" size="sm" data-testid="button-refresh-alerts">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-critical">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-950/40 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-critical-count">{criticalCount}</p>
              <p className="text-xs text-muted-foreground">Critical Alerts</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-warning">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-warning-count">{warningCount}</p>
              <p className="text-xs text-muted-foreground">Warnings</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-info">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-info-count">{infoCount}</p>
              <p className="text-xs text-muted-foreground">Informational</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2 pb-4">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm">Filters</h3>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <div className="w-48">
              <Select value={payerFilter} onValueChange={setPayerFilter}>
                <SelectTrigger data-testid="select-payer-filter">
                  <SelectValue placeholder="All Payers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payers</SelectItem>
                  {uniquePayers.map((payer) => (
                    <SelectItem key={payer} value={payer}>{payer}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger data-testid="select-severity-filter">
                  <SelectValue placeholder="All Severities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger data-testid="select-type-filter">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="new_requirement">New Requirement</SelectItem>
                  <SelectItem value="coverage_change">Coverage Change</SelectItem>
                  <SelectItem value="code_update">Code Update</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="font-medium text-sm">No alerts match your filters</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try adjusting the filters above
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => {
            const sev = SEVERITY_STYLES[alert.severity];
            return (
              <Card key={alert.id} data-testid={`alert-card-${alert.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <SeverityIcon severity={alert.severity} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="space-y-1">
                          <h3 className="font-semibold text-sm" data-testid={`text-alert-title-${alert.id}`}>
                            {alert.title}
                          </h3>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-[11px]" data-testid={`badge-payer-${alert.id}`}>
                              {alert.payer}
                            </Badge>
                            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sev.bg} ${sev.text}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${sev.dot}`} />
                              {sev.label}
                            </div>
                            <Badge variant="secondary" className="text-[11px]" data-testid={`badge-type-${alert.id}`}>
                              {CHANGE_TYPE_LABELS[alert.changeType]}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                          <Calendar className="w-3 h-3" />
                          <span data-testid={`text-effective-date-${alert.id}`}>
                            Effective {new Date(alert.effectiveDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-alert-description-${alert.id}`}>
                        {alert.description}
                      </p>
                      <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <FileText className="w-3 h-3" />
                          <span>{alert.impactArea}</span>
                        </div>
                        <Button variant="ghost" size="sm" data-testid={`button-view-details-${alert.id}`}>
                          View Details
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div className="text-center text-xs text-muted-foreground pb-2" data-testid="text-results-count">
        Showing {filteredAlerts.length} of {POLICY_ALERTS.length} alerts
      </div>
    </div>
  );
}
