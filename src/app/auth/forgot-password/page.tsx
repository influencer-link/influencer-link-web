"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail, RefreshCw, Zap, Key, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { brandForgotPasswordAction, brandResetPasswordAction } from "@/actions/brand-actions";
import { influencerForgotPasswordAction, influencerResetPasswordAction } from "@/actions/influencer-actions";

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get("role") === "influencer" ? "influencer" : "brand";

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [step, setStep] = useState<"request" | "verify" | "success">("request");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = role === "brand" 
        ? await brandForgotPasswordAction({ email: email.trim().toLowerCase() })
        : await influencerForgotPasswordAction({ email: email.trim().toLowerCase() });
      
      if (res.data?.debugOtp) {
        setDebugOtp(res.data.debugOtp);
      }
      setStep("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const body = { email: email.trim().toLowerCase(), otp: otp.trim(), newPassword };
      role === "brand" 
        ? await brandResetPasswordAction(body)
        : await influencerResetPasswordAction(body);
      
      setStep("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-brand-violet/10 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-brand-pink/10 rounded-full blur-[120px] -z-10" />

      <Link href="/" className="flex items-center justify-center gap-2 mb-8 scale-in duration-700">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="text-xl font-bold gradient-text">InfluenceHub</span>
      </Link>

      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
        {step === "request" && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2">Password Recovery</h1>
              <p className="text-sm text-muted-foreground">
                Enter your {role} email and we&apos;ll send you a code to reset your password.
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleRequestOtp}>
              {error && (
                <p className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive animate-in fade-in zoom-in-95">
                  {error}
                </p>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl pl-10 h-12 bg-muted/30 focus:ring-primary/20"
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit"
                className="w-full gradient-brand border-0 text-white font-bold h-12 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                disabled={!email || isLoading}
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <>Send Reset Code <ArrowRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>

              <div className="text-center">
                <Link 
                  href={role === "brand" ? "/auth/brand/login" : "/auth/influencer/login"} 
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline font-medium"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Login
                </Link>
              </div>
            </form>
          </>
        )}

        {step === "verify" && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2">Verify Identity</h1>
              <p className="text-sm text-muted-foreground">
                We sent a 6-digit code to <span className="font-semibold text-foreground">{email}</span>.
              </p>
              {debugOtp && (
                <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-xl">
                  <p className="text-xs font-mono text-primary font-bold">Debug OTP: {debugOtp}</p>
                </div>
              )}
            </div>

            <form className="space-y-5" onSubmit={handleResetPassword}>
              {error && (
                <p className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}
              <div className="space-y-2">
                <Label htmlFor="otp">Reset Code</Label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="otp"
                    type="text"
                    placeholder="123456"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    className="rounded-xl pl-10 h-12 bg-muted/30 tracking-[0.5em] font-mono text-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="rounded-xl h-12 bg-muted/30 pr-10"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit"
                className="w-full gradient-brand border-0 text-white font-bold h-12 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                disabled={otp.length < 6 || newPassword.length < 8 || isLoading}
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <>Reset Password <ArrowRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>

              <div className="text-center">
                <button 
                  type="button"
                  onClick={() => setStep("request")}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  Use a different email
                </button>
              </div>
            </form>
          </>
        )}

        {step === "success" && (
          <div className="text-center py-4 animate-in fade-in zoom-in-95 duration-500">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
              <CheckCircle2 className="h-10 w-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Password Updated</h2>
            <p className="text-muted-foreground text-sm mb-8">
              Your password has been reset successfully. You can now sign in with your new credentials.
            </p>
            <Link href={role === "brand" ? "/auth/brand/login" : "/auth/influencer/login"}>
              <Button className="w-full gradient-brand border-0 text-white font-bold h-12 rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all">
                Sign In Now
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <ForgotPasswordContent />
    </Suspense>
  );
}
