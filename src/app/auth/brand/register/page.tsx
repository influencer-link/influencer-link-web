"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, Eye, EyeOff, ArrowRight, ArrowLeft, Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerBrandAction } from "@/actions/brand-actions";
import { setPendingEmail } from "@/lib/auth";
import { toast } from "sonner";

export default function BrandRegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const normalizedEmail = email.trim().toLowerCase();
  const canSubmit =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) &&
    password.trim().length >= 8 &&
    companyName.trim().length >= 2 &&
    !isSubmitting;


  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await registerBrandAction({
        email: normalizedEmail,
        password: password.trim(),
        companyName: companyName.trim(),
        industry: industry || undefined,
      });

      console.log(res);

      toast.success("Check your email for the verification code.");
      setPendingEmail(normalizedEmail);
      router.push("/auth/brand/verify-email");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden gradient-brand flex-col items-center justify-center p-12">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-20 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-20 right-20 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative text-white text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 mx-auto mb-6">
            <Zap className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold mb-4">
            Launch campaigns
            <br />
            that actually convert
          </h2>
          <p className="text-white/70 text-lg max-w-sm">
            Discover 50,000+ verified creators, negotiate real rates, and track
            every deliverable.
          </p>
          <div className="mt-10 space-y-3 text-left">
            {[
              "Access verified creator profiles",
              "Multi-round deal negotiation",
              "Campaign & deliverable tracking",
              "Transparent wallet & payments",
            ].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <div className="h-5 w-5 rounded-full bg-white/20 flex shrink-0 items-center justify-center">
                  <ArrowRight className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm text-white/90">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-5">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold gradient-text">InfluenceHub</span>
          </Link>

          <div className="mb-8 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-5 w-5 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Brand Account
              </span>
            </div>
            <h1 className="text-2xl font-bold mb-1">
              Create your brand account
            </h1>
            <p className="text-muted-foreground text-sm">
              Start discovering and collaborating with top creators.
            </p>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            {error ? (
              <p className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                className="rounded-xl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                type="text"
                placeholder="Acme Corp"
                className="rounded-xl"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="industry">Industry (Optional)</Label>
              <Input
                id="industry"
                type="text"
                placeholder="e.g. Fashion, Tech, Beauty"
                className="rounded-xl"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  className="rounded-xl pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={!canSubmit}
              className="mt-2 w-full rounded-xl gradient-brand border-0 text-white hover:opacity-90"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Create Brand Account <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-xs text-muted-foreground">
              By creating an account, you agree to our{" "}
              <Link
                href="/support/terms"
                className="text-primary hover:underline font-medium"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/support/privacy"
                className="text-primary hover:underline font-medium"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/auth/brand/login"
                className="text-primary font-semibold hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
