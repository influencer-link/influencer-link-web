"use client";

import Link from "next/link";
import { Zap, Mail, ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  resendInfluencerOtpAction,
  verifyInfluencerOtpAction,
} from "@/actions/influencer-actions";
import { clearPendingEmail, getPendingEmail, setAuthToken } from "@/lib/auth";

export default function InfluencerVerifyEmailPage() {
  const router = useRouter();
  const [email] = useState(getPendingEmail());
  const [otp, setOtp] = useState("");
  const [resent, setResent] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [nextRoute, setNextRoute] = useState("/influencer/dashboard");
  const [error, setError] = useState<string | null>(null);
  const canVerify = otp.trim().length === 6 && !isVerifying && !isResending;
  const canResend = Boolean(email) && !isVerifying && !isResending;

  const handleResend = async () => {
    if (!email) {
      setError("No pending email found. Please register again.");
      return;
    }
    try {
      setIsResending(true);
      setError(null);
      await resendInfluencerOtpAction({ email });
      setResent("Code resent!");
    } catch (resendError) {
      setResent("");
      setError(
        resendError instanceof Error
          ? resendError.message
          : "Could not resend code.",
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = async () => {
    if (!email) {
      setError("No pending email found. Please register again.");
      return;
    }
    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const data = await verifyInfluencerOtpAction({ email, otp: otp.trim() });

      if (data.token) {
        setAuthToken("influencer", data.token);
      }
      clearPendingEmail();
      setIsVerifying(false);
      setIsSuccess(true);
      const resolvedNextRoute = data.onboarding?.canAccessDashboard
        ? "/influencer/dashboard"
        : "/influencer/onboarding";
      setNextRoute(resolvedNextRoute);
      setTimeout(() => {
        router.push(resolvedNextRoute);
      }, 600);
    } catch (verifyError) {
      setIsVerifying(false);
      setError(
        verifyError instanceof Error ? verifyError.message : "Verification failed.",
      );
    }
  };

  return (
    <div className="app-bg min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-primary/8 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8 scale-in duration-700">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold gradient-text text-lg">InfluenceHub</span>
        </Link>

        <div className="surface-elevated rounded-3xl p-8 text-center shadow-2xl shadow-primary/10 animate-in fade-in slide-in-from-bottom-8 duration-700">
          {!isSuccess ? (
            <>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Mail className="h-8 w-8 text-primary" />
              </div>

              <h1 className="text-2xl font-bold mb-2">Verify your email</h1>
              <p className="text-sm text-muted-foreground mb-2">We&apos;ve sent a 6-digit code to</p>
              <p className="text-sm font-semibold text-foreground mb-8">
                {email || "No email found"}
              </p>

              <div className="flex justify-center mb-6">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup className="gap-3">
                    <InputOTPSlot index={0} className="h-12 w-12 rounded-xl border-border text-lg font-bold bg-muted/30" />
                    <InputOTPSlot index={1} className="h-12 w-12 rounded-xl border-border text-lg font-bold bg-muted/30" />
                    <InputOTPSlot index={2} className="h-12 w-12 rounded-xl border-border text-lg font-bold bg-muted/30" />
                    <InputOTPSlot index={3} className="h-12 w-12 rounded-xl border-border text-lg font-bold bg-muted/30" />
                    <InputOTPSlot index={4} className="h-12 w-12 rounded-xl border-border text-lg font-bold bg-muted/30" />
                    <InputOTPSlot index={5} className="h-12 w-12 rounded-xl border-border text-lg font-bold bg-muted/30" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <Button
                className="w-full gradient-brand border-0 text-white font-bold h-12 rounded-xl mb-4 transition-all hover:scale-[1.02] active:scale-[0.98]"
                disabled={!canVerify}
                onClick={handleVerify}
              >
                {isVerifying ? (
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <>Verify & Continue <ArrowRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>

              <button
                onClick={handleResend}
                disabled={!canResend}
                className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isResending ? "animate-spin" : ""}`}
                />
                {isResending ? "Resending..." : resent || "Resend code"}
              </button>
              {error ? <p className="mt-3 text-sm font-medium text-destructive">{error}</p> : null}
            </>
          ) : (
            <div className="py-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
                <div className="h-10 w-10 text-green-500">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-2">Email Verified!</h2>
              <p className="text-muted-foreground text-sm mb-8">
                Great! Taking you to your dashboard.
              </p>
              <Link href={nextRoute}>
                <Button className="w-full gradient-brand border-0 text-white font-bold h-12 rounded-xl">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
