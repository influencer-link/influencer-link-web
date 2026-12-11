import Link from "next/link";
import { Zap, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/influencehub/ThemeToggle";

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Shared Support Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group transition-all">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand group-hover:scale-110 transition-transform">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl gradient-text">InfluenceHub</span>
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/support">
              <Button variant="ghost" size="sm" className="rounded-xl text-muted-foreground hidden sm:flex">
                Support Home
              </Button>
            </Link>
            <Link href="/auth/influencer/login">
              <Button size="sm" className="rounded-xl px-5 gradient-brand border-0 text-white">Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12">
        {children}
      </main>

      <footer className="border-t border-border py-12 bg-muted/5 mt-auto">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <p className="font-bold gradient-text text-lg mb-2">InfluenceHub</p>
              <p className="text-sm text-muted-foreground max-w-xs">Connecting the most influential creators with India&apos;s best brands.</p>
            </div>
            <div className="flex items-center gap-8 text-sm text-muted-foreground">
              <Link href="/support/privacy" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="/support/terms" className="hover:text-primary transition-colors">Terms</Link>
              <Link href="/support/faq" className="hover:text-primary transition-colors">FAQ</Link>
              <Link href="/support/contact" className="hover:text-primary transition-colors">Contact</Link>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2026 InfluenceHub. Verified Creators only.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
