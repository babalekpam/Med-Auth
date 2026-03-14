import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Users, UserPlus, Mail, Shield, Stethoscope, ClipboardList, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  emailVerified: boolean;
}

const ROLE_ICONS: Record<string, any> = {
  admin: Shield,
  superadmin: Shield,
  physician: Stethoscope,
  coordinator: ClipboardList,
  billing: ClipboardList,
  manager: Shield,
};

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function getRoleLabel(role: string) {
  const labels: Record<string, string> = {
    admin: "Admin",
    superadmin: "Super Admin",
    physician: "Physician",
    coordinator: "Auth Coordinator",
    billing: "Billing Specialist",
    manager: "Office Manager",
  };
  return labels[role] || role.charAt(0).toUpperCase() + role.slice(1);
}

export default function Team() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteFirstName, setInviteFirstName] = useState("");
  const [inviteLastName, setInviteLastName] = useState("");
  const [inviteRole, setInviteRole] = useState("");

  const { data: members = [], isLoading } = useQuery<TeamMember[]>({
    queryKey: ["/api/team"],
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: { email: string; firstName: string; lastName: string; role: string }) => {
      const res = await apiRequest("POST", "/api/team/invite", data);
      return res.json();
    },
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/team"] });
      toast({
        title: "Invitation sent",
        description: `Invitation sent to ${inviteEmail}. They can log in with the temporary credentials.`,
      });
      setInviteEmail("");
      setInviteFirstName("");
      setInviteLastName("");
      setInviteRole("");
    },
    onError: (err: Error) => {
      toast({
        title: "Failed to invite",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("DELETE", `/api/team/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team"] });
      toast({ title: "Member removed", description: "Team member has been removed." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to remove", description: err.message, variant: "destructive" });
    },
  });

  const handleInvite = () => {
    if (!inviteEmail || !inviteFirstName || !inviteRole) {
      toast({
        title: "Missing fields",
        description: "Please enter a name, email, and select a role.",
        variant: "destructive",
      });
      return;
    }
    inviteMutation.mutate({ email: inviteEmail, firstName: inviteFirstName, lastName: inviteLastName, role: inviteRole });
  };

  const activeCount = members.filter((m) => m.emailVerified).length;
  const pendingCount = members.filter((m) => !m.emailVerified).length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div><Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-72 mt-2" /></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-16 w-full" /></CardContent></Card>)}
        </div>
        <Card><CardContent className="p-4 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</CardContent></Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="team-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-team-title">Team Management</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your practice team members and permissions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-total-members">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Members</p>
                <p className="text-2xl font-bold">{members.length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-active-members">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active</p>
                <p className="text-2xl font-bold">{activeCount}</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <Shield className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-pending-invites">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pending Invites</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                <Mail className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Team Members</h3>
              </div>
              <Badge variant="secondary" className="text-xs">{members.length} member{members.length !== 1 ? "s" : ""}</Badge>
            </CardHeader>
            <CardContent className="p-0">
              {members.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm font-medium">No team members yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Invite your first team member using the form</p>
                </div>
              ) : (
                <div className="divide-y">
                  {members.map((member) => {
                    const RoleIcon = ROLE_ICONS[member.role] || Users;
                    const isSelf = member.id === user?.id;
                    return (
                      <div key={member.id} className="px-5 py-3.5 flex items-center gap-4" data-testid={`team-member-${member.id}`}>
                        <Avatar>
                          <AvatarFallback>{getInitials(member.firstName, member.lastName)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium" data-testid={`text-member-name-${member.id}`}>
                            {member.firstName} {member.lastName}
                            {isSelf && <span className="text-xs text-muted-foreground ml-1">(you)</span>}
                          </p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            <RoleIcon className="w-3 h-3 mr-1" />
                            {getRoleLabel(member.role)}
                          </Badge>
                          {member.emailVerified ? (
                            <Badge className="text-xs bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-status-${member.id}`}>Active</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs" data-testid={`badge-status-${member.id}`}>Invited</Badge>
                          )}
                          {!isSelf && (user?.role === "admin" || user?.role === "superadmin") && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" data-testid={`button-remove-${member.id}`}>
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remove team member?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will remove {member.firstName} {member.lastName} from your practice. They will lose access to all data.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => removeMutation.mutate(member.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    data-testid={`button-confirm-remove-${member.id}`}
                                  >
                                    Remove
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Invite Team Member</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="invite-first-name">First Name</Label>
                  <Input
                    id="invite-first-name"
                    placeholder="Jane"
                    value={inviteFirstName}
                    onChange={(e) => setInviteFirstName(e.target.value)}
                    data-testid="input-invite-first-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-last-name">Last Name</Label>
                  <Input
                    id="invite-last-name"
                    placeholder="Doe"
                    value={inviteLastName}
                    onChange={(e) => setInviteLastName(e.target.value)}
                    data-testid="input-invite-last-name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-email">Email Address</Label>
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="colleague@practice.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  data-testid="input-invite-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-role">Role</Label>
                <Select value={inviteRole} onValueChange={setInviteRole}>
                  <SelectTrigger data-testid="select-invite-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Physician">Physician</SelectItem>
                    <SelectItem value="Auth Coordinator">Auth Coordinator</SelectItem>
                    <SelectItem value="Billing Specialist">Billing Specialist</SelectItem>
                    <SelectItem value="Office Manager">Office Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleInvite} disabled={inviteMutation.isPending} data-testid="button-send-invite">
                {inviteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
                {inviteMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
