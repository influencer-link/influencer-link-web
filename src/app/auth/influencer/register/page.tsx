"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Star,
  Camera,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerInfluencerAction } from "@/actions/influencer-actions";
import { setPendingEmail } from "@/lib/auth";
import { toast } from "sonner";
import {
  FacebookBrandIcon,
  YouTubeBrandIcon,
} from "@/components/icons/social-brand-icons";

export default function InfluencerRegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const normalizedEmail = email.trim().toLowerCase();
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const passwordIsValid = password.trim().length >= 8;
  const canSubmit = emailIsValid && passwordIsValid && !isSubmitting;

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!emailIsValid) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!passwordIsValid) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await registerInfluencerAction({
        email: normalizedEmail,
        password: password.trim(),
        termsAccepted: true,
      });
      toast.success("OTP sent to your email to verify your account.");
      console.log(response);

      setPendingEmail(normalizedEmail);
      router.push("/auth/influencer/verify-email");
    } catch (submitError) {
      toast.error("Unable to send OTP. Please try again.");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to send OTP. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ih-page-shell min-h-screen flex relative overflow-hidden bg-background">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center p-16">
        <div className="absolute inset-0 gradient-brand-dark opacity-90" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-20 h-64 w-64 rounded-full bg-white/10 blur-[100px]" />
          <div className="absolute bottom-20 left-20 h-64 w-64 rounded-full bg-white/10 blur-[100px]" />
        </div>

        <div className="relative text-white text-center max-w-sm">
          <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-white/15 backdrop-blur-md mx-auto mb-10 shadow-2xl ring-1 ring-white/20">
            <Star className="h-10 w-10 text-white fill-white" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight mb-6 leading-tight">
            Turn your audience
            <br />
            into income
          </h2>
          <p className="text-white/70 text-lg mb-12">
            Connect with leading brands, set your own rates, and get paid for
            what you love doing.
          </p>

          <div className="space-y-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50 ml-1">
              Connect your socials later
            </p>
            <div className="grid gap-4">
              {[
                {
                  name: "Instagram",
                  icon: Camera,
                  desc: "Reels, posts & stories",
                  cardClass:
                    "bg-linear-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] border-transparent",
                  iconClass: "bg-white/20",
                },
                {
                  name: "YouTube",
                  icon: YouTubeBrandIcon,
                  desc: "Videos & Shorts",
                  cardClass: "bg-[#ff0000] border-transparent",
                  iconClass: "bg-white/20",
                },
                {
                  name: "Facebook",
                  icon: FacebookBrandIcon,
                  desc: "Pages & Audience",
                  cardClass: "bg-[#1877F2] border-transparent",
                  iconClass: "bg-white/20",
                },
              ].map(({ name, icon: Icon, desc, cardClass, iconClass }) => (
                <div
                  key={name}
                  className={`group flex items-center gap-4 rounded-3xl border p-5 backdrop-blur-lg transition-all hover:translate-x-2 ${cardClass}`}
                >
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${iconClass}`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-white">{name}</p>
                    <p className="text-xs text-white/90">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 relative">
        <div className="w-full max-w-md space-y-10">
          <Link href="/" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors lg:justify-start justify-center">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <Link
            href="/"
            className="flex items-center justify-center lg:justify-start gap-2 transition-transform hover:scale-105 active:scale-95"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold gradient-text text-2xl tracking-tight">
              InfluenceHub
            </span>
          </Link>

          <div className="rounded-[2.5rem] border border-border/60 bg-card/60 p-10 shadow-2xl backdrop-blur-xl transition-all hover:border-primary/20">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Star className="h-4 w-4 text-primary fill-primary" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  Creator Onboarding
                </span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">
                Join as a creator
              </h1>
              <p className="text-muted-foreground text-base">
                Create your account to unlock brand opportunities.
              </p>
            </div>

            <form className="space-y-6" onSubmit={onSubmit}>
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1"
                >
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="priya@gmail.com"
                  className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1"
                >
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50 pr-12"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isSubmitting}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {error ? (
                <div className="text-sm font-bold text-destructive bg-destructive/5 p-3 rounded-lg border border-destructive/10 animate-in fade-in zoom-in">
                  ⚠️ {error}
                </div>
              ) : null}

              <Button
                type="submit"
                disabled={!canSubmit}
                className="w-full h-12 gradient-brand border-0 text-white font-bold text-base rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 active:scale-95 transition-all mt-4"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "Create Account"
                )}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </form>

            <div className="mt-8 text-center bg-muted/20 p-4 rounded-2xl">
              <p className="text-xs text-muted-foreground leading-relaxed">
                By signing up you agree to our{" "}
                <Link
                  href="/support/terms"
                  className="text-primary hover:underline font-bold"
                >
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="/support/privacy"
                  className="text-primary hover:underline font-bold"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>

            <div className="mt-10 text-center">
              <p className="text-sm text-muted-foreground font-medium">
                Already have an account?{" "}
                <Link
                  href="/auth/influencer/login"
                  className="text-primary font-bold hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
