import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAYER_DATA, PAYER_LIST, STATUS_COLORS } from "@/lib/constants";
import { useCptCodes, useIcdCodes, useCodePairs } from "@/hooks/use-medical-codes";
import type { Authorization, CptCode, IcdCode } from "@shared/schema";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileSearch,
  Zap,
  FileText,
  Activity,
  ArrowRight,
} from "lucide-react";

interface RiskResult {
  score: number;
  level: "low" | "moderate" | "high" | "critical";
  denialLikelihood: number;
  factors: string[];
  recommendations: string[];
  topDenialReasons: string[];
}

function computeRisk(
  payer: string,
  cptCode: string,
  icdCode: string,
  cptCodes: CptCode[],
  icdCodes: IcdCode[],
  validPairs: string[],
): RiskResult {
  const payerInfo = PAYER_DATA[payer];
  const cptInfo = cptCodes.find((c) => c.code === cptCode);
  const icdInfo = icdCodes.find((c) => c.code === icdCode);

  let score = 0;
  const factors: string[] = [];
  const recommendations: string[] = [];

  if (!payerInfo || !cptInfo) {
    return {
      score: 50,
      level: "moderate",
      denialLikelihood: 50,
      factors: ["Insufficient data for analysis"],
      recommendations: ["Verify payer and procedure information"],
      topDenialReasons: [],
    };
  }

  const baseRisk = 100 - payerInfo.rate;
  score += baseRisk * 0.4;

  if (payerInfo.rate < 70) {
    factors.push(`${payer} has a low approval rate (${payerInfo.rate}%)`);
    recommendations.push("Consider peer-to-peer review before submission");
  } else if (payerInfo.rate < 80) {
    factors.push(`${payer} approval rate is moderate (${payerInfo.rate}%)`);
  } else {
    factors.push(`${payer} has a favorable approval rate (${payerInfo.rate}%)`);
  }

  if (cptInfo.requiresAuth) {
    score += 15;
    factors.push(`CPT ${cptCode} typically requires prior authorization`);
    recommendations.push("Ensure all clinical documentation is attached before submission");
  } else {
    factors.push(`CPT ${cptCode} may not require prior authorization`);
  }

  if (validPairs.length > 0 && !validPairs.includes(icdCode)) {
    score += 20;
    factors.push(`ICD ${icdCode} is not a standard pairing for CPT ${cptCode}`);
    recommendations.push(`Consider using one of the standard ICD codes: ${validPairs.join(", ")}`);
  } else if (validPairs.includes(icdCode)) {
    score -= 5;
    factors.push("CPT/ICD pairing is clinically appropriate");
  }

  if (cptInfo.category === "Orthopedic" || cptInfo.category === "Cardiac Surgery") {
    score += 10;
    factors.push(`${cptInfo.category} procedures face higher scrutiny`);
    recommendations.push("Include conservative treatment history documentation");
    recommendations.push("Document failed alternative therapies");
  }

  if (cptInfo.category === "Pain Management") {
    score += 8;
    factors.push("Pain management procedures often require step therapy documentation");
    recommendations.push("Document prior conservative treatments and their outcomes");
  }

  if (payerInfo.days > 4) {
    score += 5;
    factors.push(`Expected turnaround is ${payerInfo.days} days (slower than average)`);
    recommendations.push("Submit early to account for longer review times");
  }

  if (["Radiology", "E&M"].includes(cptInfo.category) && !cptInfo.requiresAuth) {
    score -= 10;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let level: RiskResult["level"] = "low";
  if (score >= 70) level = "critical";
  else if (score >= 50) level = "high";
  else if (score >= 30) level = "moderate";

  const denialLikelihood = Math.min(95, Math.max(5, Math.round(score * 0.85 + (100 - payerInfo.rate) * 0.15)));

  if (recommendations.length === 0) {
    recommendations.push("Standard documentation should be sufficient for this combination");
  }

  return {
    score,
    level,
    denialLikelihood,
    factors,
    recommendations,
    topDenialReasons: payerInfo.denials,
  };
}

const RISK_COLORS = {
  low: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-700 dark:text-emerald-400", bar: "bg-emerald-500" },
  moderate: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-700 dark:text-amber-400", bar: "bg-amber-500" },
  high: { bg: "bg-orange-50 dark:bg-orange-950/30", text: "text-orange-700 dark:text-orange-400", bar: "bg-orange-500" },
  critical: { bg: "bg-red-50 dark:bg-red-950/30", text: "text-red-700 dark:text-red-400", bar: "bg-red-500" },
};

function RiskGauge({ result }: { result: RiskResult }) {
  const colors = RISK_COLORS[result.level];
  const Icon = result.level === "low" ? CheckCircle2 : result.level === "critical" ? XCircle : AlertTriangle;

  return (
    <Card data-testid="card-risk-result">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm">Risk Assessment</h3>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-lg flex items-center justify-center ${colors.bg}`}>
            <span className={`text-2xl font-bold ${colors.text}`} data-testid="text-risk-score">{result.score}</span>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Icon className={`w-4 h-4 ${colors.text}`} />
              <span className={`text-sm font-semibold capitalize ${colors.text}`} data-testid="text-risk-level">
                {result.level} Risk
              </span>
            </div>
            <p className="text-xs text-muted-foreground" data-testid="text-denial-likelihood">
              Denial likelihood: {result.denialLikelihood}%
            </p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">Risk Score</span>
            <span className="font-semibold">{result.score}/100</span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${colors.bar}`}
              style={{ width: `${result.score}%` }}
            />
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Risk Factors</h4>
          <div className="space-y-1.5">
            {result.factors.map((f, i) => (
              <div key={i} className="flex items-start gap-2" data-testid={`text-factor-${i}`}>
                <Activity className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                <span className="text-xs">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Recommendations</h4>
          <div className="space-y-1.5">
            {result.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2" data-testid={`text-recommendation-${i}`}>
                <ArrowRight className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-xs">{r}</span>
              </div>
            ))}
          </div>
        </div>

        {result.topDenialReasons.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Top Denial Reasons for This Payer</h4>
            <div className="space-y-1.5">
              {result.topDenialReasons.map((reason, i) => (
                <div key={i} className="flex items-start gap-2" data-testid={`text-denial-reason-${i}`}>
                  <XCircle className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                  <span className="text-xs">{reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function RiskAnalyzer() {
  const [selectedPayer, setSelectedPayer] = useState("");
  const [selectedCpt, setSelectedCpt] = useState("");
  const [selectedIcd, setSelectedIcd] = useState("");
  const [result, setResult] = useState<RiskResult | null>(null);
  const [selectedAuthId, setSelectedAuthId] = useState("");

  const { data: auths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const { data: cptCodesData, isLoading: cptLoading } = useCptCodes();
  const { data: icdCodesData, isLoading: icdLoading } = useIcdCodes();
  const { data: codePairsData } = useCodePairs(selectedCpt || null);

  const cptCodes = cptCodesData ?? [];
  const icdCodes = icdCodesData ?? [];
  const validPairs = codePairsData ?? [];

  const codesLoading = cptLoading || icdLoading;

  const [pendingAnalysis, setPendingAnalysis] = useState(false);

  useEffect(() => {
    if (pendingAnalysis && selectedPayer && selectedCpt && selectedIcd && cptCodes.length > 0 && icdCodes.length > 0) {
      const r = computeRisk(selectedPayer, selectedCpt, selectedIcd, cptCodes, icdCodes, validPairs);
      setResult(r);
      setPendingAnalysis(false);
    }
  }, [pendingAnalysis, validPairs, cptCodes, icdCodes, selectedPayer, selectedCpt, selectedIcd]);

  function handleAnalyze() {
    if (!selectedPayer || !selectedCpt || !selectedIcd) return;
    const r = computeRisk(selectedPayer, selectedCpt, selectedIcd, cptCodes, icdCodes, validPairs);
    setResult(r);
  }

  function handleAnalyzeAuth(auth: Authorization) {
    setSelectedPayer(auth.payer);
    setSelectedCpt(auth.cpt);
    setSelectedIcd(auth.icd);
    setSelectedAuthId(auth.authId);
    setPendingAnalysis(true);
  }

  return (
    <div className="p-6 space-y-6" data-testid="risk-analyzer-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Risk Analyzer</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Analyze denial risk for CPT/ICD/payer combinations before submission
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card data-testid="card-risk-form">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Manual Risk Analysis</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {codesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-1.5">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-9 w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Payer</label>
                    <Select value={selectedPayer} onValueChange={setSelectedPayer}>
                      <SelectTrigger data-testid="select-payer">
                        <SelectValue placeholder="Select payer" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYER_LIST.map((p) => (
                          <SelectItem key={p} value={p} data-testid={`option-payer-${p.replace(/\s+/g, "-").toLowerCase()}`}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">CPT Code</label>
                    <Select value={selectedCpt} onValueChange={setSelectedCpt}>
                      <SelectTrigger data-testid="select-cpt">
                        <SelectValue placeholder="Select CPT" />
                      </SelectTrigger>
                      <SelectContent>
                        {cptCodes.map((c) => (
                          <SelectItem key={c.code} value={c.code} data-testid={`option-cpt-${c.code}`}>
                            {c.code} — {c.description}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">ICD-10 Code</label>
                    <Select value={selectedIcd} onValueChange={setSelectedIcd}>
                      <SelectTrigger data-testid="select-icd">
                        <SelectValue placeholder="Select ICD-10" />
                      </SelectTrigger>
                      <SelectContent>
                        {icdCodes.map((c) => (
                          <SelectItem key={c.code} value={c.code} data-testid={`option-icd-${c.code}`}>
                            {c.code} — {c.description}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <Button
                onClick={handleAnalyze}
                disabled={!selectedPayer || !selectedCpt || !selectedIcd || codesLoading}
                data-testid="button-analyze"
              >
                <FileSearch className="w-4 h-4 mr-2" />
                Analyze Risk
              </Button>
            </CardContent>
          </Card>

          {result && <RiskGauge result={result} />}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Analyze Existing Auth</h3>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : !auths || auths.length === 0 ? (
                <div className="py-6 text-center">
                  <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No authorizations to analyze</p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[500px] overflow-y-auto">
                  {auths.map((auth) => {
                    const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
                    const isSelected = selectedAuthId === auth.authId;
                    return (
                      <button
                        key={auth.id}
                        onClick={() => handleAnalyzeAuth(auth)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          isSelected ? "bg-primary/5 ring-1 ring-primary/20" : "hover-elevate"
                        }`}
                        data-testid={`button-analyze-auth-${auth.authId}`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-xs font-mono font-semibold text-primary">{auth.authId}</span>
                          <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${sc.bg} ${sc.text}`}>
                            <div className={`w-1 h-1 rounded-full ${sc.dot}`} />
                            {auth.status.charAt(0).toUpperCase() + auth.status.slice(1)}
                          </div>
                        </div>
                        <p className="text-xs truncate">{auth.patient}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {auth.cpt} &middot; {auth.payer}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Risk Levels</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {(["low", "moderate", "high", "critical"] as const).map((level) => {
                const c = RISK_COLORS[level];
                return (
                  <div key={level} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${c.bg}`} data-testid={`info-risk-level-${level}`}>
                    <div className={`w-2 h-2 rounded-full ${c.bar}`} />
                    <span className={`text-xs font-semibold capitalize ${c.text}`}>{level}</span>
                    <span className="text-[11px] text-muted-foreground ml-auto">
                      {level === "low" && "0-29"}
                      {level === "moderate" && "30-49"}
                      {level === "high" && "50-69"}
                      {level === "critical" && "70-100"}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
