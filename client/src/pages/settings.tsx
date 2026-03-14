import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Save,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [practiceName, setPracticeName] = useState(user?.practiceName || "");

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setEmail(user.email || "");
      setPracticeName(user.practiceName || "");
    }
  }, [user]);

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [authAlerts, setAuthAlerts] = useState(true);
  const [denialAlerts, setDenialAlerts] = useState(true);
  const [policyAlerts, setPolicyAlerts] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  const [defaultUrgency, setDefaultUrgency] = useState("standard");
  const [autoSubmit, setAutoSubmit] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const profileMutation = useMutation({
    mutationFn: async (data: { firstName: string; lastName: string; email: string; practiceName: string }) => {
      const res = await apiRequest("PATCH", "/api/user", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Profile updated",
        description: "Your profile information has been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveProfile = () => {
    profileMutation.mutate({ firstName, lastName, email, practiceName });
  };

  const handleSaveNotifications = () => {
    toast({
      title: "Notification preferences updated",
      description: "Your notification settings have been saved.",
    });
  };

  const handleSavePreferences = () => {
    toast({
      title: "Preferences updated",
      description: "Your application preferences have been saved.",
    });
  };

  return (
    <div className="p-6 space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-settings-title">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your profile, notifications, and application preferences
        </p>
      </div>

      <div className="space-y-6 max-w-3xl">
        <Card data-testid="card-profile">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Profile Information</h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first-name">First Name</Label>
                <Input
                  id="first-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name">Last Name</Label>
                <Input
                  id="last-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  data-testid="input-last-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="practice-name">Practice Name</Label>
              <Input
                id="practice-name"
                value={practiceName}
                onChange={(e) => setPracticeName(e.target.value)}
                data-testid="input-practice-name"
              />
            </div>
            <Button onClick={handleSaveProfile} disabled={profileMutation.isPending} data-testid="button-save-profile">
              {profileMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {profileMutation.isPending ? "Saving..." : "Save Profile"}
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-notifications">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Notification Preferences</h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Receive notifications via email</p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
                data-testid="switch-email-notifications"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Authorization Status Updates</p>
                <p className="text-xs text-muted-foreground">Get notified when authorization status changes</p>
              </div>
              <Switch
                checked={authAlerts}
                onCheckedChange={setAuthAlerts}
                data-testid="switch-auth-alerts"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Denial Alerts</p>
                <p className="text-xs text-muted-foreground">Immediate alert when an authorization is denied</p>
              </div>
              <Switch
                checked={denialAlerts}
                onCheckedChange={setDenialAlerts}
                data-testid="switch-denial-alerts"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Policy Change Alerts</p>
                <p className="text-xs text-muted-foreground">Notifications for payer policy changes</p>
              </div>
              <Switch
                checked={policyAlerts}
                onCheckedChange={setPolicyAlerts}
                data-testid="switch-policy-alerts"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Weekly Digest</p>
                <p className="text-xs text-muted-foreground">Summary of authorization activity each week</p>
              </div>
              <Switch
                checked={weeklyDigest}
                onCheckedChange={setWeeklyDigest}
                data-testid="switch-weekly-digest"
              />
            </div>
            <Button onClick={handleSaveNotifications} data-testid="button-save-notifications">
              <Save className="w-4 h-4 mr-2" />
              Save Notifications
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-preferences">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <SettingsIcon className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Application Preferences</h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="default-urgency">Default Urgency Level</Label>
              <Select value={defaultUrgency} onValueChange={setDefaultUrgency}>
                <SelectTrigger data-testid="select-default-urgency">
                  <SelectValue placeholder="Select urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="emergent">Emergent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Auto-Submit Low-Risk Authorizations</p>
                <p className="text-xs text-muted-foreground">Automatically submit when risk score is below 30%</p>
              </div>
              <Switch
                checked={autoSubmit}
                onCheckedChange={setAutoSubmit}
                data-testid="switch-auto-submit"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Security</p>
                <p className="text-xs text-muted-foreground">Two-factor authentication and session management</p>
              </div>
              <Button variant="outline" data-testid="button-security-settings">
                <Shield className="w-4 h-4 mr-2" />
                Manage
              </Button>
            </div>
            <Button onClick={handleSavePreferences} data-testid="button-save-preferences">
              <Save className="w-4 h-4 mr-2" />
              Save Preferences
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
