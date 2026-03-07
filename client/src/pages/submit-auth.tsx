import { useState } from "react";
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
import { CPT_CODES, ICD_CODES, PAYER_LIST, CODE_PAIRS, PAYER_DATA } from "@/lib/constants";
import { FileCheck, AlertTriangle, Info, Send, Loader2 } from "lucide-react";

export default function SubmitAuth() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    patient: "",
    dob: "",
    payer: "",
    cpt: "",
    procedure: "",
    icd: "",
    dx: "",
    urgency: "standard",
    physician: "",
    notes: "",
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await apiRequest("POST", "/api/authorizations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authorizations"] });
      toast({ title: "Authorization Submitted", description: "Your prior authorization has been submitted successfully." });
      setForm({
        patient: "",
        dob: "",
        payer: "",
        cpt: "",
        procedure: "",
        icd: "",
        dx: "",
        urgency: "standard",
        physician: "",
        notes: "",
      });
    },
    onError: (err: any) => {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    },
  });

  const handleCptChange = (code: string) => {
    const cptItem = CPT_CODES.find((c) => c.code === code);
    const suggestedIcds = CODE_PAIRS[code] || [];
    const suggestedIcd = suggestedIcds[0] || "";
    const icdItem = ICD_CODES.find((i) => i.code === suggestedIcd);
    setForm({
      ...form,
      cpt: code,
      procedure: cptItem?.desc || "",
      icd: suggestedIcd,
      dx: icdItem?.desc || "",
    });
  };

  const handleIcdChange = (code: string) => {
    const icdItem = ICD_CODES.find((i) => i.code === code);
    setForm({ ...form, icd: code, dx: icdItem?.desc || "" });
  };

  const selectedPayer = form.payer ? PAYER_DATA[form.payer] : null;
  const riskLevel = selectedPayer ? (selectedPayer.rate < 70 ? "high" : selectedPayer.rate < 80 ? "medium" : "low") : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6" data-testid="submit-auth-page">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileCheck className="w-6 h-6 text-primary" />
          New Prior Authorization
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Submit a new prior authorization request with intelligent code matching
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
                    {form.payer}: {selectedPayer.rate}% approval rate &middot; ~{selectedPayer.days} day turnaround
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Common denials: {selectedPayer.denials[0]}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Procedure & Diagnosis</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>CPT Code</Label>
                <Select value={form.cpt} onValueChange={handleCptChange}>
                  <SelectTrigger data-testid="select-cpt">
                    <SelectValue placeholder="Select procedure code" />
                  </SelectTrigger>
                  <SelectContent>
                    {CPT_CODES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.code} - {c.desc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>ICD-10 Code</Label>
                <Select value={form.icd} onValueChange={handleIcdChange}>
                  <SelectTrigger data-testid="select-icd">
                    <SelectValue placeholder="Select diagnosis code" />
                  </SelectTrigger>
                  <SelectContent>
                    {ICD_CODES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.code} - {c.desc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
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

        <div className="flex justify-end">
          <Button type="submit" disabled={mutation.isPending} size="lg" data-testid="button-submit-auth">
            {mutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            Submit Authorization
          </Button>
        </div>
      </form>
    </div>
  );
}
