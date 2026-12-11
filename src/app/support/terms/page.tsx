import { Scale, FileText, CheckCircle, AlertCircle, TrendingUp, Handshake } from "lucide-react";

export default function TermsPage() {
  const highlights = [
    {
      icon: Handshake,
      title: "Fair Dealing",
      desc: "We facilitate honest and transparent negotiations between creators and brands."
    },
    {
      icon: Scale,
      title: "Legal Framework",
      desc: "Our terms provide a robust legal structure for all digital collaboration agreements."
    },
    {
      icon: CheckCircle,
      title: "Escrow Protection",
      desc: "Payments are held securely in escrow and only released upon successful delivery."
    }
  ];

  return (
    <div className="container mx-auto px-6 max-w-4xl space-y-16 animate-in slide-in-from-bottom-4 fade-in duration-700">
      {/* Header section */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/5 border border-accent/10 text-accent text-xs font-bold uppercase tracking-wider mb-2">
          <FileText className="h-3 w-3" /> Terms of Service
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Standard Terms</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          The legal framework that governs the InfluenceHub marketplace and the collaborations executed within it.
        </p>
      </section>

      {/* Highlights */}
      <div className="grid sm:grid-cols-3 gap-6">
        {highlights.map((h, i) => (
          <div key={i} className="flex flex-col items-center text-center p-6 space-y-3">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <h.icon className="h-6 w-6 text-foreground/70" />
            </div>
            <h3 className="font-bold">{h.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{h.desc}</p>
          </div>
        ))}
      </div>

      {/* Terms sections */}
      <div className="space-y-12">
        <div className="p-8 rounded-3xl border border-border bg-card/50 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-primary" /> 1. Platform Usage
          </h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              By accessing InfluenceHub, you agree to provide accurate information during registration. Creators must link authentic social accounts, and Brands must represent legitimate business entities.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm italic">
              <li>L1 verification is mandatory for all creator listings.</li>
              <li>Fake engagement or fraudulent follower counts are grounds for immediate suspension.</li>
              <li>Dual-round negotiation history is binding once both parties accept a deal.</li>
            </ul>
          </div>
        </div>

        <div className="p-8 rounded-3xl border border-border bg-card/50 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Handshake className="h-6 w-6 text-accent" /> 2. Collaboration Agreements
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            When a Brand and Creator agree to a deal, a separate contract is formed between them based on the negotiation terms and deliverable dates. InfluenceHub acts as the intermediary and escrow provider.
          </p>
          <div className="flex items-start gap-4 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
            <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-600/80 leading-relaxed">
              <strong>Dispute Resolution:</strong> In case of non-delivery or quality issues, InfluenceHub support will review the negotiation history and deliverables to determine the fair release or refund of escrowed funds.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-3xl border border-border bg-card/50 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-brand-violet" /> 3. Fees & Payments
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Brands pay a 10% platform commission on each successful deal. For creators, registration and pitching are free. Payments are processed in INR and released to the creator&apos;s verified bank account upon Brand approval of the deliverables.
          </p>
        </div>
      </div>

      {/* Footer text */}
      <div className="text-center pt-8 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Last revised: April 16, 2026. For specific enterprise agreements, please <a href="/support/contact" className="text-primary font-semibold hover:underline">contact our sales team</a>.
        </p>
      </div>
    </div>
  );
}
