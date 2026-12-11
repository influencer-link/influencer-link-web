"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Users, Eye, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { getInfluencerMetricsAction } from "@/actions/influencer-actions";
import { toast } from "sonner";

type MetricsData = {
  youtubeMetrics?: {
    subscribers?: number;
    totalViews?: number;
    avgEngagementRate?: number;
    estimatedMonthlyEarnings?: number;
  };
  metaMetrics?: {
    followers?: number;
    avgEngagementRate?: number;
  };
  lastSync?: string;
};

export default function InfluencerMetricsPage() {
  const { dashboard, loading: sessionLoading } = useInfluencerSession();
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = async () => {
    setMetricsLoading(true);
    try {
      const data = await getInfluencerMetricsAction();
      setMetrics(data as MetricsData);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load metrics");
      toast.error("Could not load your metrics. Make sure your social accounts are connected.");
    } finally {
      setMetricsLoading(false);
    }
  };

  useEffect(() => {
    void loadMetrics();
  }, []);

  const yt = metrics?.youtubeMetrics;
  const meta = metrics?.metaMetrics;

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-accent shadow-lg shadow-primary/20 rotate-3 transition-transform hover:rotate-6">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight mb-2">
                Your metrics
              </h1>
              <p className="text-base text-muted-foreground">
                Track your engagement and reach across platforms
              </p>
            </div>
          </div>
          <Button
            onClick={loadMetrics}
            variant="outline"
            disabled={metricsLoading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${metricsLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {metricsLoading && !metrics && (
          <div className="flex justify-center flex-col items-center py-20 space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              Loading your metrics...
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-destructive/10 text-destructive p-5 font-semibold text-sm border border-destructive/20 animate-in fade-in zoom-in duration-300">
            {error}
          </div>
        )}

        {!metricsLoading && !yt && !meta && !error && (
          <div className="rounded-[3rem] border-2 border-dashed border-border/50 bg-muted/10 p-20 text-center shadow-inner relative overflow-hidden">
            <div className="absolute inset-0 bg-linear-to-b from-transparent to-muted/10 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-card shadow-lg border border-border/60">
                <Eye className="h-10 w-10 text-muted-foreground/40" />
              </div>
              <h3 className="text-xl font-bold tracking-tight">No metrics yet</h3>
              <p className="mt-2 text-muted-foreground max-w-xs mx-auto">
                Connect your YouTube and Instagram/Meta accounts in social settings to see your engagement and reach metrics here.
              </p>
            </div>
          </div>
        )}

        {/* YouTube Metrics */}
        {yt && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">YouTube</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-red-500/30">
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-red-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Subscribers
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl md:text-3xl font-bold tracking-tight">
                    {(yt.subscribers ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Users className="h-5 w-5" />
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-red-500/30">
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-red-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Total views
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl md:text-3xl font-bold tracking-tight">
                    {(yt.totalViews ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Eye className="h-5 w-5" />
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-orange-500/30">
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-orange-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Engagement rate
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl md:text-3xl font-bold tracking-tight">
                    {(yt.avgEngagementRate ?? 0).toFixed(2)}%
                  </p>
                </div>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-green-500/30">
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-green-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Est. monthly earnings
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-black text-muted-foreground">₹</span>
                  <p className="text-2xl md:text-3xl font-bold tracking-tight">
                    {(yt.estimatedMonthlyEarnings ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-500">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Meta/Instagram Metrics */}
        {meta && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">Instagram / Meta</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-pink-500/30">
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-pink-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Followers
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl md:text-3xl font-bold tracking-tight">
                    {(meta.followers ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-500">
                  <Users className="h-5 w-5" />
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-xl hover:border-pink-500/30">
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-pink-500/10 blur-[50px] group-hover:scale-150 transition-transform duration-700"></div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Engagement rate
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl md:text-3xl font-bold tracking-tight">
                    {(meta.avgEngagementRate ?? 0).toFixed(2)}%
                  </p>
                </div>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-500">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Last Sync */}
        {metrics?.lastSync && (
          <div className="relative overflow-hidden rounded-[2.5rem] border border-border/60 bg-card/60 p-6 md:p-8 shadow-sm backdrop-blur-md">
            <div className="absolute -bottom-6 -right-6 h-32 w-32 rounded-full bg-primary/5 blur-3xl"></div>
            <p className="text-sm text-muted-foreground">
              Last synced:{" "}
              <span className="font-bold text-foreground">
                {new Date(metrics.lastSync).toLocaleString()}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
