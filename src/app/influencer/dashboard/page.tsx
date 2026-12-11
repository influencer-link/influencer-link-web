"use client";

import Link from "next/link";
import {
  Handshake,
  Loader2,
  Plus,
  Wallet,
  CameraIcon,
  ArrowRight,
  CircleCheck,
} from "lucide-react";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { formatFollowerCount } from "@/lib/influencer-api";
import RequestState from "@/components/influencehub/RequestState";
import type { SocialOverviewYouTubeDetail } from "@/lib/social";

function greeting(name: string) {
  const h = new Date().getHours();
  if (h < 12) return `Good morning, ${name}`;
  if (h < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

export default function InfluencerHomePage() {
  const { dashboard, social, loading, error, refresh } = useInfluencerSession();

  if ((loading && !dashboard) || (error && !dashboard)) {
    return (
      <RequestState
        loading={loading && !dashboard}
        error={error && !dashboard ? error : null}
        onRetry={() => void refresh()}
        loadingLabel="Loading your space…"
      />
    );
  }

  const profile = dashboard?.profile;
  const firstName = profile?.displayName?.split(/\s+/)[0] ?? "Creator";
  const completionPct = dashboard?.onboarding?.profileCompletionPercent ?? 0;
  const connectedProviders = (social?.providers ?? []).filter(
    (p) => p.status === "CONNECTED",
  );
  const connectedYouTube = connectedProviders.find(
    (p) => p.platform === "YOUTUBE",
  );
  const youtubeDetail = (connectedYouTube?.detail ??
    null) as SocialOverviewYouTubeDetail | null;

  // Prefer canonical profile metric, then fall back to fresh synced YouTube performance.
  const erSubs = youtubeDetail?.performance?.engagementRateBySubscribers;
  const erViews = youtubeDetail?.performance?.engagementRateByViews;

  // Prefer canonical profile metric. Fall back to subs-based if > 0, else views-based if > 0, else just take what we have.
  const engagementRate =
    profile?.avgEngagementRate ??
    (erSubs && erSubs > 0 ? erSubs : (erViews && erViews > 0 ? erViews : (erSubs ?? erViews ?? null)));

  const engagementDisplay =
    engagementRate == null
      ? "Not synced"
      : engagementRate <= 0
        ? "0%"
        : `${engagementRate.toFixed(1)}%`;

  // Backend may return 0 as an "unknown yet" placeholder; keep this pending-friendly.
  const trustScore = profile?.fakeFollowerScore;
  const trustScoreDisplay =
    trustScore != null && trustScore > 0 ? String(trustScore) : "Pending";

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
          <div className="space-y-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {greeting(firstName)}
            </h1>
            <p className="text-base text-muted-foreground">
              Your profile is{" "}
              <span className="font-bold text-foreground">
                {completionPct}% complete
              </span>
              . Keep building momentum.
            </p>
          </div>
          <div className="flex items-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-2 shadow-sm backdrop-blur-md">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-semibold">
                {connectedProviders.length} connected platform
                {connectedProviders.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </div>

        {/* Hero Strong Section */}
        <div className="group relative overflow-hidden rounded-[2.5rem] bg-foreground text-background shadow-2xl transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:hover:shadow-[0_20px_50px_rgba(255,255,255,0.05)]">
          <div className="absolute -top-32 -left-32 h-[400px] w-[400px] rounded-full bg-primary/30 blur-[100px] transition-transform duration-700 group-hover:scale-110 mix-blend-screen"></div>
          <div className="absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full bg-accent/30 blur-[100px] transition-transform duration-700 group-hover:scale-110 mix-blend-screen"></div>

          <div className="relative z-10 p-8 md:p-12 lg:p-16">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-background/70">
              Audience snapshot
            </p>
            <h2 className="mb-10 text-2xl font-bold tracking-tight md:text-4xl">
              Total reach overview
            </h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4 xl:gap-12">
              <div className="space-y-1">
                <p className="border-b border-background/10 pb-3 text-xs font-semibold uppercase tracking-widest text-background/70">
                  Total reach
                </p>
                <p className="pt-3 text-2xl md:text-3xl font-bold tracking-tight">
                  {formatFollowerCount(
                    dashboard?.socialSummary.totalFollowers ?? 0,
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <p className="border-b border-background/10 pb-3 text-xs font-semibold uppercase tracking-widest text-background/70">
                  Engagement
                </p>
                <p className="pt-3 text-2xl md:text-3xl font-bold tracking-tight">
                  {engagementDisplay}
                </p>
              </div>
              <div className="space-y-1">
                <p className="border-b border-background/10 pb-3 text-xs font-semibold uppercase tracking-widest text-background/70">
                  Trust score
                </p>
                <p className="pt-3 text-2xl md:text-3xl font-bold tracking-tight">
                  {trustScoreDisplay}
                </p>
              </div>
              <div className="space-y-1">
                <p className="border-b border-background/10 pb-3 text-xs font-semibold uppercase tracking-widest text-background/70">
                  Platforms
                </p>
                <p className="pt-3 text-2xl md:text-3xl font-bold tracking-tight">
                  {connectedProviders.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="grid gap-8 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Quick actions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Important updates and daily actions from one place.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
              <Link
                href="/influencer/profile"
                className="group relative overflow-hidden rounded-[2rem] border border-border/50 bg-card p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
              >
                <div className="absolute right-6 top-6 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Plus className="h-7 w-7" />
                </div>
                <p className="text-lg font-bold tracking-tight">
                  Edit your profile
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Update bio, photos, and links
                </p>
              </Link>

              <Link
                href="/influencer/deals"
                className="group relative overflow-hidden rounded-[2rem] border border-border/50 bg-card p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
              >
                <div className="absolute right-6 top-6 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Handshake className="h-7 w-7" />
                </div>
                <p className="text-lg font-bold tracking-tight">Browse deals</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Incoming offers and negotiations
                </p>
              </Link>

              <Link
                href="/influencer/social"
                className="group relative overflow-hidden rounded-[2rem] border border-border/50 bg-card p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
              >
                <div className="absolute right-6 top-6 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <CameraIcon className="h-7 w-7" />
                </div>
                <p className="text-lg font-bold tracking-tight">
                  Connect social
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {connectedProviders.length > 0
                    ? `${connectedProviders.length} connected`
                    : "Link Instagram or YouTube"}
                </p>
              </Link>

              <Link
                href="/influencer/wallet"
                className="group relative overflow-hidden rounded-[2rem] border border-border/50 bg-card p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
              >
                <div className="absolute right-6 top-6 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Wallet className="h-7 w-7" />
                </div>
                <p className="text-lg font-bold tracking-tight">Wallet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Track payouts and earnings
                </p>
              </Link>
            </div>
          </div>

          <div className="flex h-full flex-col">
            <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-[2.5rem] border border-border/60 bg-gradient-to-b from-card/90 to-muted/20 p-8 shadow-xl backdrop-blur-xl transition-colors hover:border-primary/30">
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/10 blur-[50px]"></div>
              <h2 className="mb-2 text-2xl font-bold tracking-tight">
                What to do next
              </h2>
              <p className="mb-8 text-sm text-muted-foreground">
                Improve discoverability and close deals faster.
              </p>

              <div className="space-y-6 rounded-3xl border border-border/40 bg-background/50 p-6 backdrop-blur-sm">
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 rounded-full bg-primary/10 p-1.5 text-primary">
                    <CircleCheck className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold">Complete profile</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Add portfolio links and tighten your creator positioning.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-muted-foreground">
                      Profile strength
                    </span>
                    <span className="font-black">{completionPct}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted/60 shadow-inner">
                    <div
                      className="gradient-brand h-full transition-all duration-1000 ease-out"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>

                <Link
                  href="/influencer/profile"
                  className="group mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-foreground h-11 text-sm font-bold text-background shadow-md transition-all hover:bg-foreground/90 active:scale-95"
                >
                  Improve profile now{" "}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Snapshot details
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Metrics brands ask for before approving a campaign.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur transition-colors hover:bg-card">
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-primary/5 blur-2xl"></div>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Onboarding
              </p>
              <p className="text-xl md:text-2xl font-bold tracking-tight">
                {completionPct}%
              </p>
            </div>
            <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur transition-colors hover:bg-card">
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-primary/5 blur-2xl"></div>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Primary language
              </p>
              <p className="text-xl md:text-2xl font-bold tracking-tight">
                {profile?.primaryLanguage || "Not set"}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur transition-colors hover:bg-card">
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-primary/5 blur-2xl"></div>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Categories
              </p>
              <p className="text-xl md:text-2xl font-bold tracking-tight">
                {profile?.categories?.length ?? 0}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/60 p-6 shadow-sm backdrop-blur transition-colors hover:bg-card">
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-primary/5 blur-2xl"></div>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Portfolio items
              </p>
              <p className="text-xl md:text-2xl font-bold tracking-tight">
                {dashboard?.portfolio?.length ?? 0}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
