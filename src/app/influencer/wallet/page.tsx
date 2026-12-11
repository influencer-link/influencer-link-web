"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, TrendingUp, Clock, IndianRupee, Loader2 } from "lucide-react";
import { useInfluencerSession } from "@/contexts/influencer-session";
import {
  getInfluencerWalletAction,
  type WalletSummaryResponse,
} from "@/actions/influencer-actions";

export default function InfluencerWalletPage() {
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("UPI");
  const { dashboard, loading } = useInfluencerSession();
  const completion = dashboard?.onboarding.profileCompletionPercent ?? 0;
  const [wallet, setWallet] = useState<WalletSummaryResponse | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await getInfluencerWalletAction();
        setWallet(data);
      } catch (e) {
        setWalletError(
          e instanceof Error ? e.message : "Failed to load wallet.",
        );
      }
    })();
  }, []);

  const available = wallet?.summary.availableBalanceInr ?? 0;
  const escrow = wallet?.summary.escrowBalanceInr ?? 0;
  const earned = wallet?.summary.totalEarnedInr ?? 0;
  const readinessSignals = wallet?.readinessSignals;

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-accent shadow-lg shadow-primary/20 rotate-3 transition-transform hover:rotate-6">
              <Wallet className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight mb-2">
                Wallet & earnings
              </h1>
              <p className="text-base text-muted-foreground">
                Track your earnings and request payouts
              </p>
            </div>
          </div>
        </div>

        {loading && !dashboard && (
          <div className="flex justify-center flex-col items-center py-20 space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              Syncing financial data...
            </p>
          </div>
        )}

        <div className="relative overflow-hidden rounded-[2.5rem] border border-border/60 bg-card/60 p-6 md:p-8 shadow-sm backdrop-blur-md transition-all hover:bg-card">
          <div className="absolute -bottom-6 -right-6 h-32 w-32 rounded-full bg-primary/5 blur-3xl"></div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {wallet?.reason ??
              "Wallet, escrow, and payouts are not implemented in the API yet."}{" "}
            Your onboarding profile is{" "}
            <span className="font-bold text-foreground">{completion}%</span>{" "}
            complete—finish your profile so you are ready when payments go live.
          </p>
        </div>

        {readinessSignals ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[2rem] border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Rates added
              </p>
              <p className="mt-3 text-2xl font-black">
                {readinessSignals.ratesCount ?? 0}
              </p>
            </div>
            <div className="rounded-[2rem] border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Portfolio items
              </p>
              <p className="mt-3 text-2xl font-black">
                {readinessSignals.portfolioCount ?? 0}
              </p>
            </div>
            <div className="rounded-[2rem] border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Social accounts
              </p>
              <p className="mt-3 text-2xl font-black">
                {readinessSignals.connectedSocialAccounts ?? 0}
              </p>
            </div>
          </div>
        ) : null}

        {walletError && (
          <div className="rounded-2xl bg-destructive/10 text-destructive p-5 font-semibold text-sm border border-destructive/20 animate-in fade-in zoom-in duration-300">
            {walletError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
          <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-primary/30">
            <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-primary/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Available balance
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-muted-foreground">
                ₹
              </span>
              <p className="text-2xl md:text-3xl font-bold tracking-tight">
                {available.toLocaleString()}
              </p>
            </div>
            <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Wallet className="h-5 w-5" />
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-accent/30">
            <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-accent/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              In escrow
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-muted-foreground">
                ₹
              </span>
              <p className="text-2xl md:text-3xl font-bold tracking-tight">
                {escrow.toLocaleString()}
              </p>
            </div>
            <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Clock className="h-5 w-5" />
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-emerald-500/30">
            <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Total earned
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-muted-foreground">
                ₹
              </span>
              <p className="text-2xl md:text-3xl font-bold tracking-tight">
                {earned.toLocaleString()}
              </p>
            </div>
            <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">
              Transaction history
            </h2>
            {wallet?.ledger?.length ? (
              <div className="space-y-4">
                {wallet.ledger.map((entry, index) => (
                  <div
                    key={entry.id ?? `${entry.type ?? "ledger"}-${index}`}
                    className="rounded-[2rem] border border-border/50 bg-card/60 p-5 shadow-sm backdrop-blur"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-bold">
                          {entry.description || entry.type || "Wallet activity"}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {entry.createdAt
                            ? new Date(entry.createdAt).toLocaleString(undefined, {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : "Date unavailable"}
                        </p>
                      </div>
                      <p className="text-lg font-black">
                        ₹{(entry.amountInr ?? 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[3rem] border-2 border-dashed border-border/50 bg-muted/10 p-20 text-center shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-b from-transparent to-muted/10 pointer-events-none"></div>
                <div className="relative z-10 flex flex-col items-center">
                  <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-card shadow-lg border border-border/60">
                    <Clock className="h-10 w-10 text-muted-foreground/40" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">No transactions yet.</h3>
                  <p className="mt-2 text-muted-foreground max-w-xs mx-auto">
                    Your financial ledger will populate as soon as deals are
                    active and payments are processed.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">
              Request payout
            </h2>
            <div className="relative overflow-hidden rounded-[2.5rem] border border-border/60 bg-linear-to-b from-card/80 to-muted/20 p-8 shadow-xl backdrop-blur-xl transition-all hover:border-primary/30">
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl"></div>

              <div className="space-y-8 relative z-10">
                <div className="rounded-[2rem] bg-linear-to-br from-primary/10 to-primary/5 border border-primary/20 p-8 text-center backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-primary mb-2">
                    Available for payout
                  </p>
                  <div className="flex items-baseline justify-center gap-2">
                    <p className="text-5xl font-black tracking-tighter text-primary">
                      ₹{available.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                      Payout amount
                    </Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={payoutAmount}
                        onChange={(e) => setPayoutAmount(e.target.value)}
                        className="rounded-2xl h-14 pl-10 bg-background/50 border-border/60 text-lg font-bold shadow-inner"
                        disabled={!wallet?.walletEnabled}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                      Payout method
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      {["UPI", "Bank Transfer"].map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPayoutMethod(method)}
                          disabled={!wallet?.walletEnabled}
                          className={`h-12 rounded-xl border text-sm font-bold transition-all ${
                            payoutMethod === method
                              ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                              : "border-border/60 bg-background/50 text-muted-foreground hover:bg-muted/30"
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/10 transition-all hover:-translate-y-1 active:scale-95"
                  disabled={!wallet?.walletEnabled}
                >
                  Request payout (soon)
                </Button>

                <p className="text-[11px] text-muted-foreground text-center font-medium leading-normal bg-muted/30 p-4 rounded-2xl border border-border/40">
                  Payout workflows will activate once the wallet service is
                  connected. We&apos;ll notify you!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
