"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/influencehub/ThemeToggle";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/8 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-6 flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold gradient-text">InfluenceHub</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
          <Link href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How it works</Link>
          <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link href="/auth/brand/login">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Brand Login
            </Button>
          </Link>
          <Link href="/auth/influencer/login">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Creator Login
            </Button>
          </Link>
          <Link href="/auth/brand/register">
            <Button size="sm" className="gradient-brand border-0 text-white hover:opacity-90">
              Get Started
            </Button>
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/8 bg-background/95 backdrop-blur-xl px-6 py-4 flex flex-col gap-3">
          <Link href="#features" className="text-sm text-muted-foreground">Features</Link>
          <Link href="#how-it-works" className="text-sm text-muted-foreground">How it works</Link>
          <div className="border-t border-white/8 pt-3 flex flex-col gap-2 mt-1">
            <Link href="/auth/brand/login"><Button variant="outline" size="sm" className="w-full">Brand Login</Button></Link>
            <Link href="/auth/influencer/login"><Button variant="outline" size="sm" className="w-full">Creator Login</Button></Link>
            <Link href="/auth/brand/register"><Button size="sm" className="w-full gradient-brand border-0 text-white">Get Started</Button></Link>
          </div>
        </div>
      )}
    </header>
  );
}
