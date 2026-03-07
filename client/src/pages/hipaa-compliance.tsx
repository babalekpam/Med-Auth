import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Shield, Lock, FileCheck, Eye, Key, Server, Bell, Database } from "lucide-react";

const COMPLIANCE_ITEMS = [
  {
    icon: Lock,
    title: "Data Encryption",
    desc: "All data encrypted in transit (TLS 1.3) and at rest (AES-256). No unencrypted PHI is ever stored or transmitted.",
    status: "Active",
  },
  {
    icon: FileCheck,
    title: "Business Associate Agreements",
    desc: "BAA executed with all third-party vendors who handle PHI. Available upon request for Enterprise clients.",
    status: "Active",
  },
  {
    icon: Eye,
    title: "Access Controls",
    desc: "Role-based access control (RBAC) ensures users only see data relevant to their role. All access is logged.",
    status: "Active",
  },
  {
    icon: Database,
    title: "Audit Logging",
    desc: "Comprehensive audit trail of all user actions including logins, data access, modifications, and exports.",
    status: "Active",
  },
  {
    icon: Key,
    title: "Authentication Security",
    desc: "Secure password hashing with bcrypt. Session management with automatic expiration after inactivity.",
    status: "Active",
  },
  {
    icon: Server,
    title: "Data Centers",
    desc: "All data hosted in SOC 2 Type II certified data centers within United States jurisdiction.",
    status: "Active",
  },
  {
    icon: Bell,
    title: "Breach Notification",
    desc: "Automated breach detection and notification procedures in compliance with HIPAA Breach Notification Rule.",
    status: "Ready",
  },
  {
    icon: Shield,
    title: "Data Retention",
    desc: "Authorization records and audit logs retained for 6 years per HIPAA requirements. Secure deletion upon request.",
    status: "Active",
  },
];

export default function HIPAACompliance() {
  return (
    <div className="p-6 space-y-6" data-testid="hipaa-page">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary" />
          HIPAA Compliance
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Security controls and compliance measures protecting patient data</p>
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="font-bold text-lg">HIPAA Compliant Platform</h2>
              <p className="text-sm text-muted-foreground mt-1">
                ARGILETTE MedAuth implements comprehensive security controls to protect Protected Health Information (PHI) in accordance with HIPAA Privacy Rule, Security Rule, and Breach Notification Rule.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COMPLIANCE_ITEMS.map((item) => (
          <Card key={item.title} data-testid={`hipaa-${item.title.replace(/\s/g, "-").toLowerCase()}`}>
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{item.title}</h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.status === "Active"
                        ? "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                        : "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
