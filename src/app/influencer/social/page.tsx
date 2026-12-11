"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Users,
  MonitorPlay,
  Link2,
  Calendar,
  PlayCircle,
  ThumbsUp,
  MessageSquare,
  Activity,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Eye,
  TrendingUp,
  Unlink,
  Download,
  Filter,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useInfluencerSession } from "@/contexts/influencer-session";
import {
  disconnectSocialAccountAction,
  downloadYouTubeAnalyticsExportAction,
  getYouTubeDetailedAnalyticsAction,
  refreshSocialOverviewAction,
  startMetaConnectAction,
  startYouTubeConnectAction,
  type YouTubeDetailedAnalyticsResponse,
} from "@/actions/social-actions";
import { formatFollowerCount } from "@/lib/influencer-api";
import type {
  SocialOverviewMetaDetail,
  SocialOverviewYouTubeDetail,
} from "@/lib/social";
import {
  FacebookBrandIcon,
  SocialPlatformIcon,
  YouTubeBrandIcon,
} from "@/components/icons/social-brand-icons";

type YouTubeVideoItem = {
  id?: string;
  title?: string | null;
  videoUrl?: string;
  thumbnailUrl?: string | null;
  publishedAt?: string | null;
  viewCount?: string | number | null;
  likeCount?: string | number | null;
  commentCount?: string | number | null;
  description?: string | null;
  format?: "SHORTS" | "LONG_VIDEO";
  durationSeconds?: number | null;
  definition?: string | null;
};

function formatVideoDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

const CHART_PALETTE = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#8b5cf6",
  "#f97316",
  "#14b8a6",
];

const platformLabel = (platform: string) => {
  switch (platform) {
    case "FACEBOOK":
      return "Facebook";
    case "INSTAGRAM":
      return "Instagram";
    case "YOUTUBE":
      return "YouTube";
    default:
      return platform;
  }
};

// Custom Tooltip for Recharts to make it match the premium UI
const CustomChartTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-border/50 bg-background/95 p-3 shadow-xl backdrop-blur-md">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="text-sm font-semibold text-foreground">
          {payload[0].name === "views"
            ? `${formatFollowerCount(Number(payload[0].value))} views`
            : `${Number(payload[0].value).toFixed(1)}%`}
        </p>
      </div>
    );
  }
  return null;
};

export default function InfluencerSocialPage() {
  const { social, loading, refresh } = useInfluencerSession();
  const [busyPlatform, setBusyPlatform] = useState<string | null>(null);
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const connectedCount = useMemo(
    () =>
      (social?.providers ?? []).filter((item) => item.status === "CONNECTED")
        .length,
    [social],
  );

  const totalFollowers = useMemo(
    () =>
      (social?.providers ?? []).reduce(
        (sum, item) => sum + (item.followersCount ?? 0),
        0,
      ),
    [social],
  );

  const isYouTubeConnected = useMemo(
    () =>
      (social?.providers ?? []).some(
        (item) => item.platform === "YOUTUBE" && item.status === "CONNECTED",
      ),
    [social],
  );

const isFacebookConnected = (social?.providers ?? []).some(
  (item) => item.platform === "FACEBOOK" && item.status === "CONNECTED"
);

const isInstagramConnected = (social?.providers ?? []).some(
  (item) => item.platform === "INSTAGRAM" && item.status === "CONNECTED"
);

const isMetaConnected = isFacebookConnected || isInstagramConnected;

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const defaultStartIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 27);
    return d.toISOString().slice(0, 10);
  }, []);

  const [ytStartDate, setYtStartDate] = useState(defaultStartIso);
  const [ytEndDate, setYtEndDate] = useState(todayIso);
  const [ytCountryFilter, setYtCountryFilter] = useState<string>("");
  const [ytTrafficFilter, setYtTrafficFilter] = useState<string>("");
  const [ytDetailed, setYtDetailed] =
    useState<YouTubeDetailedAnalyticsResponse | null>(null);
  const [ytDetailedLoading, setYtDetailedLoading] = useState(false);
  const [ytExporting, setYtExporting] = useState<"csv" | "json" | null>(null);

  const loadYouTubeDetailed = async (overrides?: {
    startDate?: string;
    endDate?: string;
    country?: string;
    trafficSource?: string;
  }) => {
    setYtDetailedLoading(true);
    setError(null);
    try {
      const startDate = overrides?.startDate ?? ytStartDate;
      const endDate = overrides?.endDate ?? ytEndDate;
      const country = overrides?.country ?? ytCountryFilter;
      const trafficSource = overrides?.trafficSource ?? ytTrafficFilter;
      const data = await getYouTubeDetailedAnalyticsAction({
        startDate,
        endDate,
        ...(country ? { country } : {}),
        ...(trafficSource ? { trafficSource } : {}),
      });
      setYtDetailed(data);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Failed to load granular YouTube analytics.",
      );
    } finally {
      setYtDetailedLoading(false);
    }
  };

  const applyYtPreset = (days: number | "lifetime") => {
    const end = new Date().toISOString().slice(0, 10);
    let start = "2018-01-01";
    if (typeof days === "number") {
      const d = new Date();
      d.setDate(d.getDate() - (days - 1));
      start = d.toISOString().slice(0, 10);
    }
    setYtStartDate(start);
    setYtEndDate(end);
    void loadYouTubeDetailed({ startDate: start, endDate: end });
  };

  const handleYtExport = async (format: "csv" | "json") => {
    setYtExporting(format);
    setError(null);
    try {
      await downloadYouTubeAnalyticsExportAction({
        format,
        startDate: ytStartDate,
        endDate: ytEndDate,
        ...(ytCountryFilter ? { country: ytCountryFilter } : {}),
        ...(ytTrafficFilter ? { trafficSource: ytTrafficFilter } : {}),
      });
    } catch (e) {
      setError(
        e instanceof Error ? e.message : `Failed to export ${format.toUpperCase()}.`,
      );
    } finally {
      setYtExporting(null);
    }
  };

  const handleRefresh = async () => {
    setError(null);
    setMessage(null);
    setRefreshing(true);
    try {
      await refreshSocialOverviewAction();
      await refresh();
      setMessage("Social data successfully refreshed.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to refresh social data.",
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleConnect = async (platform: "META" | "YOUTUBE") => {
    setConnectingPlatform(platform);
    setError(null);
    setMessage(null);
    try {
      const response =
        platform === "YOUTUBE"
          ? await startYouTubeConnectAction("web", "/influencer/social")
          : await startMetaConnectAction("web", "/influencer/social");

      if (!response?.authUrl) {
        throw new Error(
          `Could not start ${platformLabel(platform)} connection.`,
        );
      }

      window.location.href = response.authUrl;
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : `Failed to start ${platformLabel(platform)} connection.`,
      );
      setConnectingPlatform(null);
    }
  };

  const handleDisconnect = async (platform: "FACEBOOK" | "YOUTUBE" | "INSTAGRAM") => {
    setBusyPlatform(platform);
    setError(null);
    setMessage(null);
    try {
      await disconnectSocialAccountAction(platform);
      await refresh();
      setMessage(`${platformLabel(platform)} disconnected.`);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : `Failed to disconnect ${platformLabel(platform)}.`,
      );
    } finally {
      setBusyPlatform(null);
    }
  };

  if (loading || !social) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20"></div>
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <p className="text-sm font-medium text-muted-foreground animate-pulse">
          Loading social analytics...
        </p>
      </div>
    );
  }

  return (
    <div className="ih-page-shell selection:bg-primary/20">
      <div className="ih-content w-full space-y-10 pb-20">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
          <div className="absolute -top-20 -left-20 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] -z-10 opacity-70 pointer-events-none"></div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
              <Activity className="h-3.5 w-3.5" /> Social Overview
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-linear-to-br from-foreground to-foreground/70">
              Connections & Analytics
            </h1>
            <p className="text-base text-muted-foreground max-w-xl">
              Manage your connected accounts, monitor your audience growth, and
              sync your latest engagement stats.
            </p>
          </div>
          <div className="flex items-center">
            <Button
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              variant="outline"
              className="rounded-full shadow-sm hover:shadow-md hover:-translate-y-0.5 px-6 py-5 transition-all bg-background/50 backdrop-blur-md border-border/50"
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Syncing Data..." : "Refresh Stats"}
            </Button>
          </div>
        </div>

        {/* Global Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-3 lg:gap-6 relative z-10">
          <Card className="group relative overflow-hidden rounded-[2rem] border-0 bg-linear-to-b from-card/80 to-card/40 p-8 shadow-sm backdrop-blur-xl ring-1 ring-border/50 transition-all hover:ring-primary/30 hover:shadow-md">
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-primary/5 blur-3xl transition-transform group-hover:scale-150"></div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Connected
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Link2 className="h-5 w-5" />
              </div>
            </div>
            <p className="text-4xl font-black tracking-tight">
              {connectedCount}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Active platforms
            </p>
          </Card>

          <Card className="group relative overflow-hidden rounded-[2rem] border-0 bg-linear-to-b from-card/80 to-card/40 p-8 shadow-sm backdrop-blur-xl ring-1 ring-border/50 transition-all hover:ring-primary/30 hover:shadow-md">
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-blue-500/5 blur-3xl transition-transform group-hover:scale-150"></div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Audience
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="text-4xl font-black tracking-tight">
              {formatFollowerCount(totalFollowers)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Total followers
            </p>
          </Card>

          <Card className="group relative overflow-hidden rounded-[2rem] border-0 bg-linear-to-b from-card/80 to-card/40 p-8 shadow-sm backdrop-blur-xl ring-1 ring-border/50 transition-all hover:ring-primary/30 hover:shadow-md">
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-purple-500/5 blur-3xl transition-transform group-hover:scale-150"></div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Content
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/10 text-purple-500">
                <MonitorPlay className="h-5 w-5" />
              </div>
            </div>
            <p className="text-4xl font-black tracking-tight">
              {(social.providers ?? []).reduce(
                (sum, item) => sum + (item.mediaCount ?? 0),
                0,
              )}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Total media items
            </p>
          </Card>
        </div>

        {/* Connect New Platforms */}
        <Card className="rounded-[2rem] border-0 ring-1 ring-border/50 bg-card/60 p-6 md:p-8 shadow-sm backdrop-blur-xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-md">
              <h2 className="text-xl font-bold tracking-tight">
                Expand Your Reach
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Connect your social accounts to unlock deep analytics, sync your
                latest content, and show brands your true impact.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button
                type="button"
                size="lg"
                onClick={() => void handleConnect("YOUTUBE")}
                disabled={
                  isYouTubeConnected || connectingPlatform === "YOUTUBE"
                }
                className={`rounded-2xl transition-all shadow-md hover:shadow-lg ${
                  isYouTubeConnected
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary"
                    : "bg-[#FF0000] text-white hover:bg-[#FF0000]/90 hover:-translate-y-0.5"
                }`}
              >
                <YouTubeBrandIcon className="w-5 h-5 mr-2" />
                {isYouTubeConnected
                  ? "YouTube Connected"
                  : connectingPlatform === "YOUTUBE"
                    ? "Connecting..."
                    : "Connect YouTube"}
              </Button>
              <Button
                type="button"
                size="lg"
                onClick={() => void handleConnect("META")}
                disabled={isMetaConnected || connectingPlatform === "META"}
                className={`rounded-2xl transition-all shadow-md hover:shadow-lg ${
                  isMetaConnected
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary"
                    : "bg-[#0866FF] text-white hover:bg-[#0866FF]/90 hover:-translate-y-0.5"
                }`}
              >
                <FacebookBrandIcon className="w-5 h-5 mr-2" />
                {isMetaConnected
                  ? "Meta Connected"
                  : connectingPlatform === "META"
                    ? "Connecting..."
                    : "Connect Meta"}
              </Button>
            </div>
          </div>
        </Card>

        {/* Alerts */}
        {error && (
          <div className="flex items-center gap-3 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive p-4 animate-in fade-in slide-in-from-bottom-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p className="text-sm font-semibold">{error}</p>
          </div>
        )}
        {message && (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <p className="text-sm font-semibold">{message}</p>
          </div>
        )}

        {/* Provider Details List */}
        <div className="grid gap-8">
          {social.providers.map((provider) => (
            <Card
              key={provider.platform}
              className="group relative overflow-hidden rounded-[2.5rem] border-0 ring-1 ring-border/50 bg-background/60 shadow-lg backdrop-blur-2xl transition-all hover:ring-primary/40"
            >
              {(() => {
                const isYouTube = provider.platform === "YOUTUBE";

                const isMeta = provider.platform === "FACEBOOK" || provider.platform === "INSTAGRAM";
                const brandColorClass = isYouTube
                  ? "text-[#FF0000]"
                  : isMeta
                    ? "text-[#0866FF]"
                    : "text-primary";

                const youtubeDetail = isYouTube
                  ? (provider.detail as SocialOverviewYouTubeDetail | null)
                  : null;
                  
                const metaDetail = isMeta ? (provider.detail as SocialOverviewMetaDetail | null) : null;
                                  
                const perf = youtubeDetail?.performance;
                const demographics = youtubeDetail?.demographics;
                const contentBreakdown = youtubeDetail?.contentBreakdown;
                const channelAnalytics = youtubeDetail?.channelAnalytics;
                const channelTotalViews = Number(youtubeDetail?.totalViewCount ?? 0);
                const ageGenderBreakdown = Array.isArray(
                  demographics?.ageGenderBreakdown,
                )
                  ? demographics.ageGenderBreakdown
                  : [];
                const topCountries = Array.isArray(demographics?.topCountries)
                  ? demographics.topCountries
                  : [];
                const deviceBreakdown = Array.isArray(demographics?.deviceBreakdown)
                  ? demographics.deviceBreakdown
                  : [];
                const osBreakdown = Array.isArray(
                  demographics?.operatingSystemBreakdown,
                )
                  ? demographics.operatingSystemBreakdown
                  : [];
                const trafficSources = Array.isArray(demographics?.trafficSources)
                  ? demographics.trafficSources
                  : [];
                const subscribedBreakdown = Array.isArray(
                  demographics?.subscribedStatusBreakdown,
                )
                  ? demographics.subscribedStatusBreakdown
                  : [];
                const sharingServices = Array.isArray(demographics?.sharingServices)
                  ? demographics.sharingServices
                  : [];
                const creatorContentTypes = Array.isArray(
                  demographics?.creatorContentTypeBreakdown,
                )
                  ? demographics.creatorContentTypeBreakdown
                  : [];
                const dailyTrend = Array.isArray(demographics?.dailyTrend)
                  ? demographics.dailyTrend
                  : [];
                const latestVideos = Array.isArray(youtubeDetail?.latestVideos)
                  ? (youtubeDetail.latestVideos as YouTubeVideoItem[])
                  : [];
                const ageGenderChartData = ageGenderBreakdown
                  .slice(0, 8)
                  .map((item) => ({
                    label: `${(item.ageGroup ?? "N/A").replace(/^age/i, "")} (${item.gender?.substring(0, 1).toUpperCase() ?? "N/A"})`,
                    value: Number(item.viewerPercentage ?? 0),
                  }));
                const countryChartData = topCountries
                  .slice(0, 8)
                  .map((item) => ({
                    country: item.country ?? "N/A",
                    views: Number(item.views ?? 0),
                  }));
                const trafficChartData = trafficSources
                  .slice(0, 7)
                  .map((item) => ({
                    source: (item.sourceType ?? "OTHER")
                      .replace(/^YT_/, "")
                      .replace(/_/g, " "),
                    views: Number(item.views ?? 0),
                  }));
                const deviceChartData = deviceBreakdown.map((item) => ({
                  device: item.deviceType ?? "OTHER",
                  views: Number(item.views ?? 0),
                }));

                return (
                  <div className="p-1">
                    {/* Header Section */}
                    <div className="relative overflow-hidden rounded-[2.25rem] bg-card p-6 sm:p-8">
                      {youtubeDetail?.channelBannerUrl && (
                        <div className="absolute inset-0 z-0 opacity-20 dark:opacity-30 mix-blend-overlay transition-opacity duration-700 group-hover:opacity-30">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={youtubeDetail.channelBannerUrl}
                            alt="Banner"
                            className="w-full h-full object-cover blur-xl"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-card via-card/80 to-transparent"></div>
                        </div>
                      )}

                      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-background shadow-sm ring-1 ring-border/50 ${brandColorClass}`}
                          >
                            <SocialPlatformIcon
                              platform={provider.platform}
                              className="h-8 w-8"
                            />
                          </div>
                          <div>
                            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                              {youtubeDetail?.channelTitle ||  metaDetail?.pageName || metaDetail?.instagramName || platformLabel(provider.platform)}
                              {provider.status === "CONNECTED" && (
                                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                              )}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
                              <span className="font-mono bg-muted/50 px-2 py-0.5 rounded-md text-xs border border-border/50"> 
                              ID: {provider.providerAccountId ?? "N/A"} 
                              </span>
                              {youtubeDetail?.channelCustomUrl && (<span className="text-xs text-muted-foreground">{youtubeDetail.channelCustomUrl}

                              </span>
                              )}
                              {metaDetail?.instagramHandle && (<span className="text-xs text-muted-foreground">@{metaDetail.instagramHandle.replace(/^@/, "")}
                              </span>
                            )}
                            </p>
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors self-start sm:self-center"
                          onClick={() =>
                            void handleDisconnect(
                              provider.platform as
                                | "FACEBOOK"
                                | "YOUTUBE"
                                | "INSTAGRAM",
                            )
                          }
                          disabled={busyPlatform === provider.platform}
                        >
                          {busyPlatform === provider.platform ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <Unlink className="h-4 w-4 mr-2" />
                          )}
                          Disconnect
                        </Button>
                      </div>

                      {/* Main Provider Stats */}
                      <div className="grid gap-4 sm:grid-cols-3 relative z-10">
                        <div className="rounded-2xl border border-border/40 bg-background/60 p-5 backdrop-blur-md transition-colors hover:bg-background/80 shadow-sm">
                          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <p className="text-[11px] font-bold uppercase tracking-wider">
                              Followers
                            </p>
                          </div>
                          <p className="text-3xl font-black tracking-tight text-foreground">
                            {formatFollowerCount(provider.followersCount ?? 0)}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-border/40 bg-background/60 p-5 backdrop-blur-md transition-colors hover:bg-background/80 shadow-sm">
                          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <MonitorPlay className="h-4 w-4" />
                            <p className="text-[11px] font-bold uppercase tracking-wider">
                              Media Count
                            </p>
                          </div>
                          <p className="text-3xl font-black tracking-tight text-foreground">
                            {provider.mediaCount ?? 0}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-border/40 bg-background/60 p-5 backdrop-blur-md transition-colors hover:bg-background/80 shadow-sm">
                          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <RefreshCw className="h-4 w-4" />
                            <p className="text-[11px] font-bold uppercase tracking-wider">
                              Last Synced
                            </p>
                          </div>
                          <p className="text-sm font-semibold mt-2 text-foreground/80">
                            {provider.lastSyncAt
                              ? new Date(provider.lastSyncAt).toLocaleString(
                                  undefined,
                                  { dateStyle: "medium", timeStyle: "short" },
                                )
                              : "Not synced yet"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* YouTube Specific Content */}
                    {isYouTube && youtubeDetail && (
                      <div className="p-6 sm:p-8 space-y-10 border-t border-border/40">
                        {/* Channel Description */}
                        {youtubeDetail.channelDescription && (
                          <div className="max-w-4xl">
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">
                              About Channel
                            </p>
                            <p className="text-sm text-foreground/80 leading-relaxed line-clamp-3">
                              {youtubeDetail.channelDescription}
                            </p>
                          </div>
                        )}

                        {/* Performance Averages */}
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">
                            Performance Averages
                          </p>
                          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
                            {[
                              {
                                label: "Analyzed Videos",
                                value: perf?.totalVideosAnalyzed ?? 0,
                                icon: Activity,
                                color: "text-blue-500",
                                bg: "bg-blue-500/10",
                              },
                              {
                                label: "Avg Views",
                                value: formatFollowerCount(perf?.avgViews ?? 0),
                                icon: Eye,
                                color: "text-emerald-500",
                                bg: "bg-emerald-500/10",
                              },
                              {
                                label: "Avg Likes",
                                value: formatFollowerCount(perf?.avgLikes ?? 0),
                                icon: ThumbsUp,
                                color: "text-rose-500",
                                bg: "bg-rose-500/10",
                              },
                              {
                                label: "Avg Comments",
                                value: formatFollowerCount(
                                  perf?.avgComments ?? 0,
                                ),
                                icon: MessageSquare,
                                color: "text-amber-500",
                                bg: "bg-amber-500/10",
                              },
                              {
                                label: "Channel Views",
                                value: formatFollowerCount(channelTotalViews),
                                icon: Eye,
                                color: "text-indigo-500",
                                bg: "bg-indigo-500/10",
                              },
                            ].map((stat, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-4 rounded-2xl bg-muted/30 p-4 border border-border/40"
                              >
                                <div
                                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${stat.bg} ${stat.color}`}
                                >
                                  <stat.icon className="h-5 w-5" />
                                </div>
                                <div>
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    {stat.label}
                                  </p>
                                  <p className="text-xl font-black tracking-tight mt-0.5">
                                    {stat.value}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Video Highlights */}
                        {latestVideos.length > 0 && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                Recent Uploads
                              </p>
                              {perf?.latestPublishedAt && (
                                <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5" />
                                  Latest:{" "}
                                  {new Date(
                                    perf.latestPublishedAt,
                                  ).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                              {latestVideos.slice(0, 3).map((video, index) => {
                                const thumbUrl =
                                  video.thumbnailUrl ||
                                  (video.id
                                    ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
                                    : "");
                                return (
                                  <a
                                    key={video.id ?? video.videoUrl ?? index}
                                    href={video.videoUrl || "#"}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-card/50 transition-all hover:-translate-y-1 hover:shadow-lg hover:border-primary/40"
                                  >
                                    <div className="relative aspect-video overflow-hidden bg-muted">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={thumbUrl}
                                        alt={video.title ?? "Video thumbnail"}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                      />
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        <PlayCircle className="h-12 w-12 text-white drop-shadow-md" />
                                      </div>
                                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
                                        {video.format && (
                                          <span
                                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm ${
                                              video.format === "SHORTS"
                                                ? "bg-rose-600/90"
                                                : "bg-indigo-600/90"
                                            }`}
                                          >
                                            {video.format === "SHORTS"
                                              ? "Shorts"
                                              : "Video"}
                                          </span>
                                        )}
                                        {formatVideoDuration(
                                          video.durationSeconds,
                                        ) && (
                                          <span className="rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                            {formatVideoDuration(
                                              video.durationSeconds,
                                            )}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex flex-col flex-1 p-4 space-y-3">
                                      <p className="line-clamp-2 text-sm font-semibold leading-tight group-hover:text-primary transition-colors">
                                        {video.title ?? "Untitled video"}
                                      </p>
                                      <div className="mt-auto flex items-center gap-3 text-xs font-medium text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                          <Eye className="h-3.5 w-3.5" />{" "}
                                          {formatFollowerCount(
                                            Number(video.viewCount ?? 0),
                                          )}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <ThumbsUp className="h-3.5 w-3.5" />{" "}
                                          {formatFollowerCount(
                                            Number(video.likeCount ?? 0),
                                          )}
                                        </span>
                                      </div>
                                    </div>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Top Performing Row */}
                        {perf?.topVideoByViews?.videoUrl && (
                          <div className="space-y-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1.5">
                              <TrendingUp className="h-3.5 w-3.5 text-primary" />{" "}
                              Top Performing
                            </p>
                            <a
                              href={perf.topVideoByViews.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group block overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 md:grid md:grid-cols-[320px_1fr]"
                            >
                              <div className="relative aspect-video overflow-hidden md:aspect-auto">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`https://i.ytimg.com/vi/${perf.topVideoByViews?.id ?? ""}/hqdefault.jpg`}
                                  alt="Top video"
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute top-2 right-2 rounded-md bg-black/60 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-md flex items-center gap-1">
                                  <TrendingUp className="h-3 w-3 text-emerald-400" />{" "}
                                  #1 Video
                                </div>
                              </div>
                              <div className="p-5 space-y-4">
                                <p className="line-clamp-2 text-base font-bold leading-tight group-hover:text-primary transition-colors">
                                  {perf.topVideoByViews.title || "View Video"}
                                </p>
                                <div className="grid grid-cols-2 gap-3 text-xs sm:max-w-sm">
                                  <div className="rounded-lg bg-background/80 px-3 py-2 text-center shadow-sm">
                                    <p className="text-[10px] uppercase text-muted-foreground mb-0.5">
                                      Views
                                    </p>
                                    <p className="font-bold text-foreground">
                                      {formatFollowerCount(
                                        Number(perf.topVideoByViews.viewCount ?? 0),
                                      )}
                                    </p>
                                  </div>
                                  <div className="rounded-lg bg-background/80 px-3 py-2 text-center shadow-sm">
                                    <p className="text-[10px] uppercase text-muted-foreground mb-0.5">
                                      Likes
                                    </p>
                                    <p className="font-bold text-foreground">
                                      {formatFollowerCount(
                                        Number(perf.topVideoByViews.likeCount ?? 0),
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </a>
                          </div>
                        )}

                        {/* Content Format, Reach & Retention Breakdown */}
                        {(contentBreakdown || channelAnalytics || perf?.avgViews != null) && (
                          <div className="space-y-4 pt-6 border-t border-border/40">
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                              Channel Reach &amp; Content Format
                            </p>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                              <Card className="border-border/40 bg-background/40 p-4 shadow-none">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                  Est. Reach / Video
                                </p>
                                <p className="mt-1 text-xl font-black text-emerald-400">
                                  {perf?.avgViews != null
                                    ? `~${formatFollowerCount(perf.avgViews)}`
                                    : "N/A"}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  Avg views per upload
                                </p>
                              </Card>

                              <Card className="border-border/40 bg-background/40 p-4 shadow-none">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                  28-Day Views Reach
                                </p>
                                <p className="mt-1 text-xl font-black">
                                  {channelAnalytics?.views != null
                                    ? formatFollowerCount(channelAnalytics.views)
                                    : "N/A"}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  Last 28 days total views
                                </p>
                              </Card>

                              <Card className="border-border/40 bg-background/40 p-4 shadow-none">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                  Impressions (28d)
                                </p>
                                <p className="mt-1 text-xl font-black">
                                  {channelAnalytics?.impressions != null
                                    ? formatFollowerCount(channelAnalytics.impressions)
                                    : "N/A"}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  Thumbnail displays
                                </p>
                              </Card>

                              <Card className="border-border/40 bg-background/40 p-4 shadow-none">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                  Impression CTR (28d)
                                </p>
                                <p className="mt-1 text-xl font-black">
                                  {channelAnalytics?.impressionClickThroughRate != null
                                    ? `${channelAnalytics.impressionClickThroughRate}%`
                                    : "N/A"}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  Click-through rate
                                </p>
                              </Card>
                            </div>

                            {contentBreakdown && (
                              <Card className="border-border/40 bg-background/40 p-6 shadow-none space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground">
                                      Shorts vs. Long-Form Split
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                      Based on {contentBreakdown.totalVideosAnalyzed ?? 0} recent videos
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-4 text-xs font-medium">
                                    <span className="flex items-center gap-1.5 text-rose-400">
                                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                                      Shorts: {contentBreakdown.shortsCount ?? 0} ({contentBreakdown.shortsPercentage ?? 0}%)
                                    </span>
                                    <span className="flex items-center gap-1.5 text-indigo-400">
                                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                                      Long-form: {contentBreakdown.longFormCount ?? 0}
                                    </span>
                                  </div>
                                </div>

                                <div className="h-3 w-full overflow-hidden rounded-full bg-indigo-500/30">
                                  <div
                                    className="h-full bg-rose-500 transition-all"
                                    style={{
                                      width: `${Math.min(100, Math.max(0, contentBreakdown.shortsPercentage ?? 0))}%`,
                                    }}
                                  />
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                  <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                      Avg Shorts Views
                                    </p>
                                    <p className="mt-1 text-lg font-bold">
                                      {contentBreakdown.avgShortsViews != null
                                        ? formatFollowerCount(contentBreakdown.avgShortsViews)
                                        : "N/A"}
                                    </p>
                                  </div>
                                  <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                      Avg Long-Form Views
                                    </p>
                                    <p className="mt-1 text-lg font-bold">
                                      {contentBreakdown.avgLongFormViews != null
                                        ? formatFollowerCount(contentBreakdown.avgLongFormViews)
                                        : "N/A"}
                                    </p>
                                  </div>
                                  {channelAnalytics && (
                                    <>
                                      <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                          Avg Retention (28d)
                                        </p>
                                        <p className="mt-1 text-lg font-bold">
                                          {channelAnalytics.averageViewPercentage ?? 0}%
                                        </p>
                                      </div>
                                      <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                          Avg Watch Duration
                                        </p>
                                        <p className="mt-1 text-lg font-bold">
                                          {formatVideoDuration(
                                            Math.round(channelAnalytics.averageViewDuration ?? 0),
                                          ) ?? "0:00"}
                                        </p>
                                      </div>
                                    </>
                                  )}
                                </div>

                                {((contentBreakdown.topCategories?.length ?? 0) > 0 ||
                                  (contentBreakdown.languages?.length ?? 0) > 0 ||
                                  (contentBreakdown.topTags?.length ?? 0) > 0) && (
                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {(contentBreakdown.topCategories ?? []).map((cat) => (
                                      <span
                                        key={cat.categoryId ?? cat.categoryName}
                                        className="rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-1 text-xs font-semibold text-indigo-300"
                                      >
                                        {cat.categoryName} ({cat.count})
                                      </span>
                                    ))}
                                    {(contentBreakdown.languages ?? []).map((lang) => (
                                      <span
                                        key={lang.language}
                                        className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-medium text-emerald-300"
                                      >
                                        Lang: {lang.language}
                                      </span>
                                    ))}
                                    {(contentBreakdown.topTags ?? []).slice(0, 6).map((t) => (
                                      <span
                                        key={t.tag}
                                        className="rounded-full bg-muted/40 border border-border/50 px-2.5 py-1 text-[11px] text-muted-foreground"
                                      >
                                        #{t.tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </Card>
                            )}
                          </div>
                        )}

                        {/* Demographics Charts */}
                        {(ageGenderBreakdown.length > 0 ||
                          topCountries.length > 0 ||
                          trafficChartData.length > 0 ||
                          deviceChartData.length > 0) && (
                          <div className="space-y-6 pt-6 border-t border-border/40">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                Audience Insights
                              </p>
                              {demographics?.dateRange?.startDate &&
                                demographics?.dateRange?.endDate && (
                                  <span className="rounded-full bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground border border-border/50">
                                    {demographics.dateRange.startDate} —{" "}
                                    {demographics.dateRange.endDate}
                                  </span>
                                )}
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                              {ageGenderChartData.length > 0 && (
                                <Card className="border-border/40 bg-background/40 p-6 shadow-none">
                                  <p className="mb-6 text-sm font-semibold text-foreground">
                                    Age &amp; Gender Distribution
                                  </p>
                                  <div className="h-64 w-full">
                                    <ResponsiveContainer
                                      width="100%"
                                      height="100%"
                                    >
                                      <BarChart
                                        data={ageGenderChartData}
                                        margin={{
                                          top: 0,
                                          right: 0,
                                          left: -20,
                                          bottom: 0,
                                        }}
                                      >
                                        <CartesianGrid
                                          strokeDasharray="3 3"
                                          vertical={false}
                                          stroke="rgba(148, 163, 184, 0.16)"
                                        />
                                        <XAxis
                                          dataKey="label"
                                          axisLine={false}
                                          tickLine={false}
                                          tick={{
                                            fontSize: 11,
                                            fill: "#94a3b8",
                                          }}
                                          dy={10}
                                        />
                                        <YAxis
                                          axisLine={false}
                                          tickLine={false}
                                          tick={{
                                            fontSize: 11,
                                            fill: "#94a3b8",
                                          }}
                                          tickFormatter={(val) => `${val}%`}
                                        />
                                        <Tooltip
                                          content={<CustomChartTooltip />}
                                          cursor={{
                                            fill: "rgba(148, 163, 184, 0.1)",
                                          }}
                                        />
                                        <Bar
                                          dataKey="value"
                                          radius={[6, 6, 0, 0]}
                                          maxBarSize={44}
                                        >
                                          {ageGenderChartData.map((_, i) => (
                                            <Cell
                                              key={`cell-${i}`}
                                              fill={CHART_PALETTE[i % CHART_PALETTE.length]}
                                            />
                                          ))}
                                        </Bar>
                                      </BarChart>
                                    </ResponsiveContainer>
                                  </div>
                                </Card>
                              )}

                              {countryChartData.length > 0 && (
                                <Card className="border-border/40 bg-background/40 p-6 shadow-none">
                                  <p className="mb-6 text-sm font-semibold text-foreground">
                                    Top Geographies
                                  </p>
                                  <div className="h-64 w-full">
                                    <ResponsiveContainer
                                      width="100%"
                                      height="100%"
                                    >
                                      <BarChart
                                        data={countryChartData}
                                        layout="vertical"
                                        margin={{
                                          top: 0,
                                          right: 20,
                                          left: 0,
                                          bottom: 0,
                                        }}
                                      >
                                        <CartesianGrid
                                          strokeDasharray="3 3"
                                          horizontal={false}
                                          stroke="rgba(148, 163, 184, 0.16)"
                                        />
                                        <XAxis type="number" hide />
                                        <YAxis
                                          type="category"
                                          dataKey="country"
                                          axisLine={false}
                                          tickLine={false}
                                          tick={{
                                            fontSize: 11,
                                            fill: "#94a3b8",
                                          }}
                                          width={56}
                                        />
                                        <Tooltip
                                          content={<CustomChartTooltip />}
                                          cursor={{
                                            fill: "rgba(148, 163, 184, 0.1)",
                                          }}
                                        />
                                        <Bar
                                          dataKey="views"
                                          radius={[0, 6, 6, 0]}
                                          maxBarSize={28}
                                        >
                                          {countryChartData.map((_, i) => (
                                            <Cell
                                              key={`cell-${i}`}
                                              fill="#10b981"
                                              fillOpacity={0.9}
                                            />
                                          ))}
                                        </Bar>
                                      </BarChart>
                                    </ResponsiveContainer>
                                  </div>
                                </Card>
                              )}

                              {trafficChartData.length > 0 && (
                                <Card className="border-border/40 bg-background/40 p-6 shadow-none">
                                  <p className="mb-6 text-sm font-semibold text-foreground">
                                    Traffic Sources (Views)
                                  </p>
                                  <div className="h-64 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <BarChart
                                        data={trafficChartData}
                                        layout="vertical"
                                        margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                                      >
                                        <CartesianGrid
                                          strokeDasharray="3 3"
                                          horizontal={false}
                                          stroke="rgba(148, 163, 184, 0.16)"
                                        />
                                        <XAxis type="number" hide />
                                        <YAxis
                                          type="category"
                                          dataKey="source"
                                          axisLine={false}
                                          tickLine={false}
                                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                                          width={110}
                                        />
                                        <Tooltip
                                          content={<CustomChartTooltip />}
                                          cursor={{ fill: "rgba(148, 163, 184, 0.1)" }}
                                        />
                                        <Bar dataKey="views" radius={[0, 6, 6, 0]} maxBarSize={26}>
                                          {trafficChartData.map((_, i) => (
                                            <Cell
                                              key={`traffic-${i}`}
                                              fill={CHART_PALETTE[i % CHART_PALETTE.length]}
                                            />
                                          ))}
                                        </Bar>
                                      </BarChart>
                                    </ResponsiveContainer>
                                  </div>
                                </Card>
                              )}

                              {deviceChartData.length > 0 && (
                                <Card className="border-border/40 bg-background/40 p-6 shadow-none">
                                  <p className="mb-6 text-sm font-semibold text-foreground">
                                    Device Breakdown
                                  </p>
                                  <div className="h-64 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <BarChart
                                        data={deviceChartData}
                                        margin={{ top: 0, right: 0, left: -16, bottom: 0 }}
                                      >
                                        <CartesianGrid
                                          strokeDasharray="3 3"
                                          vertical={false}
                                          stroke="rgba(148, 163, 184, 0.16)"
                                        />
                                        <XAxis
                                          dataKey="device"
                                          axisLine={false}
                                          tickLine={false}
                                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                                          dy={8}
                                        />
                                        <YAxis
                                          axisLine={false}
                                          tickLine={false}
                                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                                          tickFormatter={(val) => formatFollowerCount(Number(val))}
                                        />
                                        <Tooltip
                                          content={<CustomChartTooltip />}
                                          cursor={{ fill: "rgba(148, 163, 184, 0.1)" }}
                                        />
                                        <Bar dataKey="views" radius={[6, 6, 0, 0]} maxBarSize={44}>
                                          {deviceChartData.map((_, i) => (
                                            <Cell
                                              key={`dev-${i}`}
                                              fill={CHART_PALETTE[(i + 2) % CHART_PALETTE.length]}
                                            />
                                          ))}
                                        </Bar>
                                      </BarChart>
                                    </ResponsiveContainer>
                                  </div>
                                </Card>
                              )}
                            </div>

                            {(subscribedBreakdown.length > 0 ||
                              osBreakdown.length > 0 ||
                              sharingServices.length > 0 ||
                              creatorContentTypes.length > 0 ||
                              dailyTrend.length > 0) && (
                              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {subscribedBreakdown.length > 0 && (
                                  <Card className="border-border/40 bg-background/40 p-5 shadow-none space-y-3">
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                      Subscriber Status
                                    </p>
                                    <div className="space-y-2">
                                      {subscribedBreakdown.map((row) => (
                                        <div
                                          key={row.subscribedStatus}
                                          className="flex items-center justify-between text-sm"
                                        >
                                          <span className="text-muted-foreground">
                                            {row.subscribedStatus === "SUBSCRIBED"
                                              ? "Subscribed"
                                              : "Non-Subscribed"}
                                          </span>
                                          <span className="font-semibold">
                                            {formatFollowerCount(row.views ?? 0)} views
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </Card>
                                )}

                                {osBreakdown.length > 0 && (
                                  <Card className="border-border/40 bg-background/40 p-5 shadow-none space-y-3">
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                      Top Operating Systems
                                    </p>
                                    <div className="space-y-2">
                                      {osBreakdown.slice(0, 4).map((row) => (
                                        <div
                                          key={row.operatingSystem}
                                          className="flex items-center justify-between text-sm"
                                        >
                                          <span className="text-muted-foreground">
                                            {row.operatingSystem}
                                          </span>
                                          <span className="font-semibold">
                                            {formatFollowerCount(row.views ?? 0)} views
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </Card>
                                )}

                                {sharingServices.length > 0 && (
                                  <Card className="border-border/40 bg-background/40 p-5 shadow-none space-y-3">
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                      Top Sharing Platforms
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {sharingServices.slice(0, 6).map((row) => (
                                        <span
                                          key={row.service}
                                          className="rounded-lg border border-border/50 bg-muted/30 px-2.5 py-1 text-xs font-medium"
                                        >
                                          {row.service?.replace(/_/g, " ")}: {row.shares ?? 0}
                                        </span>
                                      ))}
                                    </div>
                                  </Card>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Granular Date-Filtered YouTube Explorer & Export */}
                        <div className="space-y-5 pt-6 border-t border-border/40">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1.5">
                                <Filter className="h-3.5 w-3.5 text-primary" />
                                Granular Analytics Explorer &amp; Export
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Filter by date range, drill down into Country → State → City &amp; Traffic Keywords, or download CSV/JSON.
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={ytExporting !== null}
                                onClick={() => void handleYtExport("csv")}
                                className="h-8 gap-1.5 text-xs"
                              >
                                {ytExporting === "csv" ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Download className="h-3.5 w-3.5" />
                                )}
                                Export CSV
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={ytExporting !== null}
                                onClick={() => void handleYtExport("json")}
                                className="h-8 gap-1.5 text-xs"
                              >
                                {ytExporting === "json" ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Download className="h-3.5 w-3.5" />
                                )}
                                Export JSON
                              </Button>
                            </div>
                          </div>

                          <Card className="border-border/40 bg-background/40 p-4 shadow-none space-y-4">
                            <div className="flex flex-wrap items-end gap-3">
                              <div className="flex flex-wrap gap-1.5">
                                {[
                                  { label: "7D", value: 7 as const },
                                  { label: "28D", value: 28 as const },
                                  { label: "90D", value: 90 as const },
                                  { label: "1Y", value: 365 as const },
                                  { label: "Lifetime", value: "lifetime" as const },
                                ].map((preset) => (
                                  <Button
                                    key={preset.label}
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    disabled={ytDetailedLoading}
                                    onClick={() => applyYtPreset(preset.value)}
                                    className="h-8 px-2.5 text-xs"
                                  >
                                    {preset.label}
                                  </Button>
                                ))}
                              </div>

                              <div className="flex flex-wrap items-end gap-2 ml-auto">
                                <div>
                                  <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                                    Start Date
                                  </label>
                                  <input
                                    type="date"
                                    value={ytStartDate}
                                    onChange={(e) => setYtStartDate(e.target.value)}
                                    className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                                    End Date
                                  </label>
                                  <input
                                    type="date"
                                    value={ytEndDate}
                                    onChange={(e) => setYtEndDate(e.target.value)}
                                    className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                                  />
                                </div>
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={ytDetailedLoading}
                                  onClick={() => void loadYouTubeDetailed()}
                                  className="h-8 text-xs"
                                >
                                  {ytDetailedLoading ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                                  ) : null}
                                  Load Report
                                </Button>
                              </div>
                            </div>

                            {ytDetailed && (
                              <div className="space-y-5 pt-3 border-t border-border/40">
                                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                                  {[
                                    { label: "Views", value: formatFollowerCount(ytDetailed.summary.views) },
                                    { label: "Watch Mins", value: formatFollowerCount(ytDetailed.summary.estimatedMinutesWatched) },
                                    { label: "Retention", value: `${ytDetailed.summary.averageViewPercentage}%` },
                                    { label: "Likes", value: formatFollowerCount(ytDetailed.summary.likes) },
                                    { label: "Comments", value: formatFollowerCount(ytDetailed.summary.comments) },
                                    { label: "Shares", value: formatFollowerCount(ytDetailed.summary.shares) },
                                  ].map((kpi) => (
                                    <div key={kpi.label} className="rounded-xl border border-border/40 bg-muted/20 p-3">
                                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {kpi.label}
                                      </p>
                                      <p className="mt-1 text-base font-bold">{kpi.value}</p>
                                    </div>
                                  ))}
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                  {/* Country -> State -> City Drilldown */}
                                  <div className="rounded-xl border border-border/40 bg-muted/10 p-4 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        Location Drill-Down (Country → State → City)
                                      </p>
                                      {ytDetailed.countries.length > 0 && (
                                        <select
                                          value={ytCountryFilter || ytDetailed.filters.country || ""}
                                          onChange={(e) => {
                                            const c = e.target.value;
                                            setYtCountryFilter(c);
                                            void loadYouTubeDetailed({ country: c });
                                          }}
                                          className="h-7 rounded border border-border bg-background px-2 text-xs"
                                        >
                                          {ytDetailed.countries.map((c) => (
                                            <option key={c.country} value={c.country}>
                                              {c.country} ({formatFollowerCount(c.views)})
                                            </option>
                                          ))}
                                        </select>
                                      )}
                                    </div>

                                    {ytDetailed.states.length > 0 ? (
                                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                                        <p className="text-[11px] font-semibold text-foreground">States / Regions:</p>
                                        {ytDetailed.states.slice(0, 10).map((s) => (
                                          <div key={s.province} className="flex justify-between text-xs">
                                            <span className="text-muted-foreground">{s.province}</span>
                                            <span className="font-medium">{formatFollowerCount(s.views)} views</span>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-muted-foreground">
                                        No state-level data for this date range/country.
                                      </p>
                                    )}

                                    {ytDetailed.cities.length > 0 && (
                                      <div className="space-y-1.5 pt-2 border-t border-border/30 max-h-36 overflow-y-auto pr-1">
                                        <p className="text-[11px] font-semibold text-foreground">Cities:</p>
                                        {ytDetailed.cities.slice(0, 10).map((c) => (
                                          <div key={c.city} className="flex justify-between text-xs">
                                            <span className="text-muted-foreground">{c.city}</span>
                                            <span className="font-medium">{formatFollowerCount(c.views)} views</span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  {/* Traffic Source -> Detail Drilldown */}
                                  <div className="rounded-xl border border-border/40 bg-muted/10 p-4 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        Traffic Detail (Keywords / Sources)
                                      </p>
                                      {ytDetailed.trafficSources.length > 0 && (
                                        <select
                                          value={ytTrafficFilter || ytDetailed.filters.trafficSource || ""}
                                          onChange={(e) => {
                                            const t = e.target.value;
                                            setYtTrafficFilter(t);
                                            void loadYouTubeDetailed({ trafficSource: t });
                                          }}
                                          className="h-7 rounded border border-border bg-background px-2 text-xs"
                                        >
                                          {ytDetailed.trafficSources.map((t) => (
                                            <option key={t.sourceType} value={t.sourceType}>
                                              {t.sourceType} ({formatFollowerCount(t.views)})
                                            </option>
                                          ))}
                                        </select>
                                      )}
                                    </div>

                                    {ytDetailed.trafficSourceDetails.length > 0 ? (
                                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                                        {ytDetailed.trafficSourceDetails.slice(0, 12).map((d) => (
                                          <div key={d.detail} className="flex justify-between gap-3 text-xs">
                                            <span className="truncate text-muted-foreground">{d.detail}</span>
                                            <span className="shrink-0 font-medium">{formatFollowerCount(d.views)} views</span>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-muted-foreground">
                                        No granular traffic detail returned for this source/range.
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {ytDetailed.perVideoBreakdown.length > 0 && (
                                  <div className="rounded-xl border border-border/40 bg-muted/10 p-4 space-y-3">
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                      Per-Video Performance ({ytDetailed.dateRange.startDate} — {ytDetailed.dateRange.endDate})
                                    </p>
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-left text-xs">
                                        <thead>
                                          <tr className="border-b border-border/40 text-muted-foreground">
                                            <th className="py-2 pr-3 font-semibold">Video</th>
                                            <th className="py-2 px-2 font-semibold text-right">Views</th>
                                            <th className="py-2 px-2 font-semibold text-right">Watch Mins</th>
                                            <th className="py-2 px-2 font-semibold text-right">Avg Sec</th>
                                            <th className="py-2 px-2 font-semibold text-right">Likes</th>
                                            <th className="py-2 pl-2 font-semibold text-right">Comments</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {ytDetailed.perVideoBreakdown.slice(0, 15).map((v) => (
                                            <tr key={v.id} className="border-b border-border/20">
                                              <td className="py-2 pr-3 max-w-[240px] truncate">
                                                <a
                                                  href={v.url}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  className="hover:text-primary hover:underline"
                                                >
                                                  {v.title}
                                                </a>
                                              </td>
                                              <td className="py-2 px-2 text-right font-medium">{formatFollowerCount(v.views)}</td>
                                              <td className="py-2 px-2 text-right">{formatFollowerCount(v.estimatedMinutesWatched)}</td>
                                              <td className="py-2 px-2 text-right">{v.averageViewDuration}s</td>
                                              <td className="py-2 px-2 text-right">{formatFollowerCount(v.likes)}</td>
                                              <td className="py-2 pl-2 text-right">{formatFollowerCount(v.comments)}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </Card>
                        </div>

                        {ageGenderBreakdown.length === 0 &&
                          topCountries.length === 0 && (
                            <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Audience insights
                              </p>
                              <p className="mt-2 text-sm text-muted-foreground">
                                Demographics are not available yet for this channel.
                              </p>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                );
              })()}
            </Card>
          ))}

          {/* Empty State */}
          {(social.providers ?? []).length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-[3rem] border-2 border-dashed border-border/50 bg-card/30 p-16 text-center backdrop-blur-sm transition-colors hover:bg-card/50">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/5 text-primary ring-8 ring-primary/5">
                <Link2 className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-black tracking-tight text-foreground">
                No accounts connected
              </h3>
              <p className="mt-3 text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
                Start building your profile by connecting a social platform. We
                securely sync your public metrics to showcase your reach.
              </p>
              <Button
                size="lg"
                onClick={() => void handleConnect("YOUTUBE")}
                className="mt-8 rounded-full px-8 shadow-lg hover:-translate-y-0.5 transition-all"
              >
                Connect Your First Account
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
