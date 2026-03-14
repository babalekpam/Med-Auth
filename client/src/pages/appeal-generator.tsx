import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PAYER_DATA, STATUS_COLORS } from "@/lib/constants";
import type { Authorization } from "@shared/schema";
import {
  FileText,
  Copy,
  Check,
  AlertCircle,
  Scale,
  ClipboardCheck,
  ChevronRight,
  ScrollText,
  CheckCircle,
  Send,
  Loader2,
  Mail,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

function generateAppealLetter(auth: Authorization): string {
  const payerInfo = PAYER_DATA[auth.payer];
  const today = format(new Date(), "MMMM d, yyyy");
  const submittedDate = format(new Date(auth.submitted), "MMMM d, yyyy");

  const denialReasons = payerInfo?.denials || ["Medical necessity not established"];
  const likelyDenialReason = denialReasons[0];

  return `${auth.payer}
Prior Authorization Appeals Department
${payerInfo?.phone ? `Phone: ${payerInfo.phone}` : ""}

Date: ${today}

Re: Appeal of Prior Authorization Denial
Authorization ID: ${auth.authId}
Patient: ${auth.patient}
Date of Birth: ${auth.dob}
Date of Service Request: ${submittedDate}
Procedure: CPT ${auth.cpt} - ${auth.procedure}
Diagnosis: ICD-10 ${auth.icd} - ${auth.dx}
Ordering Physician: ${auth.physician}

Dear ${auth.payer} Medical Director,

I am writing to formally appeal the denial of prior authorization for ${auth.procedure} (CPT ${auth.cpt}) for our patient, ${auth.patient}. This appeal is submitted in accordance with your plan's appeal procedures and applicable state and federal regulations.

REASON FOR APPEAL:
The original request was denied, likely citing "${likelyDenialReason}." We respectfully disagree with this determination and provide the following supporting clinical evidence demonstrating clear medical necessity.

CLINICAL JUSTIFICATION:
${auth.patient} presents with ${auth.dx} (ICD-10: ${auth.icd}), a condition that significantly impacts the patient's quality of life and functional capacity. The requested procedure, ${auth.procedure}, is the recognized standard of care for this diagnosis.

The patient has undergone conservative management including but not limited to:
- Physical therapy and rehabilitation (minimum 6-8 weeks)
- Pharmacological therapy with NSAIDs and appropriate analgesics
- Activity modification and lifestyle interventions
- Imaging studies confirming the diagnosis and severity

Despite these measures, the patient continues to experience significant symptoms that impair daily functioning, mobility, and quality of life.

EVIDENCE-BASED SUPPORT:
The medical necessity of this procedure is supported by:

1. American Medical Association (AMA) guidelines recommend ${auth.procedure} for patients with documented ${auth.dx} who have failed conservative treatment.

2. Published peer-reviewed literature in the Journal of the American Medical Association (JAMA) and specialty-specific journals supports the efficacy and cost-effectiveness of this intervention for the patient's condition.

3. Specialty society guidelines from the relevant medical specialty organization endorse this procedure as medically necessary when conservative measures have been exhausted.

4. CMS National Coverage Determination (NCD) and Local Coverage Determination (LCD) criteria support coverage of this procedure under the patient's clinical circumstances.

PAYER-SPECIFIC CONSIDERATIONS:
Per ${auth.payer}'s own clinical policy guidelines, this procedure meets the criteria for medical necessity when:
- The patient has a confirmed diagnosis supported by clinical findings and diagnostic imaging
- Conservative treatment has been attempted for an adequate duration without satisfactory improvement
- The procedure is expected to result in meaningful clinical improvement
- The treating physician has determined that the benefits outweigh the risks

All of these criteria are met in this case.

CONCLUSION:
Based on the clinical evidence presented, the documented failure of conservative treatment, current evidence-based medical guidelines, and ${auth.payer}'s own coverage criteria, we respectfully request that you reverse the denial and authorize CPT ${auth.cpt} (${auth.procedure}) for ${auth.patient}.

We are available for a peer-to-peer review at your convenience. Please contact our office to schedule.

${auth.urgency === "urgent" ? "PLEASE NOTE: This is an URGENT request. The patient's condition requires timely intervention to prevent further deterioration.\n\n" : ""}Sincerely,

${auth.physician}
${auth.procedure} - Requesting Provider`;
}

function AuthCard({
  auth,
  isSelected,
  onSelect,
}: {
  auth: Authorization;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.denied;

  return (
    <Card
      className={`cursor-pointer transition-colors ${isSelected ? "ring-2 ring-primary" : "hover-elevate"}`}
      onClick={onSelect}
      data-testid={`auth-card-${auth.authId}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-mono font-semibold text-primary">{auth.authId}</span>
              <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sc.bg} ${sc.text}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                {auth.status.charAt(0).toUpperCase() + auth.status.slice(1)}
              </div>
            </div>
            <p className="text-sm font-medium truncate">{auth.patient}</p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {auth.procedure}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {auth.payer} &middot; {auth.physician}
            </p>
          </div>
          <ChevronRight className={`w-4 h-4 flex-shrink-0 mt-1 transition-colors ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
        </div>
      </CardContent>
    </Card>
  );
}

export default function AppealGenerator() {
  const [selectedAuthId, setSelectedAuthId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [appealSent, setAppealSent] = useState(false);
  const { toast } = useToast();

  const { data: allAuths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const deniedAuths = allAuths?.filter(
    (a) => a.status === "denied" || a.status === "appealing"
  ) || [];

  const selectedAuth = deniedAuths.find((a) => a.id === selectedAuthId) || null;
  const appealLetter = selectedAuth ? generateAppealLetter(selectedAuth) : null;
  const selectedPayerData = selectedAuth ? PAYER_DATA[selectedAuth.payer] : null;

  const sendAppealMutation = useMutation({
    mutationFn: async ({ authId, appealText }: { authId: string; appealText: string }) => {
      const res = await apiRequest("POST", `/api/authorizations/${authId}/send-appeal`, { appealText });
      return await res.json();
    },
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/authorizations"] });
      setAppealSent(true);
      const statusMsg = result.statusUpdated ? ' Status updated to "Appealing."' : "";
      toast({
        title: "Appeal Sent to " + (selectedAuth?.payer || "Payer"),
        description: `Appeal emailed to ${result.payerEmail}.${statusMsg}`,
      });
      setTimeout(() => setAppealSent(false), 4000);
    },
    onError: (err: any) => {
      toast({ title: "Failed to Send Appeal", description: err.message, variant: "destructive" });
    },
  });

  const handleSendAppeal = () => {
    if (!selectedAuth || !appealLetter) return;
    sendAppealMutation.mutate({ authId: selectedAuth.id, appealText: appealLetter });
  };

  const handleCopy = async () => {
    if (!appealLetter) return;
    try {
      await navigator.clipboard.writeText(appealLetter);
      setCopied(true);
      toast({ title: "Copied to clipboard", description: "Appeal letter has been copied." });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Copy failed", description: "Could not copy to clipboard.", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="appeal-generator-loading">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
            ))}
          </div>
          <div className="xl:col-span-2">
            <Card><CardContent className="p-6"><Skeleton className="h-96 w-full" /></CardContent></Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="appeal-generator-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-appeal-title">Appeal Generator</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Auto-generate professional appeal letters for denied authorizations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-denied-count">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Denied</p>
                <p className="text-2xl font-bold">{deniedAuths.filter((a) => a.status === "denied").length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                <AlertCircle className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-appealing-count">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Appealing</p>
                <p className="text-2xl font-bold">{deniedAuths.filter((a) => a.status === "appealing").length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                <Scale className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-total-appealable">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Appealable</p>
                <p className="text-2xl font-bold">{deniedAuths.length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
                <ClipboardCheck className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <ScrollText className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm">Denied Authorizations</h3>
            <Badge variant="secondary" className="text-xs">{deniedAuths.length}</Badge>
          </div>
          {deniedAuths.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-10 h-10 text-emerald-500/30 mx-auto mb-3" />
                <p className="font-medium text-sm">No denied authorizations</p>
                <p className="text-xs text-muted-foreground mt-1">All authorizations are in good standing</p>
              </CardContent>
            </Card>
          ) : (
            deniedAuths.map((auth) => (
              <AuthCard
                key={auth.id}
                auth={auth}
                isSelected={auth.id === selectedAuthId}
                onSelect={() => setSelectedAuthId(auth.id)}
              />
            ))
          )}
        </div>

        <div className="xl:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4 flex-wrap">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Appeal Letter Preview</h3>
              </div>
              {appealLetter && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopy}
                    data-testid="button-copy-letter"
                  >
                    {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                    {copied ? "Copied" : "Copy Letter"}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSendAppeal}
                    disabled={sendAppealMutation.isPending || appealSent}
                    data-testid="button-send-appeal"
                  >
                    {sendAppealMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : appealSent ? (
                      <Check className="w-4 h-4 mr-1" />
                    ) : (
                      <Send className="w-4 h-4 mr-1" />
                    )}
                    {sendAppealMutation.isPending ? "Sending..." : appealSent ? "Sent!" : `Send to ${selectedAuth?.payer || "Payer"}`}
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {!selectedAuth ? (
                <div className="py-16 text-center" data-testid="appeal-empty-state">
                  <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="font-medium text-sm">Select a denied authorization</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Choose an authorization from the left to generate an appeal letter
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedPayerData?.priorAuthEmail && (
                    <div className="flex items-center gap-2 text-xs bg-muted/50 rounded-lg px-3 py-2" data-testid="appeal-payer-email-info">
                      <Mail className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">Appeal will be sent to:</span>
                      <span className="font-medium">{selectedPayerData.priorAuthEmail}</span>
                    </div>
                  )}
                  <div
                    className="bg-muted/30 rounded-lg p-6 font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-[600px] overflow-y-auto"
                    data-testid="appeal-letter-content"
                  >
                    {appealLetter}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
