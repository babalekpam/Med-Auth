import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  FileCheck,
  Activity,
  AlertTriangle,
  Bell,
  Mail,
  Lock,
  BarChart3,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  CheckCircle,
  Star,
  Menu,
  X,
  Zap,
  TrendingUp,
  Clock,
  Users,
  Brain,
  Sparkles,
  Crown,
  Building2,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const STATS = [
  { value: "94%", label: "Approval Rate", icon: TrendingUp, color: "text-emerald-500" },
  { value: "60%", label: "Faster Turnaround", icon: Clock, color: "text-blue-500" },
  { value: "15h", label: "Saved Per Week", icon: Zap, color: "text-amber-500" },
  { value: "40+", label: "Payers Supported", icon: Building2, color: "text-purple-500" },
];

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Risk Scoring",
    description:
      "Pre-screen every authorization for denial risk before submission. Get an instant score with specific recommendations to maximize approval chances.",
    tag: "AI",
  },
  {
    icon: FileCheck,
    title: "Automated Appeal Generation",
    description:
      "Denied claims are automatically detected and clinically-grounded appeal letters generated using AI. One click to review and submit.",
    tag: "Automation",
  },
  {
    icon: BarChart3,
    title: "Denial Pattern Intelligence",
    description:
      "Track denial patterns by payer, CPT code, and procedure. Identify which authorizations are most at risk and why.",
    tag: "Analytics",
  },
  {
    icon: Bell,
    title: "Policy Change Alerts",
    description:
      "Get notified instantly when payers update their prior authorization requirements, formulary changes, or coverage policies.",
    tag: "Alerts",
  },
  {
    icon: Activity,
    title: "Real-Time Status Tracking",
    description:
      "Live dashboard showing every authorization's status across all payers. Never lose track of a request again.",
    tag: "Tracking",
  },
  {
    icon: Lock,
    title: "HIPAA Compliant & Secure",
    description:
      "End-to-end encryption, audit logs, role-based access controls, and BAA signing. Built for healthcare from day one.",
    tag: "Security",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Submit Authorization",
    description: "Enter patient details, CPT/ICD codes, and payer info. Our AI auto-suggests the best code combinations for approval.",
    icon: FileCheck,
  },
  {
    step: "02",
    title: "AI Risk Analysis",
    description: "Instantly receive a denial risk score with specific recommendations. Fix issues before submission to maximize approval chances.",
    icon: Brain,
  },
  {
    step: "03",
    title: "Track & Monitor",
    description: "Real-time status tracking across all payers. Automatic notifications for status changes, approvals, and denials.",
    icon: Activity,
  },
  {
    step: "04",
    title: "Auto-Appeal Denials",
    description: "Denied? Our AI generates a clinically-grounded appeal letter in seconds. Review, customize, and submit with one click.",
    icon: Sparkles,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The denial risk scorer catches issues before we submit. Our approval rate went from 68% to 91% in the first month. This platform pays for itself.",
    author: "Dr. Sarah Chen",
    role: "Family Medicine",
    location: "Austin, TX",
    rating: 5,
    metric: "91% approval rate",
  },
  {
    quote:
      "We cut our PA turnaround time by 60%. The automated appeals alone saved us 15 hours per week. Our staff can finally focus on patient care.",
    author: "Mark Rodriguez",
    role: "Practice Manager",
    location: "Denver, CO",
    rating: 5,
    metric: "60% faster turnaround",
  },
  {
    quote:
      "Finally a platform that understands payer-specific requirements. The intelligence reports are a game-changer for our multi-location practice.",
    author: "Dr. Lisa Thompson",
    role: "Orthopedic Surgery",
    location: "Chicago, IL",
    rating: 5,
    metric: "15h saved per week",
  },
];

const PRICING_PLANS = [
  {
    name: "Starter",
    description: "For small practices with 1–3 providers",
    price: 297,
    features: [
      "Up to 100 prior authorizations/mo",
      "AI-powered denial risk scoring",
      "Appeal letter generator",
      "Payer intelligence dashboard",
      "HIPAA-compliant storage",
      "Email support",
      "Up to 3 user seats",
    ],
    highlighted: false,
    icon: Zap,
    color: "text-blue-600",
    bg: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    name: "Professional",
    description: "For growing practices with 3–10 providers",
    price: 497,
    features: [
      "Unlimited prior authorizations",
      "Everything in Starter",
      "Automated appeal workflow",
      "Denial pattern intelligence",
      "Payer policy change alerts",
      "Custom analytics & reports",
      "Priority support",
      "Up to 10 user seats",
    ],
    highlighted: true,
    icon: Sparkles,
    color: "text-purple-600",
    bg: "bg-purple-50 dark:bg-purple-950/30",
  },
  {
    name: "Enterprise",
    description: "For large practices & health systems",
    price: 997,
    features: [
      "Everything in Professional",
      "Unlimited user seats",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee (99.9% uptime)",
      "Multi-location support",
      "White-label option",
      "Phone & Zoom support",
      "Custom training sessions",
    ],
    highlighted: false,
    icon: Crown,
    color: "text-amber-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
  },
];

const FAQ_ITEMS = [
  {
    question: "How quickly can I get started?",
    answer:
      "Under 10 minutes. Create your account, add your practice details, and start submitting authorizations immediately. No complex onboarding or IT setup required.",
  },
  {
    question: "Is my patient data secure and HIPAA compliant?",
    answer:
      "Absolutely. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We maintain full HIPAA compliance with audit logs, role-based access controls, and we sign Business Associate Agreements (BAAs) with all customers.",
  },
  {
    question: "What insurance payers do you support?",
    answer:
      "We support 40+ major payers including UnitedHealthcare, Aetna, BCBS, Cigna, Humana, Anthem, Kaiser, Medicare, Medicaid, Tricare, Elevance, Highmark, Molina, Oscar, Ambetter, and many more regional carriers.",
  },
  {
    question: "What kind of approval rate improvement can I expect?",
    answer:
      "Our customers see an average 94% approval rate compared to the industry average of 71%. The AI risk scorer catches common denial triggers before submission, significantly improving first-pass approval rates.",
  },
  {
    question: "How does the AI appeal generation work?",
    answer:
      "When an authorization is denied, our AI analyzes the denial reason, payer guidelines, and clinical documentation to generate a clinically-grounded appeal letter. You can review, customize, and submit it directly from the platform.",
  },
  {
    question: "Can I manage multiple providers and locations?",
    answer:
      "Yes. Our Professional and Enterprise plans support multi-provider and multi-location practices. Each user gets role-based access, and administrators have full visibility across all locations.",
  },
];

const TRUST_BADGES = [
  { label: "HIPAA Compliant", icon: ShieldCheck },
  { label: "SOC 2 Type II", icon: Shield },
  { label: "256-bit Encryption", icon: Lock },
  { label: "99.9% Uptime SLA", icon: Activity },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-5 text-left group"
        aria-expanded={open}
        data-testid={`faq-toggle-${question.substring(0, 20).replace(/\s/g, "-")}`}
      >
        <span className="font-semibold text-foreground pr-4 group-hover:text-primary transition-colors">{question}</span>
        {open ? (
          <ChevronUp className="w-5 h-5 text-primary flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        )}
      </button>
      {open && (
        <p className="pb-5 text-muted-foreground leading-relaxed" role="region">{answer}</p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[hsl(207,90%,35%)] to-[hsl(207,90%,55%)] flex items-center justify-center shadow-md">
                <span className="text-white font-extrabold text-base">A</span>
              </div>
              <div>
                <h1 className="font-extrabold text-sm tracking-wide text-foreground">ARGILETTE</h1>
                <p className="text-muted-foreground text-[10px] tracking-[0.15em] -mt-0.5">MEDAUTH</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm text-muted-foreground font-medium transition-colors hover:text-primary"
                  data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <a href="/auth" data-testid="nav-signin">
                <Button variant="ghost" size="sm">Sign In</Button>
              </a>
              <a href="/auth" data-testid="nav-get-started">
                <Button size="sm" className="gap-1.5">
                  Start Free Trial <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </a>
            </div>

            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden pb-4 space-y-2 border-t border-border pt-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block py-2 text-sm text-muted-foreground font-medium hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2 flex gap-2">
                <a href="/auth" className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">Sign In</Button>
                </a>
                <a href="/auth" className="flex-1">
                  <Button size="sm" className="w-full">Start Free Trial</Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </nav>

      <section className="pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8" data-testid="hero-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-2">
                <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 gap-1.5" data-testid="text-hero-badge">
                  <HeartPulse className="w-3.5 h-3.5" />
                  AI-Powered Prior Authorization Platform
                </Badge>
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-foreground leading-[1.08] tracking-tight" data-testid="text-hero-title">
                  Stop Losing Revenue to{" "}
                  <span className="bg-gradient-to-r from-[hsl(207,90%,35%)] to-[hsl(207,90%,55%)] bg-clip-text text-transparent">
                    Denied Claims
                  </span>
                </h2>
                <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-lg" data-testid="text-hero-subtitle">
                  ARGILETTE MedAuth uses AI to submit, track, and appeal prior authorizations automatically. Reduce denials by 60%, save 15+ hours per week, and get patients approved faster.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href="/auth" data-testid="hero-get-started">
                  <Button size="lg" className="text-base px-8 gap-2 shadow-lg shadow-primary/20">
                    Start Free Trial <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
                <a href="#how-it-works" data-testid="hero-learn-more">
                  <Button variant="outline" size="lg" className="text-base px-8">
                    See How It Works
                  </Button>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Free 14-day trial
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> No credit card required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> HIPAA compliant
                </span>
              </div>
            </div>

            <div className="hidden lg:block relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50 bg-gradient-to-br from-[hsl(210,55%,10%)] to-[hsl(207,90%,16%)] p-8">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                        <Activity className="w-5 h-5 text-white/80" />
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">Authorization Dashboard</p>
                        <p className="text-white/40 text-xs">Real-time tracking</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-emerald-400 text-[10px] font-medium">Live</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white/[0.06] rounded-xl p-3.5 text-center border border-white/[0.06]">
                      <p className="text-2xl font-bold text-white">94<span className="text-lg">%</span></p>
                      <p className="text-white/40 text-[10px] mt-1 font-medium">Approval Rate</p>
                    </div>
                    <div className="bg-white/[0.06] rounded-xl p-3.5 text-center border border-white/[0.06]">
                      <p className="text-2xl font-bold text-emerald-400">↓60<span className="text-lg">%</span></p>
                      <p className="text-white/40 text-[10px] mt-1 font-medium">Turnaround</p>
                    </div>
                    <div className="bg-white/[0.06] rounded-xl p-3.5 text-center border border-white/[0.06]">
                      <p className="text-2xl font-bold text-white">15<span className="text-lg">h</span></p>
                      <p className="text-white/40 text-[10px] mt-1 font-medium">Saved/Week</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {[
                      { payer: "UnitedHealthcare", status: "Approved", color: "text-emerald-400 bg-emerald-500/10" },
                      { payer: "Aetna", status: "Under Review", color: "text-amber-400 bg-amber-500/10" },
                      { payer: "Cigna", status: "Approved", color: "text-emerald-400 bg-emerald-500/10" },
                      { payer: "BCBS", status: "Pending", color: "text-blue-400 bg-blue-500/10" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/[0.04] rounded-lg px-3.5 py-2.5 border border-white/[0.04]">
                        <span className="text-white/70 text-xs font-medium">{item.payer}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${item.color}`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 bg-white/[0.04] rounded-lg p-3 border border-white/[0.04]">
                    <Brain className="w-4 h-4 text-purple-400" />
                    <div className="flex-1">
                      <p className="text-white/60 text-[10px]">AI Risk Assessment</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full w-[94%] bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full" />
                        </div>
                        <span className="text-emerald-400 text-xs font-bold">Low Risk</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 border-y border-border bg-muted/20" data-testid="stats-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.replace(/\s/g, "-").toLowerCase()}`}>
                <div className="flex items-center justify-center mb-2">
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-6 px-4 sm:px-6 lg:px-8 border-b border-border bg-muted/10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {TRUST_BADGES.map((badge) => (
              <div key={badge.label} className="flex items-center gap-2 text-muted-foreground">
                <badge.icon className="w-4 h-4" />
                <span className="text-xs font-semibold tracking-wide">{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Platform Features</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Everything You Need to Win Approvals
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              From submission to appeal, MedAuth handles the entire prior authorization lifecycle with intelligent automation.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                className="bg-background border-border group hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                data-testid={`card-feature-${feature.title.replace(/\s/g, "-").toLowerCase()}`}
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">{feature.tag}</Badge>
                  </div>
                  <h4 className="font-bold text-foreground text-lg">{feature.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-muted/30" data-testid="how-it-works-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">How It Works</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              From Submission to Approval in 4 Steps
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Our AI-powered workflow streamlines the entire prior authorization process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item, idx) => (
              <div key={item.step} className="relative" data-testid={`step-${item.step}`}>
                {idx < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[calc(50%+2rem)] right-[calc(-50%+2rem)] h-px bg-border" />
                )}
                <div className="text-center space-y-4">
                  <div className="relative inline-flex">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                      <item.icon className="w-7 h-7 text-primary" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-md">
                      {item.step}
                    </span>
                  </div>
                  <h4 className="font-bold text-foreground text-lg">{item.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Testimonials</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Trusted by Healthcare Providers Nationwide
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              See how practices like yours are improving approval rates and saving time.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, idx) => (
              <Card key={idx} className="bg-background border-border hover:shadow-md transition-shadow" data-testid={`card-testimonial-${idx}`}>
                <CardContent className="p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400">
                      {testimonial.metric}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                  <div className="flex items-center gap-3 pt-2 border-t border-border">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">{testimonial.author}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role} &middot; {testimonial.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-muted/30" data-testid="pricing-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Pricing</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Simple, Transparent Pricing
            </h3>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              Start with a free 14-day trial. No credit card required. Cancel anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={`relative bg-background border-border overflow-hidden ${plan.highlighted ? "ring-2 ring-primary shadow-xl shadow-primary/10" : "hover:shadow-md"} transition-all`}
                data-testid={`card-pricing-${plan.name.toLowerCase()}`}
              >
                {plan.highlighted && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-primary" />
                )}
                <CardContent className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <plan.icon className={`w-5 h-5 ${plan.color}`} />
                        <h4 className="font-bold text-lg text-foreground">{plan.name}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">{plan.description}</p>
                    </div>
                    {plan.highlighted && (
                      <Badge className="text-[10px] font-bold shrink-0">Popular</Badge>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">${plan.price}</span>
                    <span className="text-muted-foreground text-sm">/month</span>
                  </div>
                  <a href="/auth" className="block">
                    <Button
                      className="w-full"
                      size="lg"
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      Start Free Trial
                    </Button>
                  </a>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8" data-testid="faq-section">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">FAQ</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              Frequently Asked Questions
            </h3>
          </div>
          <div className="divide-y divide-border rounded-2xl border border-border bg-background p-4 sm:p-8 shadow-sm">
            {FAQ_ITEMS.map((item) => (
              <FAQItem key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[hsl(210,55%,10%)] to-[hsl(207,90%,16%)] relative overflow-hidden" data-testid="cta-section">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 bg-white/10 text-white border-white/10">
            Get Started Today
          </Badge>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Ready to Transform Your Prior Authorization Workflow?
          </h3>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            Join healthcare practices across the country who are saving time, reducing denials, and getting patients the care they need faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/auth" data-testid="cta-get-started">
              <Button size="lg" className="text-base px-8 gap-2 shadow-lg">
                Start Your Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <a href="mailto:info@argilette.com" data-testid="cta-contact">
              <Button size="lg" variant="outline" className="text-base px-8 border-white/20 text-white">
                Contact Sales
              </Button>
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/50 pt-4">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" /> 14-day free trial
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" /> Setup in under 10 minutes
            </span>
          </div>
        </div>
      </section>

      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border bg-muted/20" data-testid="footer">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[hsl(207,90%,35%)] to-[hsl(207,90%,55%)] flex items-center justify-center">
                  <span className="text-white font-extrabold text-xs">A</span>
                </div>
                <div>
                  <p className="font-extrabold text-xs tracking-wide text-foreground">ARGILETTE</p>
                  <p className="text-muted-foreground text-[9px] tracking-[0.1em] -mt-0.5">MEDAUTH</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                AI-powered prior authorization management for modern healthcare practices.
              </p>
            </div>
            <div className="space-y-3">
              <p className="font-semibold text-xs text-foreground tracking-wide uppercase">Product</p>
              <div className="space-y-2">
                <a href="#features" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Features</a>
                <a href="#pricing" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Pricing</a>
                <a href="#how-it-works" className="block text-sm text-muted-foreground hover:text-primary transition-colors">How It Works</a>
                <a href="#faq" className="block text-sm text-muted-foreground hover:text-primary transition-colors">FAQ</a>
              </div>
            </div>
            <div className="space-y-3">
              <p className="font-semibold text-xs text-foreground tracking-wide uppercase">Compliance</p>
              <div className="space-y-2">
                <span className="block text-sm text-muted-foreground">HIPAA Compliant</span>
                <span className="block text-sm text-muted-foreground">SOC 2 Type II</span>
                <span className="block text-sm text-muted-foreground">256-bit Encryption</span>
                <span className="block text-sm text-muted-foreground">BAA Available</span>
              </div>
            </div>
            <div className="space-y-3">
              <p className="font-semibold text-xs text-foreground tracking-wide uppercase">Contact</p>
              <div className="space-y-2">
                <a href="mailto:info@argilette.com" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  info@argilette.com
                </a>
                <a href="mailto:support@argilette.com" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  support@argilette.com
                </a>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              &copy; 2026 ARGILETTE LLC. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>Privacy Policy</span>
              <span>&middot;</span>
              <span>Terms of Service</span>
              <span>&middot;</span>
              <span>HIPAA Notice</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
