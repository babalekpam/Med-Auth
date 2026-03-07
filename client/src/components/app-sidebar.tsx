import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  FilePlus,
  Gauge,
  FileText,
  Building2,
  RotateCcw,
  AlertTriangle,
  Bell,
  Shield,
  History,
  BarChart3,
  Users,
  CreditCard,
  Settings,
  LogOut,
  Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "New Auth", url: "/submit", icon: FilePlus },
  { title: "Risk Analyzer", url: "/risk-analyzer", icon: Gauge },
  { title: "Appeal Generator", url: "/appeals", icon: FileText },
  { title: "Payer Intel", url: "/payer-intel", icon: Building2 },
  { title: "Auto Appeals", url: "/auto-appeals", icon: RotateCcw },
  { title: "Denial Intel", url: "/denial-intel", icon: AlertTriangle },
  { title: "Policy Alerts", url: "/policy-alerts", icon: Bell },
  { title: "HIPAA Compliance", url: "/hipaa", icon: Shield },
  { title: "Auth History", url: "/history", icon: History },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Team", url: "/team", icon: Users },
  { title: "Billing", url: "/billing", icon: CreditCard },
  { title: "Settings", url: "/settings", icon: Settings },
];

const ADMIN_NAV = [
  { title: "Owner Portal", url: "/admin", icon: Crown },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/">
          <div className="flex items-center gap-2.5 cursor-pointer" data-testid="link-home">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sidebar-primary/80 to-sidebar-primary flex items-center justify-center flex-shrink-0">
              <span className="text-white font-extrabold text-sm">A</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-sidebar-foreground font-extrabold text-sm tracking-wide leading-tight">ARGILETTE</h1>
              <p className="text-sidebar-foreground/40 text-[10px] tracking-[0.12em] leading-tight">MEDAUTH</p>
            </div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/30 text-[10px] tracking-[0.1em]">NAVIGATION</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      data-testid={`nav-${item.title.replace(/\s/g, "-").toLowerCase()}`}
                    >
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {user?.role === "superadmin" && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/30 text-[10px] tracking-[0.1em]">ADMINISTRATION</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {ADMIN_NAV.map((item) => {
                  const isActive = location === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        data-testid={`nav-${item.title.replace(/\s/g, "-").toLowerCase()}`}
                      >
                        <Link href={item.url}>
                          <item.icon className="w-4 h-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-2">
        {user && (
          <div className="px-2 py-1.5">
            <p className="text-sidebar-foreground text-xs font-medium truncate">{user.firstName} {user.lastName}</p>
            <p className="text-sidebar-foreground/40 text-[10px] truncate">{user.practiceName}</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-sidebar-foreground/50 text-xs"
          onClick={logout}
          data-testid="button-logout"
        >
          <LogOut className="w-3.5 h-3.5 mr-2" />
          Sign Out
        </Button>
        <div className="flex items-center justify-between px-2">
          <span className="text-[9px] text-sidebar-foreground/20 tracking-wider">HIPAA COMPLIANT</span>
          <span className="text-[9px] text-emerald-500 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">ACTIVE</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
