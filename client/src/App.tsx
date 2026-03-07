import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing-page";
import AuthPage from "@/pages/auth-page";
import VerifyEmail from "@/pages/verify-email";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import Dashboard from "@/pages/dashboard";
import SubmitAuth from "@/pages/submit-auth";
import RiskAnalyzer from "@/pages/risk-analyzer";
import AppealGenerator from "@/pages/appeal-generator";
import PayerIntel from "@/pages/payer-intel";
import AutoAppeals from "@/pages/auto-appeals";
import DenialIntel from "@/pages/denial-intel";
import PolicyAlerts from "@/pages/policy-alerts";
import HIPAACompliance from "@/pages/hipaa-compliance";
import AuthHistory from "@/pages/auth-history";
import Analytics from "@/pages/analytics";
import Team from "@/pages/team";
import Billing from "@/pages/billing";
import AppSettings from "@/pages/settings";
import AdminPortal from "@/pages/admin-portal";
import SiteAnalytics from "@/pages/site-analytics";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/submit" component={SubmitAuth} />
      <Route path="/risk-analyzer" component={RiskAnalyzer} />
      <Route path="/appeals" component={AppealGenerator} />
      <Route path="/payer-intel" component={PayerIntel} />
      <Route path="/auto-appeals" component={AutoAppeals} />
      <Route path="/denial-intel" component={DenialIntel} />
      <Route path="/policy-alerts" component={PolicyAlerts} />
      <Route path="/hipaa" component={HIPAACompliance} />
      <Route path="/history" component={AuthHistory} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/team" component={Team} />
      <Route path="/billing" component={Billing} />
      <Route path="/settings" component={AppSettings} />
      <Route path="/admin" component={AdminPortal} />
      <Route path="/admin/analytics" component={SiteAnalytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedLayout() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center gap-2 p-2 border-b flex-shrink-0 h-12">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <span className="text-xs text-muted-foreground hidden sm:block">ARGILETTE MedAuth</span>
          </header>
          <main className="flex-1 overflow-y-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function PublicRoutes() {
  return (
    <Switch>
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/"><LandingPage /></Route>
    </Switch>
  );
}

function AppContent() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  const publicPaths = ["/verify-email", "/forgot-password", "/reset-password", "/auth"];
  const isPublicRoute = publicPaths.some(p => location === p || location.startsWith(p + "?") || location.startsWith(p + "/"));

  if (isLoading && !isPublicRoute) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="space-y-3 text-center">
          <Skeleton className="h-10 w-10 rounded-lg mx-auto" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (isPublicRoute) {
    return <PublicRoutes />;
  }

  if (!user) {
    return <PublicRoutes />;
  }

  return <AuthenticatedLayout />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
