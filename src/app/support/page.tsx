import { 
  Shield, 
  Lock, 
  Scale, 
  HelpCircle, 
  ArrowLeft,
  Mail,
  Zap,
  ChevronRight,
  Search,
  MessageCircle,
  BookOpen
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SupportLegalPage() {
  const sections = [
    {
      title: "Help Center",
      desc: "Find answers to frequently asked questions about payments, campaigns, and verification.",
      icon: HelpCircle,
      href: "/support/faq",
      color: "bg-primary/10 text-primary",
      btnText: "Browse FAQ"
    },
    {
      title: "Privacy Policy",
      desc: "Learn how we protect your brand data and creator analytics with enterprise-grade security.",
      icon: Lock,
      href: "/support/privacy",
      color: "bg-brand-violet/10 text-brand-violet",
      btnText: "Read Policy"
    },
    {
      title: "Terms of Service",
      desc: "The legal framework for brand-creator agreements and platform usage policies.",
      icon: Scale,
      href: "/support/terms",
      color: "bg-brand-pink/10 text-brand-pink",
      btnText: "View Terms"
    },
    {
      title: "Direct Support",
      desc: "Facing a specific issue? Our team is available 24/7 to help resolve your disputes.",
      icon: Mail,
      href: "/support/contact",
      color: "bg-accent/10 text-accent",
      btnText: "Email Support"
    }
  ];

  return (
    <div className="container mx-auto px-6 max-w-5xl space-y-16 animate-in fade-in duration-700">
      {/* Hero section */}
      <section className="text-center space-y-6 py-12">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl gradient-brand mb-4 shadow-lg shadow-primary/20 animate-bounce-slow">
          <HelpCircle className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Support & Legal</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
          Everything you need to know about using InfluenceHub safely and effectively. Select a category below to get started.
        </p>
      </section>

      {/* Grid sections */}
      <div className="grid md:grid-cols-2 gap-6 pb-12">
        {sections.map((section, i) => (
          <Link key={i} href={section.href} className="group">
            <section className="h-full rounded-3xl border border-border bg-card p-8 hover:border-primary/50 transition-all shadow-sm hover:shadow-xl hover:shadow-primary/5 flex flex-col">
              <div className={`h-14 w-14 rounded-2xl ${section.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <section.icon className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold mb-3">{section.title}</h2>
              <p className="text-muted-foreground text-sm mb-8 leading-relaxed flex-1">
                {section.desc}
              </p>
              <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                {section.btnText} <ChevronRight className="h-4 w-4" />
              </div>
            </section>
          </Link>
        ))}
      </div>

      {/* Trust bar */}
      <section className="p-12 rounded-[3.5rem] bg-muted/30 border border-border/50 text-center space-y-8">
        <div className="flex justify-center -space-x-4 mb-8">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-12 w-12 rounded-full border-4 border-background bg-muted flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary opacity-40" />
            </div>
          ))}
        </div>
        <h2 className="text-2xl font-bold">Trusted by 50,000+ creators and brands</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          We maintain a 99.8% dispute resolution success rate. Your safety and success is built into every line of our code.
        </p>
      </section>

      <div className="text-center pb-12">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-medium">
          <ArrowLeft className="h-4 w-4" /> Back to marketplace
        </Link>
      </div>
    </div>
  );
}
