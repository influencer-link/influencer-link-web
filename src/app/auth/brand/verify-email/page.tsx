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
import { resendBrandOtpAction, verifyBrandEmailAction } from "@/actions/brand-actions";
import { clearPendingEmail, getPendingEmail, setAuthToken } from "@/lib/auth";

export default function BrandVerifyEmailPage() {
  const router = useRouter();
  const [email] = useState(getPendingEmail());
  const [otp, setOtp] = useState("");
  const [resent, setResent] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    if (!email) {
      setError("No pending email. Register again.");
      return;
    }
    try {
      setIsResending(true);
      setError(null);
      await resendBrandOtpAction({ email });
      setResent("Code resent!");
    } catch (e) {
      setResent("");
      setError(e instanceof Error ? e.message : "Could not resend.");
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = async () => {
    if (!email) {
      setError("No pending email. Register again.");
      return;
    }
    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setIsVerifying(true);
    setError(null);
    try {
      const data = await verifyBrandEmailAction({ email, otp: otp.trim() });
      if (data.token) setAuthToken("brand", data.token);
      clearPendingEmail();
      setIsSuccess(true);
      setTimeout(() => router.push("/brand/dashboard"), 600);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-12">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-primary/6 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="gradient-text text-lg font-bold">InfluenceHub</span>
        </Link>

        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-2xl">
          {!isSuccess ? (
            <>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Mail className="h-8 w-8 text-primary" />
              </div>
              <h1 className="mb-2 text-2xl font-bold">Verify your email</h1>
              <p className="mb-2 text-sm text-muted-foreground">We&apos;ve sent a 6-digit code to</p>
              <p className="mb-8 text-sm font-semibold">{email || "—"}</p>

              <div className="mb-6 flex justify-center">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup className="gap-3">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot
                        key={i}
                        index={i}
                        className="h-12 w-12 rounded-xl border-border bg-muted/30 text-lg font-bold"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {error ? (
                <p className="mb-4 text-sm text-destructive">{error}</p>
              ) : null}
              {resent ? <p className="mb-4 text-sm text-emerald-600">{resent}</p> : null}

              <Button
                className="mb-4 h-12 w-full rounded-xl gradient-brand border-0 font-bold text-white"
                disabled={otp.length < 6 || isVerifying || isResending}
                onClick={() => void handleVerify()}
              >
                {isVerifying ? "Verifying…" : "Verify & continue"}{" "}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={isResending || isVerifying}
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" /> Resend code
              </button>
            </>
          ) : (
            <p className="font-semibold text-emerald-600">You&apos;re in! Redirecting…</p>
          )}
        </div>
      </div>
    </div>
  );
}
