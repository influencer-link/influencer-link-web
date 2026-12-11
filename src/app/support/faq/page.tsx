import { 
  Search, 
  Users, 
  Wallet, 
  ShieldCheck, 
  Zap, 
  MessageCircle,
  ChevronRight
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";

export default function FAQPage() {
  const categories = [
    { icon: Users, name: "For Creators", count: 12 },
    { icon: Zap, name: "For Brands", count: 15 },
    { icon: Wallet, name: "Payments", count: 8 },
    { icon: ShieldCheck, name: "Verification", count: 6 },
  ];

  const faqs = [
    {
      category: "For Creators",
      q: "How do I get my L1 verification badge?",
      a: "Connect your professional Instagram or YouTube account via the 'Connect Social' page in your dashboard. Once our API verifies that you own the account, the L1 badge is automatically applied."
    },
    {
      category: "For Creators",
      q: "Can I use a personal Instagram account?",
      a: "Technically yes, but we highly recommend switching to a Creator or Business account. These account types provide the deep analytics (reach, impressions, saves) that brands look for and our platform needs for L2 verification."
    },
    {
      category: "For Brands",
      q: "How transition-colors commissions work?",
      a: "InfluenceHub charges a flat 10% commission on the final deal amount agreed upon during negotiation. This fee covers escrow protection, platform usage, and campaign tracking."
    },
    {
      category: "Payments",
      q: "When do I get paid?",
      a: "Payments are released from escrow once the brand approves your final deliverables. After that, you can request a payout, which usually reaches your bank account within 2-3 business days."
    },
    {
      category: "Verification",
      q: "What is the difference between L1, L2, and L3?",
      a: "L1 (Automatic): Identity verified via Social OAuth. L2 (Analytics): Creator allows access to deep engagement metrics. L3 (Professional): Manual KYC check and past brand collaboration review by our team."
    }
  ];

  return (
    <div className="container mx-auto px-6 max-w-4xl space-y-12 animate-in fade-in duration-700">
      {/* Search Header */}
      <section className="text-center space-y-6 pt-8">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">How can we help?</h1>
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search for answers (e.g. 'payments', 'verification')..." 
            className="pl-12 h-14 rounded-2xl bg-card border-border/50 text-lg shadow-sm"
          />
        </div>
      </section>

      {/* Category Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat, i) => (
          <div key={i} className="p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/40 transition-all hover:shadow-md cursor-pointer group">
            <cat.icon className="h-6 w-6 text-primary mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-sm mb-1">{cat.name}</h3>
            <p className="text-xs text-muted-foreground">{cat.count} Articles</p>
          </div>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-8 bg-card border border-border/50 rounded-[2.5rem] p-8 md:p-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">Most Popular</span>
        </div>
        
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border/50 py-2">
              <AccordionTrigger className="text-left font-semibold hover:text-primary transition-colors hover:no-underline">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pt-2">
                <div className="flex flex-col gap-4">
                  <p>{faq.a}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-muted">
                      {faq.category}
                    </span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Still have questions */}
      <div className="rounded-3xl border border-primary/20 bg-primary/5 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <MessageCircle className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-bold">Still have questions?</h3>
            <p className="text-sm text-muted-foreground">We are here to help you 24/7 with any issues.</p>
          </div>
        </div>
        <a href="/support/contact">
          <button className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold hover:opacity-90 transition-all active:scale-95 flex items-center gap-2">
            Contact Support <ChevronRight className="h-4 w-4" />
          </button>
        </a>
      </div>
    </div>
  );
}
