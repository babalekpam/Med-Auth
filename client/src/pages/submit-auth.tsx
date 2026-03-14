import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAYER_LIST, PAYER_DATA } from "@/lib/constants";
import { useCptCodes, useIcdCodes, useCodePairs } from "@/hooks/use-medical-codes";
import { Checkbox } from "@/components/ui/checkbox";
import { FileCheck, AlertTriangle, Info, Send, Loader2, Search, X, CheckCircle2, Timer, ShieldCheck } from "lucide-react";
import type { CptCode, IcdCode } from "@shared/schema";

function CodeSearchSelect({
  label,
  codes,
  value,
  onSelect,
  placeholder,
  testId,
}: {
  label: string;
  codes: { code: string; description: string; category: string }[];
  value: string;
  onSelect: (code: string) => void;
  placeholder: string;
  testId: string;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = search.length > 0
    ? codes.filter(
        (c) =>
          c.code.toLowerCase().includes(search.toLowerCase()) ||
          c.description.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 30)
    : codes.slice(0, 30);

  const selectedItem = codes.find((c) => c.code === value);

  return (
    <div className="space-y-2" ref={ref}>
      <Label>{label}</Label>
      <div className="relative">
        {value && selectedItem && !open ? (
          <div
            className="flex items-center gap-2 border rounded-md px-3 py-2 text-sm cursor-pointer"
            onClick={() => { setOpen(true); setSearch(""); }}
            data-testid={testId}
          >
            <span className="font-mono font-bold text-primary text-xs">{selectedItem.code}</span>
            <span className="truncate flex-1">{selectedItem.description}</span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onSelect(""); setSearch(""); }}
              className="text-muted-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid={testId}
              placeholder={placeholder}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              className="pl-9"
            />
          </div>
        )}
        {open && (
          <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                {search ? "No codes found" : "Start typing to search..."}
              </div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent flex items-start gap-2"
                  onClick={() => { onSelect(c.code); setOpen(false); setSearch(""); }}
                  data-testid={`code-option-${c.code}`}
                >
                  <span className="font-mono font-bold text-primary text-xs shrink-0 pt-0.5">{c.code}</span>
                  <span className="flex-1">
                    <span className="block">{c.description}</span>
                    <span className="text-[10px] text-muted-foreground">{c.category}</span>
                  </span>
                </button>
              ))
            )}
            {codes.length > 30 && search.length === 0 && (
              <div className="px-3 py-2 text-xs text-muted-foreground text-center border-t">
                Type to search {codes.length} codes...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SubmitAuth() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    patient: "",
    dob: "",
    payer: "",
    memberId: "",
    groupNumber: "",
    subscriberName: "",
    subscriberDob: "",
    planType: "",
    cpt: "",
    procedure: "",
    icd: "",
    dx: "",
    urgency: "standard",
    physician: "",
    notes: "",
  });
  const [subscriberIsSelf, setSubscriberIsSelf] = useState(true);

  const { data: allCptCodes = [] } = useCptCodes();
  const { data: allIcdCodes = [] } = useIcdCodes();
  const { data: suggestedIcds = [] } = useCodePairs(form.cpt || null);

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await apiRequest("POST", "/api/authorizations", data);
      return await res.json();
    },
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/authorizations"] });
      const payerInfo = form.payer ? PAYER_DATA[form.payer] : null;
      const payerEmail = payerInfo?.priorAuthEmail;
      if (result.payerSubmittedAt || (payerEmail && !result.payerSubmissionError)) {
        toast({
          title: "Sent to " + form.payer,
          description: `Authorization ${result.authId} submitted directly to ${payerEmail}. Expected response in ~${payerInfo?.days || 3} business days.`,
        });
      } else if (result.payerSubmissionError) {
        toast({
          title: "Authorization Saved",
          description: `Saved to your dashboard but could not send to payer: ${result.payerSubmissionError}`,
          variant: "destructive",
        });
      } else {
        toast({ title: "Authorization Submitted", description: "Your prior authorization has been submitted successfully." });
      }
      setForm({
        patient: "",
        dob: "",
        payer: "",
        memberId: "",
        groupNumber: "",
        subscriberName: "",
        subscriberDob: "",
        planType: "",
        cpt: "",
        procedure: "",
        icd: "",
        dx: "",
        urgency: "standard",
        physician: "",
        notes: "",
      });
      setSubscriberIsSelf(true);
      setAutoSubmitPaused(false);
      setAutoCountdown(null);
      mutation.reset();
    },
    onError: (err: any) => {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    },
  });

  const handleCptChange = (code: string) => {
    if (!code) {
      setForm({ ...form, cpt: "", procedure: "", icd: "", dx: "" });
      return;
    }
    const cptItem = allCptCodes.find((c) => c.code === code);
    setForm({
      ...form,
      cpt: code,
      procedure: cptItem?.description || "",
      icd: "",
      dx: "",
    });
  };

  useEffect(() => {
    if (suggestedIcds.length > 0 && form.cpt && !form.icd && allIcdCodes.length > 0) {
      const firstIcd = suggestedIcds[0];
      const icdItem = allIcdCodes.find((i) => i.code === firstIcd);
      if (icdItem) {
        setForm((prev) => ({ ...prev, icd: firstIcd, dx: icdItem.description }));
      }
    }
  }, [suggestedIcds, form.cpt, allIcdCodes]);

  const handleIcdChange = (code: string) => {
    if (!code) {
      setForm({ ...form, icd: "", dx: "" });
      return;
    }
    const icdItem = allIcdCodes.find((i) => i.code === code);
    setForm({ ...form, icd: code, dx: icdItem?.description || "" });
  };

  const [autoCountdown, setAutoCountdown] = useState<number | null>(null);
  const [autoSubmitPaused, setAutoSubmitPaused] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedPayer = form.payer ? PAYER_DATA[form.payer] : null;
  const riskLevel = selectedPayer ? (selectedPayer.rate < 70 ? "high" : selectedPayer.rate < 80 ? "medium" : "low") : null;

  const isFormComplete = !!(
    form.patient.trim() &&
    form.dob &&
    form.payer &&
    form.memberId.trim() &&
    form.cpt &&
    form.procedure.trim() &&
    form.icd &&
    form.dx.trim() &&
    form.physician.trim()
  );

  useEffect(() => {
    if (isFormComplete && !mutation.isPending && !mutation.isSuccess && !autoSubmitPaused) {
      setAutoCountdown(5);
      countdownRef.current = setInterval(() => {
        setAutoCountdown((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            if (countdownRef.current) clearInterval(countdownRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (!isFormComplete) {
        setAutoCountdown(null);
        setAutoSubmitPaused(false);
      }
    }
    return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
  }, [isFormComplete, mutation.isPending, mutation.isSuccess, autoSubmitPaused]);

  useEffect(() => {
    if (autoCountdown === 0 && isFormComplete && !mutation.isPending && !autoSubmitPaused) {
      setAutoSubmitPaused(true);
      mutation.mutate(form);
      setAutoCountdown(null);
    }
  }, [autoCountdown]);

  const cancelAutoSubmit = () => {
    setAutoSubmitPaused(true);
    setAutoCountdown(null);
    if (countdownRef.current) clearInterval(countdownRef.current);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    setAutoCountdown(null);
    setAutoSubmitPaused(true);
    if (countdownRef.current) clearInterval(countdownRef.current);
    mutation.mutate(form);
  };

  const icdCodesForDisplay = form.cpt && suggestedIcds.length > 0
    ? allIcdCodes.filter((c) => suggestedIcds.includes(c.code))
        .concat(allIcdCodes.filter((c) => !suggestedIcds.includes(c.code)))
    : allIcdCodes;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6" data-testid="submit-auth-page">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileCheck className="w-6 h-6 text-primary" />
          New Prior Authorization
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Submit a new prior authorization request with intelligent code matching ({allCptCodes.length} CPT codes, {allIcdCodes.length} ICD-10 codes)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader className="pb-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Patient Information</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient">Patient Name</Label>
                <Input
                  id="patient"
                  data-testid="input-patient"
                  placeholder="Last, First"
                  value={form.patient}
                  onChange={(e) => setForm({ ...form, patient: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  data-testid="input-dob"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="physician">Referring Physician</Label>
              <Input
                id="physician"
                data-testid="input-physician"
                placeholder="Dr. Smith"
                value={form.physician}
                onChange={(e) => setForm({ ...form, physician: e.target.value })}
                required
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Insurance & Payer</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Insurance Payer</Label>
              <Select value={form.payer} onValueChange={(v) => setForm({ ...form, payer: v })}>
                <SelectTrigger data-testid="select-payer">
                  <SelectValue placeholder="Select payer" />
                </SelectTrigger>
                <SelectContent>
                  {PAYER_LIST.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedPayer && (
              <div className={`p-3 rounded-lg flex items-start gap-3 ${
                riskLevel === "high"
                  ? "bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30"
                  : riskLevel === "medium"
                  ? "bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30"
                  : "bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30"
              }`}>
                {riskLevel === "high" ? (
                  <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                ) : (
                  <Info className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                )}
                <div className="text-xs">
                  <p className="font-medium">
                    {form.payer}: {selectedPayer.rate}% approval rate · ~{selectedPayer.days} day turnaround
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Common denials: {selectedPayer.denials[0]}
                  </p>
                  <p className="mt-1 font-medium text-primary">
                    Direct submission to: {selectedPayer.priorAuthEmail}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Insurance Coverage</h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="memberId">Member / Policy ID <span className="text-destructive">*</span></Label>
                <Input
                  id="memberId"
                  data-testid="input-member-id"
                  placeholder="e.g. XYZ123456789"
                  value={form.memberId}
                  onChange={(e) => setForm({ ...form, memberId: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="groupNumber">Group Number</Label>
                <Input
                  id="groupNumber"
                  data-testid="input-group-number"
                  placeholder="e.g. GRP-001234"
                  value={form.groupNumber}
                  onChange={(e) => setForm({ ...form, groupNumber: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="planType">Plan Type</Label>
              <Select value={form.planType} onValueChange={(v) => setForm({ ...form, planType: v })}>
                <SelectTrigger data-testid="select-plan-type">
                  <SelectValue placeholder="Select plan type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PPO">PPO</SelectItem>
                  <SelectItem value="HMO">HMO</SelectItem>
                  <SelectItem value="EPO">EPO</SelectItem>
                  <SelectItem value="POS">POS</SelectItem>
                  <SelectItem value="Medicare">Medicare</SelectItem>
                  <SelectItem value="Medicaid">Medicaid</SelectItem>
                  <SelectItem value="Medicare Advantage">Medicare Advantage</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="subscriberSelf"
                  checked={subscriberIsSelf}
                  onCheckedChange={(checked) => {
                    setSubscriberIsSelf(!!checked);
                    if (checked) setForm({ ...form, subscriberName: "", subscriberDob: "" });
                  }}
                  data-testid="checkbox-subscriber-self"
                />
                <Label htmlFor="subscriberSelf" className="text-sm font-normal cursor-pointer">Patient is the primary subscriber</Label>
              </div>
              {!subscriberIsSelf && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6 border-l-2 border-primary/20">
                  <div className="space-y-2">
                    <Label htmlFor="subscriberName">Subscriber Name</Label>
                    <Input
                      id="subscriberName"
                      data-testid="input-subscriber-name"
                      placeholder="Last, First"
                      value={form.subscriberName}
                      onChange={(e) => setForm({ ...form, subscriberName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subscriberDob">Subscriber Date of Birth</Label>
                    <Input
                      id="subscriberDob"
                      type="date"
                      data-testid="input-subscriber-dob"
                      value={form.subscriberDob}
                      onChange={(e) => setForm({ ...form, subscriberDob: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Procedure & Diagnosis</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CodeSearchSelect
                label="CPT Code"
                codes={allCptCodes}
                value={form.cpt}
                onSelect={handleCptChange}
                placeholder="Search CPT codes..."
                testId="select-cpt"
              />
              <CodeSearchSelect
                label="ICD-10 Code"
                codes={icdCodesForDisplay}
                value={form.icd}
                onSelect={handleIcdChange}
                placeholder="Search ICD-10 codes..."
                testId="select-icd"
              />
            </div>
            {suggestedIcds.length > 0 && form.cpt && (
              <div className="p-2 bg-primary/5 rounded-lg text-xs text-primary flex items-center gap-2">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Suggested ICD-10 codes for this procedure are prioritized in the list</span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="procedure">Procedure Description</Label>
                <Input
                  id="procedure"
                  data-testid="input-procedure"
                  value={form.procedure}
                  onChange={(e) => setForm({ ...form, procedure: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dx">Diagnosis Description</Label>
                <Input
                  id="dx"
                  data-testid="input-dx"
                  value={form.dx}
                  onChange={(e) => setForm({ ...form, dx: e.target.value })}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Additional Details</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Urgency</Label>
              <Select value={form.urgency} onValueChange={(v) => setForm({ ...form, urgency: v })}>
                <SelectTrigger data-testid="select-urgency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Clinical Notes (Optional)</Label>
              <Textarea
                id="notes"
                data-testid="input-notes"
                placeholder="Additional clinical information to support the authorization..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="resize-none"
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {autoCountdown !== null && autoCountdown > 0 && (
          <Card className="border-primary/30 bg-primary/5" data-testid="auto-submit-banner">
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Timer className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Auto-submitting in {autoCountdown}s</p>
                    <p className="text-xs text-muted-foreground">
                      All fields complete — sending to {form.payer || "payer"}
                    </p>
                  </div>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={cancelAutoSubmit} data-testid="button-cancel-auto">
                  Cancel
                </Button>
              </div>
              <div className="mt-3 h-1.5 bg-muted rounded-full">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-1000"
                  style={{ width: `${((5 - autoCountdown) / 5) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between gap-4 flex-wrap">
          {isFormComplete && !autoCountdown && !mutation.isPending && (
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400" data-testid="form-ready-indicator">
              <CheckCircle2 className="w-4 h-4" />
              <span className="font-medium">All fields complete — ready to submit</span>
            </div>
          )}
          {!isFormComplete && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="form-incomplete-indicator">
              <Info className="w-3.5 h-3.5" />
              <span>Fill all required fields to auto-submit</span>
            </div>
          )}
          <div className="ml-auto">
            <Button type="submit" disabled={mutation.isPending} size="lg" data-testid="button-submit-auth">
              {mutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              {form.payer ? `Submit & Send to ${form.payer}` : "Submit Authorization"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
