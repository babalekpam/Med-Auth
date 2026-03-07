import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import logoImg from "@assets/image_1772893450058.png";
import {
  Shield,
  FileCheck,
  Activity,
  Bell,
  Lock,
  BarChart3,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  CheckCircle,
  CheckCircle2,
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
  Phone,
  Mail,
  Globe,
  ChevronRight,
  Minus,
  CircleDot,
  Layers,
  Target,
  Award,
  Stethoscope,
  DollarSign,
  Timer,
  Clipboard,
  Bot,
  LineChart,
  AlertCircle,
} from "lucide-react";

function useCountUp(target: number, duration = 2000, enabled = true) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, enabled]);
  return count;
}

function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, inView };
}

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const HERO_METRICS = [
  { value: "96%", label: "Avg. Approval Rate" },
  { value: "60%", label: "Faster Processing" },
  { value: "15h+", label: "Saved Weekly" },
];

const TRUST_LOGOS = [
  "UnitedHealthcare", "Aetna", "BCBS", "Cigna", "Humana",
  "Anthem", "Kaiser", "Medicare", "Tricare", "Elevance",
];

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Risk Scoring",
    description: "Pre-screen every authorization for denial risk before submission. Get an instant score with specific, actionable recommendations to maximize approval chances.",
    tag: "AI Engine",
    highlight: "Catch 96% of denial triggers before submission",
  },
  {
    icon: FileCheck,
    title: "Automated Appeal Generation",
    description: "When claims are denied, our AI analyzes the denial reason, clinical documentation, and payer guidelines to generate a clinically-grounded appeal letter in seconds.",
    tag: "Automation",
    highlight: "One-click appeal generation saves 15+ hours/week",
  },
  {
    icon: BarChart3,
    title: "Denial Pattern Intelligence",
    description: "Track denial patterns by payer, CPT code, and procedure type. Identify which authorizations are most at risk and understand why denials happen.",
    tag: "Analytics",
    highlight: "Actionable insights from your authorization data",
  },
  {
    icon: Bell,
    title: "Policy Change Alerts",
    description: "Get notified instantly when payers update their prior authorization requirements, formulary changes, or coverage policies before they affect your submissions.",
    tag: "Monitoring",
    highlight: "Stay ahead of payer policy changes",
  },
  {
    icon: Activity,
    title: "Real-Time Status Tracking",
    description: "Live dashboard showing every authorization across all payers in one view. Automatic notifications for status changes, approvals, and denials.",
    tag: "Tracking",
    highlight: "Never lose track of a single authorization",
  },
  {
    icon: Lock,
    title: "HIPAA Compliant & Secure",
    description: "End-to-end encryption, complete audit logs, role-based access controls, and Business Associate Agreements. Built for healthcare security from day one.",
    tag: "Security",
    highlight: "Enterprise-grade security and compliance",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Submit Authorization",
    description: "Enter patient details, select CPT/ICD codes, and choose the payer. Our AI auto-suggests the optimal code combinations to maximize approval probability.",
    icon: Clipboard,
    color: "from-blue-500 to-blue-600",
  },
  {
    step: "02",
    title: "AI Risk Analysis",
    description: "Instantly receive a denial risk score with specific recommendations. Fix flagged issues before submission to dramatically improve first-pass approval rates.",
    icon: Bot,
    color: "from-purple-500 to-purple-600",
  },
  {
    step: "03",
    title: "Track & Monitor",
    description: "Real-time status tracking across all payers from a single dashboard. Automatic email notifications keep your team informed of every status change.",
    icon: LineChart,
    color: "from-emerald-500 to-emerald-600",
  },
  {
    step: "04",
    title: "Auto-Appeal Denials",
    description: "Denied? Our AI generates a clinically-grounded, payer-specific appeal letter in seconds. Review, customize, and submit — all from within the platform.",
    icon: Sparkles,
    color: "from-amber-500 to-amber-600",
  },
];

const COMPARISON_ROWS = [
  { feature: "AI-Powered Denial Risk Scoring", us: true, traditional: false },
  { feature: "Automated Appeal Letter Generation", us: true, traditional: false },
  { feature: "Real-Time Payer Intelligence", us: true, traditional: false },
  { feature: "Policy Change Alerts", us: true, traditional: false },
  { feature: "Average Approval Rate", us: "96%", traditional: "71%" },
  { feature: "Average Processing Time", us: "< 2 min", traditional: "45+ min" },
  { feature: "Appeal Turnaround", us: "Instant", traditional: "2-5 days" },
  { feature: "Payer Coverage", us: "40+ payers", traditional: "Manual lookup" },
  { feature: "HIPAA Compliance", us: true, traditional: "Varies" },
  { feature: "Setup Time", us: "< 10 min", traditional: "Weeks" },
];

const TESTIMONIALS = [
  {
    quote: "The denial risk scorer catches issues before we submit. Our approval rate went from 68% to 91% in the first month. This platform pays for itself many times over.",
    author: "Dr. Sarah Chen",
    role: "Family Medicine",
    location: "Austin, TX",
    rating: 5,
    metric: "91% approval rate",
    metricIcon: TrendingUp,
  },
  {
    quote: "We cut our PA turnaround time by 60%. The automated appeals alone saved us 15 hours per week. Our staff can finally focus on what matters — patient care.",
    author: "Mark Rodriguez",
    role: "Practice Manager",
    location: "Denver, CO",
    rating: 5,
    metric: "60% faster",
    metricIcon: Clock,
  },
  {
    quote: "Finally a platform that understands payer-specific requirements. The intelligence reports are a game-changer for our multi-location orthopedic practice.",
    author: "Dr. Lisa Thompson",
    role: "Orthopedic Surgery",
    location: "Chicago, IL",
    rating: 5,
    metric: "15h saved/week",
    metricIcon: Timer,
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
    gradient: "from-blue-500 to-blue-600",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    name: "Professional",
    description: "For growing practices with 3–10 providers",
    price: 497,
    features: [
      "Unlimited prior authorizations",
      "Everything in Starter, plus:",
      "Automated appeal workflow",
      "Denial pattern intelligence",
      "Payer policy change alerts",
      "Custom analytics & reports",
      "Priority support",
      "Up to 10 user seats",
    ],
    highlighted: true,
    icon: Sparkles,
    gradient: "from-purple-500 to-purple-600",
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
  {
    name: "Enterprise",
    description: "For large practices & health systems",
    price: 997,
    features: [
      "Everything in Professional, plus:",
      "Unlimited user seats",
      "Dedicated account manager",
      "Custom integrations & API access",
      "SLA guarantee (99.9% uptime)",
      "Multi-location support",
      "White-label option",
      "Phone & Zoom support",
      "Custom onboarding & training",
    ],
    highlighted: false,
    icon: Crown,
    gradient: "from-amber-500 to-amber-600",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
];

const FAQ_ITEMS = [
  {
    question: "How quickly can I get started?",
    answer: "Under 10 minutes. Create your account, add your practice details, and start submitting authorizations immediately. No complex onboarding, no IT setup, and no training required — our interface is designed to be intuitive from day one.",
  },
  {
    question: "Is my patient data secure and HIPAA compliant?",
    answer: "Absolutely. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We maintain full HIPAA compliance with comprehensive audit logs, role-based access controls, and we sign Business Associate Agreements (BAAs) with all customers. Our infrastructure meets SOC 2 Type II standards.",
  },
  {
    question: "What insurance payers do you support?",
    answer: "We support 40+ major payers including UnitedHealthcare, Aetna, Blue Cross Blue Shield, Cigna, Humana, Anthem, Kaiser Permanente, Medicare, Medicaid, Tricare, Elevance Health, Highmark, Molina, Oscar Health, Ambetter, Florida Blue, and many more regional carriers. We continuously add new payers.",
  },
  {
    question: "What kind of approval rate improvement can I expect?",
    answer: "Our customers see an average 96% approval rate compared to the industry average of 71%. The AI risk scorer catches common denial triggers — missing documentation, incorrect code combinations, payer-specific requirements — before submission, significantly improving first-pass approval rates.",
  },
  {
    question: "How does the AI appeal generation work?",
    answer: "When an authorization is denied, our AI analyzes the denial reason, relevant payer guidelines, and your clinical documentation to generate a clinically-grounded, payer-specific appeal letter. You can review, customize, and submit it directly from the platform — typically in under 2 minutes.",
  },
  {
    question: "Can I manage multiple providers and locations?",
    answer: "Yes. Our Professional and Enterprise plans support multi-provider and multi-location practices. Each user gets role-based access, administrators have full visibility across all locations, and you can track authorization performance by provider and location.",
  },
  {
    question: "What happens when my trial ends?",
    answer: "After your 14-day free trial, you can choose a plan that fits your practice. No credit card is required to start, and we'll never charge you without explicit consent. If you decide not to continue, your account simply becomes read-only — no data is deleted.",
  },
  {
    question: "Do you offer custom integrations with our EHR/EMR?",
    answer: "Yes, our Enterprise plan includes custom integrations. We can connect with most major EHR/EMR systems, practice management software, and billing platforms. Contact our sales team to discuss your specific integration needs.",
  },
];

const COMPLIANCE_BADGES = [
  { label: "HIPAA Compliant", icon: ShieldCheck, desc: "Full compliance with BAA" },
  { label: "SOC 2 Type II", icon: Shield, desc: "Audited security controls" },
  { label: "256-bit Encryption", icon: Lock, desc: "Data encrypted at rest & transit" },
  { label: "99.9% Uptime", icon: Activity, desc: "Enterprise SLA available" },
];

function FAQItem({ question, answer, index }: { question: string; answer: string; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = `faq-panel-${index}`;
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-5 text-left group"
        aria-expanded={open}
        aria-controls={panelId}
        data-testid={`faq-toggle-${index}`}
      >
        <span className="font-semibold text-foreground pr-4 group-hover:text-primary transition-colors">{question}</span>
        {open ? (
          <ChevronUp className="w-5 h-5 text-primary flex-shrink-0 transition-transform" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform" />
        )}
      </button>
      <div
        id={panelId}
        role="region"
        className={`overflow-hidden transition-all duration-300 ${open ? "max-h-96 opacity-100 pb-5" : "max-h-0 opacity-0"}`}
      >
        <p className="text-muted-foreground leading-relaxed">{answer}</p>
      </div>
    </div>
  );
}

function AnimatedStat({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const { ref, inView } = useInView(0.3);
  const count = useCountUp(value, 1500, inView);
  return (
    <div ref={ref} className="text-center">
      <p className="text-4xl sm:text-5xl font-extrabold text-foreground tabular-nums">
        {count}{suffix}
      </p>
      <p className="text-sm text-muted-foreground mt-2 font-medium">{label}</p>
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-background/95 backdrop-blur-xl shadow-sm border-b border-border" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img src={logoImg} alt="ARGILETTE" className="w-9 h-9 rounded-lg object-cover shadow-lg shadow-primary/20" />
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
                <Button size="sm" className="gap-1.5 shadow-md shadow-primary/20">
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
            <div className="md:hidden pb-4 space-y-2 border-t border-border pt-4 bg-background/95 backdrop-blur-xl">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block py-2.5 text-sm text-muted-foreground font-medium hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 flex gap-2">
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

      <section className="relative pt-28 sm:pt-36 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.03] via-transparent to-transparent" />
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-primary/[0.04] rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/[0.03] rounded-full blur-[100px]" />

        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="space-y-8">
              <div className="inline-flex">
                <Badge variant="secondary" className="text-xs font-semibold px-3 py-1.5 gap-1.5 shadow-sm" data-testid="text-hero-badge">
                  <HeartPulse className="w-3.5 h-3.5 text-primary" />
                  AI-Powered Prior Authorization Platform
                </Badge>
              </div>
              <div className="space-y-5">
                <h2 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-foreground leading-[1.06] tracking-tight" data-testid="text-hero-title">
                  Stop Losing Revenue to{" "}
                  <span className="bg-gradient-to-r from-[hsl(207,90%,35%)] to-[hsl(240,80%,55%)] bg-clip-text text-transparent">
                    Denied Claims
                  </span>
                </h2>
                <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-xl" data-testid="text-hero-subtitle">
                  ARGILETTE MedAuth uses automation to submit, track, and appeal prior authorizations automatically. Achieve 96% approval rates, reduce turnaround by 60%, and save 15+ hours per week.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href="/auth" data-testid="hero-get-started">
                  <Button size="lg" className="text-base px-8 h-12 gap-2 shadow-lg shadow-primary/25">
                    Start Free Trial <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
                <a href="#how-it-works" data-testid="hero-learn-more">
                  <Button variant="outline" size="lg" className="text-base px-8 h-12">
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
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/[0.08] bg-gradient-to-br from-[hsl(210,55%,9%)] to-[hsl(207,90%,14%)] p-7">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-white/[0.06]">
                        <Activity className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">Authorization Dashboard</p>
                        <p className="text-white/35 text-xs">Real-time intelligence</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-emerald-500/10 rounded-full px-2.5 py-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-emerald-400 text-[10px] font-semibold">Live</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {HERO_METRICS.map((m, i) => (
                      <div key={i} className="bg-white/[0.04] rounded-xl p-3 text-center border border-white/[0.04]">
                        <p className="text-xl font-bold text-white">{m.value}</p>
                        <p className="text-white/35 text-[10px] mt-0.5 font-medium">{m.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {[
                      { payer: "UnitedHealthcare", patient: "J. Smith", status: "Approved", color: "text-emerald-400 bg-emerald-500/10" },
                      { payer: "Aetna", patient: "M. Davis", status: "Under Review", color: "text-amber-400 bg-amber-500/10" },
                      { payer: "Cigna", patient: "R. Johnson", status: "Approved", color: "text-emerald-400 bg-emerald-500/10" },
                      { payer: "BCBS", patient: "K. Williams", status: "Pending", color: "text-blue-400 bg-blue-500/10" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/[0.03] rounded-lg px-3 py-2 border border-white/[0.03]">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-white/[0.06] flex items-center justify-center">
                            <Building2 className="w-3 h-3 text-white/40" />
                          </div>
                          <div>
                            <p className="text-white/80 text-xs font-medium">{item.payer}</p>
                            <p className="text-white/25 text-[10px]">{item.patient}</p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${item.color}`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white/[0.03] rounded-xl p-3.5 border border-white/[0.04]">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-4 h-4 text-purple-400" />
                      <span className="text-white/50 text-[10px] font-semibold tracking-wide uppercase">AI Risk Assessment</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full w-[96%] bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full" />
                      </div>
                      <span className="text-emerald-400 text-xs font-bold">96%</span>
                    </div>
                    <p className="text-white/30 text-[10px] mt-1.5">High approval probability — all criteria met</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-8 -right-8 w-40 h-40 bg-primary/8 rounded-full blur-3xl" />
              <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 lg:px-8 border-y border-border bg-muted/20 overflow-hidden" data-testid="payer-logos-section">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-xs text-muted-foreground font-semibold tracking-widest uppercase mb-5">
            Supporting 40+ Major Insurance Payers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {TRUST_LOGOS.map((name) => (
              <span key={name} className="text-sm font-semibold text-muted-foreground/60 whitespace-nowrap">{name}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8" data-testid="stats-section">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            <AnimatedStat value={96} suffix="%" label="Average Approval Rate" />
            <AnimatedStat value={60} suffix="%" label="Faster Processing" />
            <AnimatedStat value={15} suffix="h+" label="Saved Per Week" />
            <AnimatedStat value={40} suffix="+" label="Payers Supported" />
          </div>
        </div>
      </section>

      <section className="py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {COMPLIANCE_BADGES.map((badge) => (
              <div key={badge.label} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <badge.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">{badge.label}</p>
                  <p className="text-[10px] text-muted-foreground">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[hsl(210,55%,9%)] via-[hsl(215,60%,12%)] to-[hsl(207,90%,14%)] relative overflow-hidden" data-testid="pa-vs-retro-section">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-500/[0.05] rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-purple-500/[0.04] rounded-full blur-[120px]" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <Badge className="text-xs font-semibold px-3 py-1.5 mb-5 bg-white/10 text-white border-white/10">
              Why It Matters
            </Badge>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-5 leading-tight">
              Prior Authorization Benefits vs.{" "}
              <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">Retro Authorization Challenges</span>
            </h3>
            <p className="text-white/60 text-lg leading-relaxed">
              Proactive prior authorization dramatically outperforms retroactive approaches. Here's why practices that invest in PA management see better outcomes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 p-7 sm:p-8 space-y-6" data-testid="card-pa-benefits">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center border border-emerald-500/20">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg">Prior Authorization</h4>
                  <p className="text-emerald-400 text-sm font-semibold">Advantages</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { title: "Predictable Payment Outcomes", desc: "Know your reimbursement status before performing the procedure" },
                  { title: "Reduced Claim Denials", desc: "Pre-approved claims see up to 96% fewer post-service denials" },
                  { title: "Better Alignment with Payer Guidelines", desc: "Ensure procedures meet medical necessity criteria upfront" },
                  { title: "Cleaner Coding & Documentation", desc: "AI-assisted code selection improves compliance and accuracy" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/[0.04] rounded-xl p-4 border border-white/[0.05]">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{item.title}</p>
                      <p className="text-white/60 text-sm mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-red-500/10 to-orange-600/5 border border-red-500/20 p-7 sm:p-8 space-y-6" data-testid="card-retro-challenges">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-red-500/15 flex items-center justify-center border border-red-500/20">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg">Retro Authorization</h4>
                  <p className="text-red-400 text-sm font-semibold">Challenges</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { title: "High Risk of Non-Payment", desc: "Services rendered without pre-approval face significant reimbursement uncertainty" },
                  { title: "Frequent Denials", desc: "Retroactive claims are denied at 3x the rate of pre-authorized procedures" },
                  { title: "Increased Administrative Workload", desc: "Appeals and resubmissions consume staff time and delay revenue cycles" },
                  { title: "Revenue Cycle Disruption", desc: "Unpredictable cash flow and write-offs impact practice financial health" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/[0.04] rounded-xl p-4 border border-white/[0.05]">
                    <div className="w-7 h-7 rounded-lg bg-red-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <X className="w-4 h-4 text-red-400" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{item.title}</p>
                      <p className="text-white/60 text-sm mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <a href="/auth" data-testid="pa-vs-retro-cta">
              <Button size="lg" className="text-base px-10 h-12 gap-2 shadow-xl shadow-primary/30" data-testid="button-pa-vs-retro-cta">
                Automate Your Prior Authorizations <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Platform Capabilities</Badge>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground mb-5 leading-tight">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-[hsl(207,90%,35%)] to-[hsl(240,80%,55%)] bg-clip-text text-transparent">Win Approvals</span>
            </h3>
            <p className="text-muted-foreground text-lg leading-relaxed">
              From submission to appeal, MedAuth handles the entire prior authorization lifecycle with intelligent automation and real-time payer intelligence.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                className="bg-background border-border group hover:border-primary/20 hover:shadow-xl hover:shadow-primary/[0.04] transition-all duration-300"
                data-testid={`card-feature-${feature.title.replace(/\s/g, "-").toLowerCase()}`}
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors flex-shrink-0">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold flex-shrink-0">{feature.tag}</Badge>
                  </div>
                  <h4 className="font-bold text-foreground text-lg">{feature.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <Target className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{feature.highlight}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-muted/30 relative overflow-hidden" data-testid="how-it-works-section">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent" />
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Simple Workflow</Badge>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground mb-5 leading-tight">
              From Submission to Approval in 4 Steps
            </h3>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Our AI-powered workflow eliminates manual work and streamlines every step of the prior authorization process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
            {HOW_IT_WORKS.map((item, idx) => (
              <div key={item.step} className="relative group" data-testid={`step-${item.step}`}>
                {idx < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[calc(50%+2.5rem)] right-[calc(-50%+2.5rem)] h-px">
                    <div className="w-full h-full bg-gradient-to-r from-border via-primary/20 to-border" />
                  </div>
                )}
                <div className="text-center space-y-4 p-4">
                  <div className="relative inline-flex">
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                      <item.icon className="w-8 h-8 text-white" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-background border-2 border-primary text-primary text-xs font-extrabold flex items-center justify-center shadow-sm">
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

      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8" data-testid="comparison-section">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Why Switch</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-5">
              MedAuth vs. Traditional Methods
            </h3>
            <p className="text-muted-foreground text-lg">
              See how AI-powered authorization management compares to manual processes.
            </p>
          </div>

          <div className="rounded-2xl border border-border overflow-hidden shadow-sm bg-background">
            <div className="grid grid-cols-3 bg-muted/50 px-4 sm:px-6 py-3 border-b border-border text-xs font-bold text-muted-foreground uppercase tracking-wider">
              <span className="col-span-1">Feature</span>
              <span className="text-center">
                <span className="text-primary">ARGILETTE MedAuth</span>
              </span>
              <span className="text-center">Traditional</span>
            </div>
            {COMPARISON_ROWS.map((row, i) => (
              <div
                key={row.feature}
                className={`grid grid-cols-3 px-4 sm:px-6 py-3.5 text-sm ${i % 2 === 0 ? "bg-background" : "bg-muted/20"} ${i < COMPARISON_ROWS.length - 1 ? "border-b border-border/50" : ""}`}
                data-testid={`comparison-row-${i}`}
              >
                <span className="text-foreground font-medium text-xs sm:text-sm">{row.feature}</span>
                <span className="text-center flex items-center justify-center">
                  {row.us === true ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <span className="text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400">{row.us}</span>
                  )}
                </span>
                <span className="text-center flex items-center justify-center">
                  {row.traditional === false ? (
                    <X className="w-5 h-5 text-red-400" />
                  ) : (
                    <span className="text-xs sm:text-sm text-muted-foreground">{row.traditional}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-muted/30" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Success Stories</Badge>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground mb-5 leading-tight">
              Trusted by Healthcare Providers{" "}
              <span className="bg-gradient-to-r from-[hsl(207,90%,35%)] to-[hsl(240,80%,55%)] bg-clip-text text-transparent">Nationwide</span>
            </h3>
            <p className="text-muted-foreground text-lg">
              See how practices like yours are improving approval rates and reclaiming hours every week.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, idx) => (
              <Card key={idx} className="bg-background border-border hover:shadow-lg transition-all duration-300 group" data-testid={`card-testimonial-${idx}`}>
                <CardContent className="p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-bold gap-1 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/30">
                      <testimonial.metricIcon className="w-3 h-3" />
                      {testimonial.metric}
                    </Badge>
                  </div>
                  <blockquote className="text-sm text-foreground leading-relaxed">
                    &ldquo;{testimonial.quote}&rdquo;
                  </blockquote>
                  <div className="flex items-center gap-3 pt-3 border-t border-border">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/10">
                      <Stethoscope className="w-4 h-4 text-primary" />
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

      <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden" data-testid="pricing-section">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent" />
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">Pricing</Badge>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground mb-5 leading-tight">
              Simple, Transparent Pricing
            </h3>
            <p className="text-muted-foreground text-lg">
              Start with a free 14-day trial. No credit card required. Upgrade, downgrade, or cancel anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={`relative bg-background border-border overflow-hidden transition-all duration-300 ${plan.highlighted ? "ring-2 ring-primary shadow-2xl shadow-primary/10 scale-[1.02]" : "hover:shadow-lg hover:border-border"}`}
                data-testid={`card-pricing-${plan.name.toLowerCase()}`}
              >
                {plan.highlighted && (
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${plan.gradient}`} />
                )}
                <CardContent className="p-6 sm:p-8 space-y-6">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className={`w-9 h-9 rounded-xl ${plan.iconBg} flex items-center justify-center`}>
                        <plan.icon className={`w-4.5 h-4.5 ${plan.iconColor}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-lg text-foreground">{plan.name}</h4>
                          {plan.highlighted && <Badge className="text-[10px] font-bold">Most Popular</Badge>}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl sm:text-5xl font-extrabold text-foreground">${plan.price}</span>
                    <span className="text-muted-foreground text-sm font-medium">/month</span>
                  </div>

                  <a href="/auth" className="block">
                    <Button
                      className={`w-full h-11 text-sm font-semibold ${plan.highlighted ? "shadow-md shadow-primary/20" : ""}`}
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

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">
              All plans include HIPAA compliance, data encryption, and secure cloud storage.{" "}
              <a href="mailto:info@argilette.com" className="text-primary font-medium hover:underline">Contact us</a> for custom enterprise pricing.
            </p>
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-muted/30" data-testid="faq-section">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 mb-4">FAQ</Badge>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Frequently Asked Questions
            </h3>
            <p className="text-muted-foreground text-lg">
              Everything you need to know about MedAuth. Can't find what you're looking for?{" "}
              <a href="mailto:info@argilette.com" className="text-primary font-medium hover:underline">Contact us</a>.
            </p>
          </div>
          <div className="divide-y divide-border rounded-2xl border border-border bg-background p-4 sm:p-8 shadow-sm">
            {FAQ_ITEMS.map((item, i) => (
              <FAQItem key={i} question={item.question} answer={item.answer} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[hsl(210,55%,9%)] via-[hsl(215,60%,12%)] to-[hsl(207,90%,14%)] relative overflow-hidden" data-testid="cta-section">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-primary/[0.06] rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/3 w-[500px] h-[500px] bg-purple-500/[0.04] rounded-full blur-[120px]" />
        </div>
        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <Badge className="text-xs font-semibold px-3 py-1.5 bg-white/10 text-white border-white/10 hover:bg-white/15">
            Start Today
          </Badge>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Ready to Transform Your<br className="hidden sm:block" /> Prior Authorization Workflow?
          </h3>
          <p className="text-white/50 text-lg max-w-2xl mx-auto leading-relaxed">
            Join healthcare practices nationwide who are saving time, reducing denials, and getting patients the care they need — faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <a href="/auth" data-testid="cta-get-started">
              <Button size="lg" className="text-base px-10 h-12 gap-2 shadow-xl shadow-primary/30">
                Start Your Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <a href="mailto:info@argilette.com" data-testid="cta-contact">
              <Button size="lg" variant="outline" className="text-base px-10 h-12 border-white/20 text-white">
                Contact Sales
              </Button>
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-white/40 pt-6">
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400/70" /> 14-day free trial
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400/70" /> No credit card required
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400/70" /> Setup in under 10 minutes
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400/70" /> Cancel anytime
            </span>
          </div>
        </div>
      </section>

      <footer className="py-16 px-4 sm:px-6 lg:px-8 border-t border-border bg-muted/10" data-testid="footer">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 mb-12">
            <div className="col-span-2 sm:col-span-2 lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <img src={logoImg} alt="ARGILETTE" className="w-9 h-9 rounded-lg object-cover shadow-md" />
                <div>
                  <p className="font-extrabold text-sm tracking-wide text-foreground">ARGILETTE</p>
                  <p className="text-muted-foreground text-[10px] tracking-[0.12em] -mt-0.5">MEDAUTH</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                AI-powered prior authorization management for modern healthcare practices. Reduce denials, save time, and get patients approved faster.
              </p>
              <div className="flex items-center gap-3 pt-1">
                {COMPLIANCE_BADGES.slice(0, 3).map((b) => (
                  <div key={b.label} className="flex items-center gap-1.5 text-muted-foreground">
                    <b.icon className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-semibold">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-bold text-xs text-foreground tracking-wider uppercase">Product</p>
              <div className="space-y-2.5">
                <a href="#features" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Features</a>
                <a href="#how-it-works" className="block text-sm text-muted-foreground hover:text-primary transition-colors">How It Works</a>
                <a href="#pricing" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Pricing</a>
                <a href="#faq" className="block text-sm text-muted-foreground hover:text-primary transition-colors">FAQ</a>
                <a href="/auth" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Sign In</a>
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-bold text-xs text-foreground tracking-wider uppercase">Compliance</p>
              <div className="space-y-2.5">
                <span className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="w-3.5 h-3.5" /> HIPAA Compliant</span>
                <span className="flex items-center gap-2 text-sm text-muted-foreground"><Shield className="w-3.5 h-3.5" /> SOC 2 Type II</span>
                <span className="flex items-center gap-2 text-sm text-muted-foreground"><Lock className="w-3.5 h-3.5" /> 256-bit Encryption</span>
                <span className="flex items-center gap-2 text-sm text-muted-foreground"><Award className="w-3.5 h-3.5" /> BAA Available</span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-bold text-xs text-foreground tracking-wider uppercase">Contact</p>
              <div className="space-y-2.5">
                <a href="mailto:info@argilette.com" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="w-3.5 h-3.5" /> info@argilette.com
                </a>
                <a href="mailto:support@argilette.com" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="w-3.5 h-3.5" /> support@argilette.com
                </a>
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="w-3.5 h-3.5" /> argilette.com
                </span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              &copy; 2026 ARGILETTE LLC. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="hover:text-primary transition-colors cursor-pointer">Privacy Policy</span>
              <span className="text-border">&middot;</span>
              <span className="hover:text-primary transition-colors cursor-pointer">Terms of Service</span>
              <span className="text-border">&middot;</span>
              <span className="hover:text-primary transition-colors cursor-pointer">HIPAA Notice</span>
              <span className="text-border">&middot;</span>
              <span className="hover:text-primary transition-colors cursor-pointer">BAA</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
