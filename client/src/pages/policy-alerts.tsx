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
    title: "New AI-Assisted Review Process for High-Cost Procedures",
    description: "Effective April 1, 2026, UnitedHealthcare will implement AI-assisted clinical review for all procedures exceeding $10,000 in estimated cost. Providers must submit structured clinical data via the updated portal. Peer-to-peer review will be automatically triggered when AI confidence score falls below 70%. Expect initial turnaround delays of 2-3 business days during rollout.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2026-04-01",
    publishedDate: "2026-03-10",
    impactArea: "All Specialties",
  },
  {
    id: 2,
    payer: "Aetna",
    title: "Mandatory Electronic Prior Auth (ePA) for All Pharmacy Benefits",
    description: "Aetna now requires all pharmacy prior authorization requests to be submitted electronically via certified ePA platforms. Fax and phone submissions will no longer be accepted for pharmacy benefits effective April 15, 2026. Medical benefit PAs are not affected at this time. Providers must ensure their EHR supports NCPDP SCRIPT ePA transactions.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2026-04-15",
    publishedDate: "2026-03-08",
    impactArea: "Pharmacy / All Specialties",
  },
  {
    id: 3,
    payer: "Blue Cross Blue Shield",
    title: "Prior Auth Exemption for Preventive Imaging Screenings",
    description: "BCBS is eliminating prior authorization requirements for all preventive imaging screenings including mammography (CPT 77067), low-dose CT lung screening (CPT 71271), and colonoscopy (CPT 45378) when ordered according to USPSTF guidelines. This applies to all plan types effective immediately.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2026-03-01",
    publishedDate: "2026-02-20",
    impactArea: "Radiology / Gastroenterology",
  },
  {
    id: 4,
    payer: "Cigna",
    title: "Updated Clinical Criteria for Joint Replacement Surgery",
    description: "Cigna has adopted the 2026 AAOS evidence-based criteria for total knee and hip arthroplasty (CPT 27447, 27130). BMI threshold has been raised from 40 to 45, and the conservative treatment period has been reduced from 6 months to 3 months. Functional assessment scores (KOOS/HOOS) are now mandatory with all submissions.",
    changeType: "coverage_change",
    severity: "warning",
    effectiveDate: "2026-05-01",
    publishedDate: "2026-03-12",
    impactArea: "Orthopedic Surgery",
  },
  {
    id: 5,
    payer: "Medicare",
    title: "CMS Final Rule: Prior Auth for Additional Outpatient Services",
    description: "CMS has finalized the expansion of prior authorization to include outpatient total knee arthroplasty (TKA), cervical spinal fusion, and implantable cardiac defibrillators for Original Medicare. The rule also mandates 24-hour expedited review for urgent requests. Compliance is required by April 1, 2026.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2026-04-01",
    publishedDate: "2026-03-01",
    impactArea: "Orthopedic / Cardiology / Spine",
  },
  {
    id: 6,
    payer: "Humana",
    title: "CPT Code Updates for 2026 — Revised Crosswalks",
    description: "Humana has published the 2026 CPT crosswalk updates effective Q2. Key changes include revised codes for minimally invasive spine procedures, updated evaluation and management (E/M) add-on codes, and new digital health service codes. Providers should update billing systems before April 1 to avoid claim rejections.",
    changeType: "code_update",
    severity: "warning",
    effectiveDate: "2026-04-01",
    publishedDate: "2026-03-05",
    impactArea: "Billing / All Specialties",
  },
  {
    id: 7,
    payer: "Anthem",
    title: "Gold Card Program — Q1 2026 Enrollment Results",
    description: "Anthem has published Q1 2026 Gold Card results. Providers with 92%+ approval rate over the trailing 12 months have been auto-enrolled and will have PA waived for 47 procedure categories. Providers between 85-92% receive expedited review (24-hour turnaround). Providers below 85% are subject to enhanced documentation requirements.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2026-03-15",
    publishedDate: "2026-03-11",
    impactArea: "All Specialties",
  },
  {
    id: 8,
    payer: "UnitedHealthcare",
    title: "Behavioral Health Parity — Expanded PA Exemptions",
    description: "In compliance with the 2026 Mental Health Parity enforcement updates, UnitedHealthcare is removing prior authorization for initial outpatient behavioral health evaluations (CPT 90791, 90792) and the first 12 sessions of psychotherapy (CPT 90834, 90837). Intensive outpatient programs and higher levels of care still require PA.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2026-03-01",
    publishedDate: "2026-02-15",
    impactArea: "Behavioral Health / Psychiatry",
  },
  {
    id: 9,
    payer: "Medicaid",
    title: "Telehealth Parity Extended Through December 2026",
    description: "State Medicaid programs have extended telehealth parity through December 31, 2026. Audio-only visits (CPT 99441-99443) remain covered at the same rate as in-person visits. New for 2026: remote patient monitoring (CPT 99457-99458) is now covered without prior authorization for chronic disease management.",
    changeType: "coverage_change",
    severity: "info",
    effectiveDate: "2026-01-01",
    publishedDate: "2026-02-28",
    impactArea: "Telehealth / Primary Care",
  },
  {
    id: 10,
    payer: "Cigna",
    title: "Urgent: New Documentation Requirements for GLP-1 Medications",
    description: "Effective immediately, Cigna requires all GLP-1 receptor agonist prescriptions (semaglutide, tirzepatide) to include documented BMI history (6+ months), evidence of lifestyle modification program participation, and A1C results for diabetic patients. Prior authorizations submitted without complete documentation will be auto-denied within 48 hours.",
    changeType: "new_requirement",
    severity: "critical",
    effectiveDate: "2026-03-15",
    publishedDate: "2026-03-13",
    impactArea: "Endocrinology / Primary Care",
  },
  {
    id: 11,
    payer: "Kaiser Permanente",
    title: "Biosimilar-First Policy for Oncology Biologics",
    description: "Kaiser Permanente now requires biosimilar substitution as first-line for all oncology biologics where FDA-approved biosimilars are available. This includes rituximab, trastuzumab, and bevacizumab. Brand-name biologics require a documented clinical rationale for exception. Existing patients are grandfathered for the current treatment cycle only.",
    changeType: "coverage_change",
    severity: "warning",
    effectiveDate: "2026-04-01",
    publishedDate: "2026-03-07",
    impactArea: "Oncology / Pharmacy",
  },
  {
    id: 12,
    payer: "Tricare",
    title: "Updated Referral and PA Submission Portal",
    description: "Tricare has migrated to a new referral and prior authorization portal effective March 2026. All providers must re-register and link their NPI. The legacy portal will be decommissioned on April 30, 2026. The new system supports real-time eligibility checks and estimated turnaround times at submission.",
    changeType: "new_requirement",
    severity: "warning",
    effectiveDate: "2026-03-01",
    publishedDate: "2026-02-25",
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
