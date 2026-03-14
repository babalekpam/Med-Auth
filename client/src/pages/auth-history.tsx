import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_COLORS } from "@/lib/constants";
import type { Authorization } from "@shared/schema";
import { Search, Filter, Clock, User, Stethoscope, Building2, Calendar, FileText, CheckCircle2, XCircle, AlertCircle, ShieldCheck } from "lucide-react";
import { format } from "date-fns";

export default function AuthHistory() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAuth, setSelectedAuth] = useState<Authorization | null>(null);

  const { data: auths, isLoading } = useQuery<Authorization[]>({
    queryKey: ["/api/authorizations"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/authorizations/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authorizations"] });
      toast({ title: "Status Updated", description: "Authorization status has been updated." });
    },
  });

  const filtered = (auths || []).filter((a) => {
    const matchSearch = search === "" || 
      a.patient.toLowerCase().includes(search.toLowerCase()) ||
      a.authId.toLowerCase().includes(search.toLowerCase()) ||
      a.payer.toLowerCase().includes(search.toLowerCase()) ||
      a.cpt.includes(search);
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="auth-history-page">
      <div>
        <h1 className="text-2xl font-bold">Authorization History</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage all prior authorization requests</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by patient, auth ID, payer, or CPT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-status-filter">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="denied">Denied</SelectItem>
            <SelectItem value="appealing">Appealing</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="text-xs text-muted-foreground">{filtered.length} authorization{filtered.length !== 1 ? "s" : ""} found</div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-medium text-sm">No authorizations found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((auth) => {
            const sc = STATUS_COLORS[auth.status] || STATUS_COLORS.pending;
            return (
              <Card key={auth.id} className="hover-elevate cursor-pointer" data-testid={`auth-card-${auth.authId}`}>
                <CardContent
                  className="p-4"
                  onClick={() => setSelectedAuth(auth)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-mono font-bold text-primary">{auth.authId}</span>
                        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${sc.bg} ${sc.text}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {auth.status.charAt(0).toUpperCase() + auth.status.slice(1).replace("_", " ")}
                        </div>
                        {auth.urgency === "urgent" && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Urgent</Badge>
                        )}
                        {auth.urgency === "emergency" && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Emergency</Badge>
                        )}
                      </div>
                      <p className="text-sm font-semibold">{auth.patient}</p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Stethoscope className="w-3 h-3" /> {auth.cpt} - {auth.procedure}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {auth.payer}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 hidden sm:block">
                      <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(auth.submitted), "MMM d, yyyy")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{auth.physician}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!selectedAuth} onOpenChange={() => setSelectedAuth(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Authorization Details
            </DialogTitle>
          </DialogHeader>
          {selectedAuth && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Auth ID</p>
                  <p className="font-mono font-bold text-primary">{selectedAuth.authId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Status</p>
                  <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[selectedAuth.status]?.bg} ${STATUS_COLORS[selectedAuth.status]?.text}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[selectedAuth.status]?.dot}`} />
                    {selectedAuth.status.charAt(0).toUpperCase() + selectedAuth.status.slice(1)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Patient</p>
                  <p className="font-medium flex items-center gap-1"><User className="w-3 h-3" />{selectedAuth.patient}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Date of Birth</p>
                  <p>{selectedAuth.dob}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Payer</p>
                  <p className="flex items-center gap-1"><Building2 className="w-3 h-3" />{selectedAuth.payer}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Physician</p>
                  <p>{selectedAuth.physician}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">CPT Code</p>
                  <p className="font-mono">{selectedAuth.cpt}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">ICD-10</p>
                  <p className="font-mono">{selectedAuth.icd}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground mb-0.5">Procedure</p>
                  <p>{selectedAuth.procedure}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground mb-0.5">Diagnosis</p>
                  <p>{selectedAuth.dx}</p>
                </div>
                {selectedAuth.notes && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground mb-0.5">Clinical Notes</p>
                    <p className="text-sm">{selectedAuth.notes}</p>
                  </div>
                )}
              </div>

              {(selectedAuth.memberId || selectedAuth.groupNumber || selectedAuth.planType) && (
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">Insurance Coverage</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {selectedAuth.memberId && (
                      <div data-testid="detail-member-id">
                        <p className="text-xs text-muted-foreground mb-0.5">Member / Policy ID</p>
                        <p className="font-mono font-medium">{selectedAuth.memberId}</p>
                      </div>
                    )}
                    {selectedAuth.groupNumber && (
                      <div data-testid="detail-group-number">
                        <p className="text-xs text-muted-foreground mb-0.5">Group Number</p>
                        <p className="font-mono font-medium">{selectedAuth.groupNumber}</p>
                      </div>
                    )}
                    {selectedAuth.planType && (
                      <div data-testid="detail-plan-type">
                        <p className="text-xs text-muted-foreground mb-0.5">Plan Type</p>
                        <p>{selectedAuth.planType}</p>
                      </div>
                    )}
                    <div data-testid="detail-subscriber">
                      <p className="text-xs text-muted-foreground mb-0.5">Subscriber</p>
                      <p>{selectedAuth.subscriberName || "Self (Patient)"}</p>
                    </div>
                    {selectedAuth.subscriberDob && (
                      <div data-testid="detail-subscriber-dob">
                        <p className="text-xs text-muted-foreground mb-0.5">Subscriber DOB</p>
                        <p>{selectedAuth.subscriberDob}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Submitted</p>
                  <p className="text-sm">{format(new Date(selectedAuth.submitted), "MMM d, yyyy 'at' h:mm a")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Urgency</p>
                  <p className="capitalize">{selectedAuth.urgency}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-xs text-muted-foreground mb-2 font-medium">Update Status</p>
                <div className="flex gap-2 flex-wrap">
                  {["pending", "approved", "denied", "appealing"].map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={selectedAuth.status === s ? "default" : "secondary"}
                      onClick={() => {
                        updateMutation.mutate({ id: selectedAuth.id, status: s });
                        setSelectedAuth({ ...selectedAuth, status: s });
                      }}
                      disabled={updateMutation.isPending}
                      data-testid={`button-status-${s}`}
                    >
                      {s === "approved" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {s === "denied" && <XCircle className="w-3 h-3 mr-1" />}
                      {s === "pending" && <Clock className="w-3 h-3 mr-1" />}
                      {s === "appealing" && <AlertCircle className="w-3 h-3 mr-1" />}
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
