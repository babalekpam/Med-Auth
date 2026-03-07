import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
} from "lucide-react";
import { SiGoogle } from "react-icons/si";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const FEATURES = [
  {
    icon: AlertTriangle,
    title: "Smart Denial Risk Scoring",
    description:
      "Pre-screens every authorization for denial risk before submission. Get a score and specific fixes to maximize approval chances.",
  },
  {
    icon: FileCheck,
    title: "Automated Appeals",
    description:
      "Denied claims are automatically detected and appeal letters generated using AI. One click to review and submit.",
  },
  {
    icon: BarChart3,
    title: "Denial Pattern Intelligence",
    description:
      "Track denial patterns by payer and CPT code. Identify which procedures are most at risk.",
  },
  {
    icon: Bell,
    title: "Policy Change Alerts",
    description:
      "Get notified instantly when payers change their prior auth requirements.",
  },
  {
    icon: Mail,
    title: "Automated Notifications",
    description:
      "Staff receive automatic email updates on authorization status. Daily summary emails keep everyone informed.",
  },
  {
    icon: Lock,
    title: "HIPAA Compliant",
    description:
      "End-to-end encryption, audit logs, role-based access controls, and BAA signing. Built for healthcare from day one.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The denial risk scorer catches issues before we submit. Our approval rate went from 68% to 91% in the first month.",
    author: "Dr. Sarah Chen",
    role: "Family Medicine, Austin TX",
    rating: 5,
  },
  {
    quote:
      "We cut our PA turnaround time by 60%. The automated appeals alone saved us 15 hours per week.",
    author: "Mark Rodriguez",
    role: "Practice Manager, Denver CO",
    rating: 5,
  },
  {
    quote:
      "Finally a platform that understands payer-specific requirements. The intelligence reports are a game-changer.",
    author: "Dr. Lisa Thompson",
    role: "Orthopedic Surgery, Chicago IL",
    rating: 5,
  },
];

const PRICING_PLANS = [
  {
    name: "Starter",
    description: "Small practices 1-2 providers",
    price: 149,
    features: [
      "Up to 50 auth requests/month",
      "AI denial risk scoring",
      "Appeal letter generator",
      "Email notifications",
      "Basic analytics",
    ],
    highlighted: false,
  },
  {
    name: "Professional",
    description: "Growing practices 3-5 providers",
    price: 349,
    features: [
      "Unlimited auth requests",
      "Everything in Starter",
      "Denial pattern intelligence",
      "Payer policy alerts",
      "Priority support",
      "Team management",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    description: "Large practices & health systems",
    price: null,
    features: [
      "Everything in Professional",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee",
      "HIPAA BAA included",
      "On-boarding & training",
    ],
    highlighted: false,
  },
];

const FAQ_ITEMS = [
  {
    question: "How quickly can I get started?",
    answer:
      "Under 10 minutes. Create your account, add your practice details, and start submitting authorizations immediately.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We sign HIPAA BAAs with all customers.",
  },
  {
    question: "What payers do you support?",
    answer:
      "50+ major payers including UnitedHealthcare, Aetna, Cigna, Anthem, Humana, and Medicare/Medicaid.",
  },
  {
    question: "What is the approval rate improvement?",
    answer:
      "Our customers see an average 94% approval rate vs the industry average of 71%.",
  },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-5 text-left"
        data-testid={`faq-toggle-${question.substring(0, 20).replace(/\s/g, "-")}`}
      >
        <span className="font-semibold text-foreground pr-4">{question}</span>
        {open ? (
          <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        )}
      </button>
      {open && (
        <p className="pb-5 text-muted-foreground leading-relaxed">{answer}</p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", practice: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[hsl(207,90%,40%)] to-[hsl(207,90%,55%)] flex items-center justify-center">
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
                  className="text-sm text-muted-foreground font-medium transition-colors hover:text-foreground"
                  data-testid={`nav-${link.label.toLowerCase()}`}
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
                <Button size="sm">Get Started</Button>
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
            <div className="md:hidden pb-4 space-y-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block py-2 text-sm text-muted-foreground font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2 space-y-2">
                <a href="/auth" className="block">
                  <Button variant="outline" size="sm" className="w-full">Sign In</Button>
                </a>
                <a href="/auth" className="block">
                  <Button size="sm" className="w-full">Get Started</Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8" data-testid="hero-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-4" data-testid="text-hero-badge">
                  HIPAA COMPLIANT · AI-POWERED · PRIOR AUTHORIZATION PLATFORM
                </p>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-[1.1] tracking-tight" data-testid="text-hero-title">
                  Stop Losing Revenue to{" "}
                  <span className="text-primary">Denied Claims</span>
                </h2>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-lg" data-testid="text-hero-subtitle">
                Track-Med MedAuth uses a smart automated system to submit, track, and appeal prior authorizations automatically. Reduce denials, save staff time, and get patients approved faster.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/auth" data-testid="hero-get-started">
                  <Button size="lg" className="text-base px-8 gap-2">
                    Get Started Free <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
                <a href="#features" data-testid="hero-learn-more">
                  <Button variant="outline" size="lg" className="text-base px-8">
                    See How It Works
                  </Button>
                </a>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Free 14-day trial
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> No credit card required
                </span>
              </div>
            </div>

            <div className="hidden lg:block relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border bg-gradient-to-br from-[hsl(210,55%,12%)] to-[hsl(207,90%,18%)] p-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                      <Activity className="w-5 h-5 text-white/80" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">Live Dashboard</p>
                      <p className="text-white/50 text-xs">Real-time authorization tracking</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">94%</p>
                      <p className="text-white/40 text-xs mt-1">Approval Rate</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-emerald-400">↓ 60%</p>
                      <p className="text-white/40 text-xs mt-1">Turnaround</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">15h</p>
                      <p className="text-white/40 text-xs mt-1">Saved/Week</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {["UnitedHealthcare — Approved", "Aetna — Under Review", "Cigna — Approved"].map((item, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                        <span className="text-white/70 text-xs">{item.split(" — ")[0]}</span>
                        <span className={`text-xs font-medium ${item.includes("Approved") ? "text-emerald-400" : "text-amber-400"}`}>
                          {item.split(" — ")[1]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-3">FEATURES</p>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Everything You Need to Win Approvals
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              From submission to appeal, MedAuth handles the entire prior authorization lifecycle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => (
              <Card key={feature.title} className="bg-background border-border transition-all duration-200 hover:shadow-md" data-testid={`card-feature-${feature.title.replace(/\s/g, "-").toLowerCase()}`}>
                <CardContent className="p-6 space-y-3">
                  <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h4 className="font-bold text-foreground">{feature.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-3">TESTIMONIALS</p>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Trusted by Healthcare Providers
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, idx) => (
              <Card key={idx} className="bg-background border-border" data-testid={`card-testimonial-${idx}`}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-1">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed italic">
                    "{testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{testimonial.author}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30" data-testid="pricing-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-3">PRICING</p>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
              Simple, Transparent Pricing
            </h3>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Start free for 14 days. No credit card required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={`relative bg-background border-border ${plan.highlighted ? "ring-2 ring-primary shadow-lg" : ""}`}
                data-testid={`card-pricing-${plan.name.toLowerCase()}`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h4 className="font-bold text-lg text-foreground">{plan.name}</h4>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>
                  <div>
                    {plan.price !== null ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-foreground">${plan.price}</span>
                        <span className="text-muted-foreground text-sm">/month</span>
                      </div>
                    ) : (
                      <span className="text-4xl font-extrabold text-foreground">Custom</span>
                    )}
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a href="/auth" className="block">
                    <Button
                      className="w-full"
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      {plan.price !== null ? "Start Free Trial" : "Contact Sales"}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8" data-testid="faq-section">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-3">FAQ</p>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              Frequently Asked Questions
            </h3>
          </div>
          <div className="divide-y divide-border rounded-xl border border-border bg-background p-2 sm:p-6">
            {FAQ_ITEMS.map((item) => (
              <FAQItem key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[hsl(210,55%,12%)] to-[hsl(207,90%,18%)]" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
            See how Track-Med MedAuth works for your practice
          </h3>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            Get started in under 10 minutes. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/auth" data-testid="cta-get-started">
              <Button size="lg" className="text-base px-8 gap-2">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <a href="mailto:info@argilette.com" data-testid="cta-contact">
              <Button size="lg" variant="outline" className="text-base px-8 border-white/20 text-white hover:bg-white/10">
                Contact Sales
              </Button>
            </a>
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-border" data-testid="footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[hsl(207,90%,40%)] to-[hsl(207,90%,55%)] flex items-center justify-center">
              <span className="text-white font-extrabold text-xs">A</span>
            </div>
            <span className="text-xs text-muted-foreground">
              2026 ARGILETTE LLC. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>ARGILETTE LLC</span>
            <span>·</span>
            <a href="mailto:info@argilette.com" className="hover:text-foreground transition-colors">info@argilette.com</a>
            <span>·</span>
            <span>app.track-med.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
