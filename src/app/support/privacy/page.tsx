import { Shield, Lock, Eye, Globe, Server, UserCheck } from "lucide-react";

export default function PrivacyPage() {
  const sections = [
    {
      icon: Shield,
      title: "Data Protection",
      content: "We use enterprise-grade encryption to protect your personal information and campaign data. Your trust is our #1 priority.",
      color: "bg-primary/10 text-primary"
    },
    {
      icon: Eye,
      title: "Transparency",
      content: "We are clear about what data we collect: social analytics, contact info, and transaction history. No hidden tracking.",
      color: "bg-accent/10 text-accent"
    },
    {
      icon: Lock,
      title: "Security",
      content: "Multi-factor authentication and secure escrow payments ensure that every deal on InfluenceHub is safe.",
      color: "bg-brand-violet/10 text-brand-violet"
    }
  ];

  return (
    <div className="container mx-auto px-6 max-w-4xl space-y-16 animate-in fade-in duration-700">
      {/* Header section */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-2">
          <Shield className="h-3 w-3" /> Updated April 2026
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Privacy Policy</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          We take your privacy seriously. This policy explains how we collect, use, and protect your data across our platforms.
        </p>
      </section>

      {/* Core values cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {sections.map((s, i) => (
          <div key={i} className="glass-card p-8 rounded-3xl border border-border/50 hover-lift group">
            <div className={`h-12 w-12 rounded-2xl ${s.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <s.icon className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {s.content}
            </p>
          </div>
        ))}
      </div>

      {/* Detailed text content */}
      <div className="prose prose-sm dark:prose-invert max-w-none space-y-12">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Globe className="h-6 w-6 text-primary" /> 1. Information We Collect
          </h2>
          <div className="grid sm:grid-cols-2 gap-8 text-muted-foreground leading-relaxed">
            <div className="space-y-3">
              <p className="font-semibold text-foreground">Creator Data:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Social media handles and profile insights.</li>
                <li>Content performance metrics (engagement, reach).</li>
                <li>Payment details and tax information.</li>
              </ul>
            </div>
            <div className="space-y-3">
              <p className="font-semibold text-foreground">Brand Data:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Company name and official contact details.</li>
                <li>Campaign briefs and budget allocations.</li>
                <li>Team member account information.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Server className="h-6 w-6 text-accent" /> 2. How We Use Data
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            We use the collected information to facilitate campaign discovery, verify creator authenticity, process payments through our secure escrow system, and provide analytics dashboard. We never sell your personal data to third parties.
          </p>
          <div className="p-6 rounded-2xl bg-muted/30 border border-border/50 italic text-sm text-muted-foreground text-center">
            &ldquo;Your social OAuth tokens are stored in encrypted vaults and used only to fetch public metrics as authorized by you.&rdquo;
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <UserCheck className="h-6 w-6 text-brand-violet" /> 3. Your Rights
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            You have the right to access, export, or delete your data at any time. Creators can disconnect their social accounts instantly from the dashboard, which immediately revokes our access to future analytics.
          </p>
        </div>
      </div>

      {/* Contact callout */}
      <section className="p-8 md:p-12 rounded-[2.5rem] gradient-brand text-white text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Shield className="h-24 w-24" />
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">Have privacy questions?</h2>
          <p className="text-white/80 max-w-xl mx-auto">
            Our data protection officer is available to answer any specific concerns you might have regarding GDPR or local data laws.
          </p>
          <a href="/support/contact" className="inline-block bg-white text-primary px-8 py-3 rounded-full font-bold hover:shadow-lg transition-all active:scale-95">
            Contact Data Officer
          </a>
        </div>
      </section>
    </div>
  );
}
