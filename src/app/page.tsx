import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Zap,
  Shield,
  TrendingUp,
  Users,
  MessageCircle,
  Star,
  CheckCircle,
  Camera,
  Video,
  BarChart3,
  Search,
  Handshake,
  Wallet,
} from "lucide-react";

const stats = [
  { value: "50K+", label: "Verified Creators" },
  { value: "2,000+", label: "Active Brands" },
  { value: "₹12Cr+", label: "Deals Closed" },
  { value: "4.9★", label: "Platform Rating" },
];

const brandSteps = [
  { icon: Search, title: "Discover", desc: "Filter 50,000+ verified influencers by platform, niche, followers, location & rate." },
  { icon: Handshake, title: "Negotiate", desc: "Send offers and counter-offer in real time. Multi-round negotiation built-in." },
  { icon: CheckCircle, title: "Deliver", desc: "Review deliverables, approve content, and release payment — all in one place." },
];

const influencerSteps = [
  { icon: Shield, title: "Verify", desc: "Connect your Instagram, YouTube, or Facebook to get L1 verified and appear in brand searches." },
  { icon: MessageCircle, title: "Pitch Back", desc: "Receive offers from leading brands and counter-propose your best rate." },
  { icon: Wallet, title: "Get Paid", desc: "Approve completed deals and request payouts directly to your bank." },
];

const features = [
  { icon: Shield, title: "Trust-First Verification", desc: "L1/L2/L3 verification tiers — from social OAuth linking to manual KYC identity checks." },
  { icon: TrendingUp, title: "Engagement Intelligence", desc: "Rule-based fake-follower scoring and engagement analytics to protect brand ROI." },
  { icon: MessageCircle, title: "Multi-Round Negotiation", desc: "Full negotiation history. Either party can counter-offer unlimited times until deal is locked." },
  { icon: BarChart3, title: "Campaign Analytics", desc: "Track campaign performance, deliverables, and deal ROI from a unified dashboard." },
  { icon: Users, title: "Shortlist & Invite", desc: "Save your favourite influencers and send targeted campaign invitations in bulk." },
  { icon: Wallet, title: "Wallet & Payout", desc: "Transparent ledger for every transaction. Influencers request payouts with a single click." },
];

const testimonials = [
  {
    name: "Ananya Kapoor",
    role: "Lifestyle Creator · 480K followers",
    quote: "InfluenceHub pays faster and the negotiation flow is smooth. I closed 3 deals in my first week.",
    rating: 5,
    platform: "Instagram",
  },
  {
    name: "Rajat Mehta",
    role: "Marketing Head · Puma India",
    quote: "The discovery filters are incredible. We found 12 hyper-targeted creators for our launch in under an hour.",
    rating: 5,
    platform: "Brand",
  },
  {
    name: "Divya Nair",
    role: "Tech YouTuber · 1.2M subscribers",
    quote: "Finally a platform where brands come to me with real rates. The verification badge helped a lot.",
    rating: 5,
    platform: "YouTube",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-primary/8 blur-[120px]" />
          <div className="absolute top-40 right-0 h-[400px] w-[400px] rounded-full bg-accent/8 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-7xl text-center">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-4 py-1.5 mb-8">
            <Zap className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary">The #1 Influencer Marketplace in India</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6 animate-in fade-in slide-in-from-top-12 duration-1000">
            Where{" "}
            <span className="gradient-text transition-all hover:brightness-110">Brands</span>{" "}
            Meet<br />
            <span className="gradient-text transition-all hover:brightness-110">Verified Creators</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            Discover, negotiate, and execute influencer campaigns — with built-in trust verification, multi-round deal negotiation, and real-time analytics.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/auth/brand/register">
              <Button size="lg" className="gradient-brand border-0 text-white hover:opacity-90 px-8 rounded-full shadow-lg glow-violet w-full sm:w-auto">
                Start as a Brand <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/influencer/register">
              <Button size="lg" variant="outline" className="px-8 rounded-full border-border hover:border-primary/40 w-full sm:w-auto">
                Join as a Creator <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Social proof avatars */}
          <div className="flex items-center justify-center gap-3">
            <div className="flex -space-x-2">
              {["AK", "PR", "SK", "VN", "MR"].map((init, i) => (
                <div key={i} className="h-8 w-8 rounded-full border-2 border-background gradient-brand flex items-center justify-center text-[10px] font-bold text-white">
                  {init}
                </div>
              ))}
            </div>
            <span className="text-sm text-muted-foreground"><strong className="text-foreground">50,000+</strong> creators already joined</span>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-extrabold gradient-text">{value}</p>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">How it works</p>
            <h2 className="text-3xl md:text-4xl font-bold">Built for both sides of the market</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Brand track */}
            <div className="rounded-3xl border border-border bg-card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-2xl gradient-brand flex items-center justify-center">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-lg">For Brands</p>
                  <p className="text-xs text-muted-foreground">Run campaigns at scale</p>
                </div>
              </div>
              <div className="space-y-5">
                {brandSteps.map(({ icon: Icon, title, desc }, i) => (
                  <div key={title} className="flex gap-4">
                    <div className="flex-shrink-0 flex flex-col items-center">
                      <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      {i < brandSteps.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
                    </div>
                    <div className="pb-5">
                      <p className="font-semibold text-sm mb-1">{title}</p>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/auth/brand/register">
                <Button className="w-full mt-2 gradient-brand border-0 text-white hover:opacity-90 rounded-xl">
                  Get Started as Brand <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Influencer track */}
            <div className="rounded-3xl border border-border bg-card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-2xl bg-accent/15 flex items-center justify-center">
                  <Star className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="font-bold text-lg">For Creators</p>
                  <p className="text-xs text-muted-foreground">Monetise your audience</p>
                </div>
              </div>
              <div className="space-y-5">
                {influencerSteps.map(({ icon: Icon, title, desc }, i) => (
                  <div key={title} className="flex gap-4">
                    <div className="flex-shrink-0 flex flex-col items-center">
                      <div className="h-8 w-8 rounded-xl bg-accent/10 flex items-center justify-center">
                        <Icon className="h-4 w-4 text-accent" />
                      </div>
                      {i < influencerSteps.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
                    </div>
                    <div className="pb-5">
                      <p className="font-semibold text-sm mb-1">{title}</p>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/auth/influencer/register">
                <Button className="w-full mt-2 bg-accent/15 text-accent border border-accent/20 hover:bg-accent/25 rounded-xl">
                  Join as a Creator <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6 bg-muted/20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-primary/5 blur-[120px] -z-10" />
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Features</p>
            <h2 className="text-3xl md:text-4xl font-bold">Everything you need to grow</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-8 hover-lift hover:border-primary/40 transition-all group">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-3">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING (Simplified Placeholder) */}
      <section id="pricing" className="py-24 px-6">
        <div className="mx-auto max-w-5xl rounded-3xl border border-border bg-card p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Star className="h-32 w-32 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Pay as you grow</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-10">
            No upfront platform fees for creators. Brands pay a simple transaction-based commission on successful campaigns.
          </p>
          <div className="grid sm:grid-cols-2 gap-8 text-left max-w-3xl mx-auto">
            <div className="space-y-4">
              <h3 className="font-bold text-xl">For Creators</h3>
              <ul className="space-y-3">
                {["Free forever registration", "Unlimited deal pitches", "L1 verification badge", "Secure escrow payments"].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-emerald-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-xl">For Brands</h3>
              <ul className="space-y-3">
                {["10% commission per deal", "Unlimited campaign creation", "Bulk recruitment tools", "Advanced fraud protection"].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Testimonials</p>
            <h2 className="text-3xl md:text-4xl font-bold">Loved by brands and creators</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(({ name, role, quote, rating }) => (
              <div key={name} className="rounded-2xl border border-border bg-card p-6 hover-lift hover:border-primary/30 transition-all">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed mb-5">&ldquo;{quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full gradient-brand flex items-center justify-center text-white text-xs font-bold">
                    {name.split(" ").map((w) => w[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{name}</p>
                    <p className="text-xs text-muted-foreground">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="relative rounded-3xl overflow-hidden p-12 gradient-brand">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            </div>
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                Ready to launch your next campaign?
              </h2>
              <p className="text-white/70 text-lg mb-8">
                Join thousands of brands and creators already growing on InfluenceHub.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/brand/register">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold px-8 rounded-full w-full sm:w-auto">
                    Start for Free <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/auth/influencer/register">
                  <Button size="lg" className="bg-white/15 text-white border border-white/25 hover:bg-white/25 px-8 rounded-full w-full sm:w-auto">
                    Creator Sign Up
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border py-12 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand">
                <Zap className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="font-bold gradient-text">InfluenceHub</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/support/privacy" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="/support/terms" className="hover:text-primary transition-colors">Terms</Link>
              <Link href="/support/faq" className="hover:text-primary transition-colors">FAQ</Link>
              <Link href="/support/contact" className="hover:text-primary transition-colors">Support</Link>
            </div>
            <p className="text-xs text-muted-foreground">© 2026 InfluenceHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
