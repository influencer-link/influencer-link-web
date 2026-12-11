"use client";

import { useBrandSession } from "@/contexts/brand-session";
import { ShieldAlert, ShieldCheck, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ReactNode } from "react";

interface VerificationGateProps {
  children: ReactNode;
  feature?: string;
}

export default function VerificationGate({ children, feature = "this feature" }: VerificationGateProps) {
  const { brand, loading } = useBrandSession();

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-primary" />
      </div>
    );
  }

  const isVerified = brand?.verificationStatus === "VERIFIED";

  if (!isVerified) {
    return (
      <div className="relative min-h-[60vh] flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
        <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px] -z-10 rounded-[2.5rem]" />
        
        <div className="relative mb-8">
          <div className="absolute -inset-4 bg-amber-500/20 rounded-full blur-2xl animate-pulse" />
          <div className="relative h-24 w-24 bg-amber-500/10 rounded-[2rem] flex items-center justify-center border border-amber-500/20 shadow-2xl">
            <Lock className="h-10 w-10 text-amber-500" />
          </div>
          <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-zinc-900 rounded-full flex items-center justify-center border border-white/10">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
          </div>
        </div>

        <h2 className="text-3xl font-black tracking-tight mb-4 lg:text-4xl">
          Verification <span className="text-amber-500 text-shadow-glow">Required</span>
        </h2>
        
        <p className="text-muted-foreground max-w-lg mb-10 text-lg leading-relaxed font-medium">
          To maintain platform integrity and build trust with creators, you need to verify your business before you can access {feature}.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <Link href="/brand/verify" className="flex-1">
            <Button className="w-full h-14 rounded-2xl gradient-brand border-0 text-white font-bold text-base shadow-xl shadow-primary/20 transition-all active:scale-95">
              Get Verified Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/brand/dashboard" className="flex-1">
            <Button variant="outline" className="w-full h-14 rounded-2xl border-white/10 bg-white/5 font-bold hover:bg-white/10 transition-all">
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-8 text-left max-w-2xl">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Identity Shield</span>
            </div>
            <p className="text-xs text-muted-foreground font-medium leading-relaxed">
              We verify every brand to prevent fraud and ensure a safe environment for creators.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Premium Access</span>
            </div>
            <p className="text-xs text-muted-foreground font-medium leading-relaxed">
              Verified brands get access to top-tier influencers and advanced analytics tools.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
