"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, Eye, EyeOff, ArrowRight, Star, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginInfluencerAction } from "@/actions/influencer-actions";
import { setAuthToken } from "@/lib/auth";

export default function InfluencerLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const data = await loginInfluencerAction({ email, password });

      setAuthToken("influencer", data.token);
      if (data.onboarding?.canAccessDashboard) {
        router.push("/influencer/dashboard");
      } else {
        router.push("/influencer/onboarding");
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ih-page-shell flex min-h-screen items-center justify-center relative overflow-hidden bg-background">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <div className="relative w-full max-w-md">
        <Link href="/" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6 justify-center">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
        <Link href="/" className="flex items-center justify-center gap-2 mb-10 transition-transform hover:scale-105 active:scale-95">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold gradient-text text-2xl tracking-tight">InfluenceHub</span>
        </Link>

        <div className="rounded-[2.5rem] border border-border/60 bg-card/60 p-10 shadow-2xl backdrop-blur-xl transition-all hover:border-primary/20">
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-4 w-4 text-primary fill-primary" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Creator Portal</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back</h1>
          <p className="text-muted-foreground text-base mb-8">Sign in to manage your deals and earnings.</p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="priya@gmail.com"
                className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</Label>
                <Link href="/auth/forgot-password?role=influencer" className="text-xs font-bold text-primary hover:underline">Forgot?</Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your secure password"
                  className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50 pr-12"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 gradient-brand border-0 text-white font-bold text-base rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 active:scale-95 transition-all mt-4"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In to Dashboard"} <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              New creator?{" "}
              <Link href="/auth/influencer/register" className="text-primary font-semibold hover:underline">Create account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
