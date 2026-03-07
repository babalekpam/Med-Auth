import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users, UserPlus, Mail, Shield, Stethoscope, ClipboardList } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TEAM_MEMBERS = [
  {
    id: "1",
    name: "Dr. Sarah Chen",
    email: "s.chen@practice.com",
    role: "Physician",
    status: "active",
    initials: "SC",
  },
  {
    id: "2",
    name: "James Rodriguez",
    email: "j.rodriguez@practice.com",
    role: "Auth Coordinator",
    status: "active",
    initials: "JR",
  },
  {
    id: "3",
    name: "Emily Watson",
    email: "e.watson@practice.com",
    role: "Billing Specialist",
    status: "active",
    initials: "EW",
  },
  {
    id: "4",
    name: "Michael Park",
    email: "m.park@practice.com",
    role: "Office Manager",
    status: "active",
    initials: "MP",
  },
  {
    id: "5",
    name: "Lisa Thompson",
    email: "l.thompson@practice.com",
    role: "Physician",
    status: "invited",
    initials: "LT",
  },
];

const ROLE_ICONS: Record<string, any> = {
  Physician: Stethoscope,
  "Auth Coordinator": ClipboardList,
  "Billing Specialist": ClipboardList,
  "Office Manager": Shield,
};

export default function Team() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("");

  const handleInvite = () => {
    if (!inviteEmail || !inviteRole) {
      toast({
        title: "Missing fields",
        description: "Please enter an email and select a role.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Invitation sent",
      description: `Invitation sent to ${inviteEmail} as ${inviteRole}.`,
    });
    setInviteEmail("");
    setInviteRole("");
  };

  const activeCount = TEAM_MEMBERS.filter((m) => m.status === "active").length;
  const invitedCount = TEAM_MEMBERS.filter((m) => m.status === "invited").length;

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
                <p className="text-2xl font-bold">{TEAM_MEMBERS.length}</p>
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
                <p className="text-2xl font-bold">{invitedCount}</p>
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
              <Badge variant="secondary" className="text-xs">{TEAM_MEMBERS.length} members</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {TEAM_MEMBERS.map((member) => {
                  const RoleIcon = ROLE_ICONS[member.role] || Users;
                  return (
                    <div key={member.id} className="px-5 py-3.5 flex items-center gap-4" data-testid={`team-member-${member.id}`}>
                      <Avatar>
                        <AvatarFallback>{member.initials}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium" data-testid={`text-member-name-${member.id}`}>{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          <RoleIcon className="w-3 h-3 mr-1" />
                          {member.role}
                        </Badge>
                        {member.status === "invited" ? (
                          <Badge variant="secondary" className="text-xs" data-testid={`badge-status-${member.id}`}>Invited</Badge>
                        ) : (
                          <Badge className="text-xs bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-status-${member.id}`}>Active</Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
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
              <Button className="w-full" onClick={handleInvite} data-testid="button-send-invite">
                <Mail className="w-4 h-4 mr-2" />
                Send Invitation
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
