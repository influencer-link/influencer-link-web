"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, Share2, Star, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  BrandDiscoverDetail,
  BrandTopContentItem,
  SocialAccountDetail,
  SocialDailyMetricPoint,
} from "@/lib/brand-api";

type PlatformFilter = "ALL" | "INSTAGRAM" | "YOUTUBE" | "FACEBOOK";
type PeriodDays = 7 | 30 | 90;

type Props = {
  socialAccounts: SocialAccountDetail[];
  topPerformingContent?: BrandDiscoverDetail["topPerformingContent"];
};

function compactN(n: number | string | null | undefined): string {
  if (n == null) return "—";
  const num = typeof n === "string" ? Number(n) : n;
  if (!Number.isFinite(num)) return "—";
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num);
}

function formatDateShort(raw: string | null | undefined): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function platformLabel(p: string): string {
  if (p === "INSTAGRAM") return "Instagram";
  if (p === "YOUTUBE") return "YouTube";
  if (p === "FACEBOOK") return "Facebook";
  return p;
}

function sumNullable(values: Array<number | null | undefined>): number | null {
  let hasAny = false;
  let total = 0;
  for (const v of values) {
    if (typeof v === "number" && Number.isFinite(v)) {
      total += v;
      hasAny = true;
    }
  }
  return hasAny ? total : null;
}

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col justify-between gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div>
        <p className="text-2xl font-black tracking-tight">{value}</p>
        {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

function FollowerChart({ points }: { points: Array<{ date: string; followers: number }> }) {
  if (points.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 text-center text-xs text-muted-foreground">
        Daily follower snapshots are syncing. Growth chart will appear once at least 2 days of data are recorded.
      </div>
    );
  }

  const width = 560;
  const height = 150;
  const padX = 8;
  const padY = 14;
  const values = points.map((p) => p.followers);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = Math.max(1, maxVal - minVal);

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((p.followers - minVal) / range) * (height - padY * 2);
    return { x, y, ...p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-40 w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="followerGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(99, 102, 241)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="rgb(99, 102, 241)" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#followerGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="rgb(99, 102, 241)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{formatDateShort(points[0].date)} ({compactN(points[0].followers)})</span>
        <span>
          {formatDateShort(points[points.length - 1].date)} (
          {compactN(points[points.length - 1].followers)})
        </span>
      </div>
    </div>
  );
}

type UnifiedPost = {
  id: string;
  platform: "INSTAGRAM" | "YOUTUBE" | "FACEBOOK";
  title: string;
  format: string;
  publishedAt: string | null;
  url: string | null;
  reachOrViews: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  engRate: number | null;
};

export default function CreatorSocialReport({
  socialAccounts,
  topPerformingContent,
}: Props) {
  const [platform, setPlatform] = useState<PlatformFilter>("ALL");
  const [period, setPeriod] = useState<PeriodDays>(30);

  const connectedPlatforms = useMemo(
    () =>
      socialAccounts
        .map((a) => a.platform)
        .filter(
          (p): p is "INSTAGRAM" | "YOUTUBE" | "FACEBOOK" =>
            p === "INSTAGRAM" || p === "YOUTUBE" || p === "FACEBOOK",
        ),
    [socialAccounts],
  );

  const activeAccounts = useMemo(
    () =>
      platform === "ALL"
        ? socialAccounts
        : socialAccounts.filter((a) => a.platform === platform),
    [socialAccounts, platform],
  );

  const lastSyncedLabel = useMemo(() => {
    const timestamps = activeAccounts
      .map((a) => (a.lastSyncAt ? new Date(a.lastSyncAt).getTime() : 0))
      .filter((t) => t > 0);
    if (timestamps.length === 0) return null;
    const latest = new Date(Math.max(...timestamps));
    return latest.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [activeAccounts]);

  // Filter dailyMetrics by selected period window
  const windowedDailyByDate = useMemo(() => {
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - (period - 1));
    const cutoffKey = cutoff.toISOString().slice(0, 10);

    const byDate = new Map<string, SocialDailyMetricPoint[]>();
    for (const acc of activeAccounts) {
      for (const m of acc.dailyMetrics ?? []) {
        if (m.date >= cutoffKey) {
          const list = byDate.get(m.date) ?? [];
          list.push(m);
          byDate.set(m.date, list);
        }
      }
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, rows]) => ({
        date,
        followersCount: sumNullable(rows.map((r) => r.followersCount)),
        followersGained: sumNullable(rows.map((r) => r.followersGained)),
        followersLost: sumNullable(rows.map((r) => r.followersLost)),
        views: sumNullable(rows.map((r) => r.views)),
        reach: sumNullable(rows.map((r) => r.reach)),
        impressions: sumNullable(rows.map((r) => r.impressions)),
        likes: sumNullable(rows.map((r) => r.likes)),
        comments: sumNullable(rows.map((r) => r.comments)),
        shares: sumNullable(rows.map((r) => r.shares)),
        saves: sumNullable(rows.map((r) => r.saves)),
        watchMinutes: sumNullable(rows.map((r) => r.watchMinutes)),
      }));
  }, [activeAccounts, period]);

  const followerChartPoints = useMemo(
    () =>
      windowedDailyByDate
        .filter((d): d is typeof d & { followersCount: number } => d.followersCount != null)
        .map((d) => ({ date: d.date, followers: d.followersCount })),
    [windowedDailyByDate],
  );

  // Unified top posts across selected platform(s)
  const unifiedPosts = useMemo<UnifiedPost[]>(() => {
    const mapItems = (
      items: BrandTopContentItem[] | undefined,
      plat: "INSTAGRAM" | "YOUTUBE" | "FACEBOOK",
    ): UnifiedPost[] =>
      (items ?? []).map((item) => {
        const reachOrViews =
          plat === "YOUTUBE" ? item.metrics.viewsLast30Days : item.metrics.reach;
        const likes =
          plat === "YOUTUBE" ? item.metrics.likesLast30Days : item.metrics.likes;
        const comments =
          plat === "YOUTUBE" ? item.metrics.commentsLast30Days : item.metrics.comments;
        const shares = item.metrics.shares;
        const saves = item.metrics.saves;
        const totalEng =
          plat === "YOUTUBE"
            ? (likes ?? 0) + (comments ?? 0)
            : item.metrics.engagement ??
              (likes ?? 0) + (comments ?? 0) + (shares ?? 0) + (saves ?? 0);
        const engRate =
          reachOrViews && reachOrViews > 0
            ? Number(((totalEng / reachOrViews) * 100).toFixed(2))
            : null;
        return {
          id: `${plat}-${item.id}`,
          platform: plat,
          title: item.title || item.caption || "Untitled post",
          format: item.format ? item.format.replace(/_/g, " ") : "post",
          publishedAt: item.publishedAt,
          url: item.url,
          reachOrViews,
          likes,
          comments,
          shares,
          saves,
          engRate,
        };
      });

    const all: UnifiedPost[] = [];
    if (platform === "ALL" || platform === "INSTAGRAM") {
      all.push(...mapItems(topPerformingContent?.instagram?.items, "INSTAGRAM"));
    }
    if (platform === "ALL" || platform === "YOUTUBE") {
      all.push(...mapItems(topPerformingContent?.youtube?.items, "YOUTUBE"));
    }
    if (platform === "ALL" || platform === "FACEBOOK") {
      all.push(...mapItems(topPerformingContent?.facebook?.items, "FACEBOOK"));
    }

    return all.sort((a, b) => {
      const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return tb - ta;
    });
  }, [topPerformingContent, platform]);

  // Aggregate KPIs
  const totalFollowers = useMemo(
    () => sumNullable(activeAccounts.map((a) => a.followersCount)),
    [activeAccounts],
  );

  const followerGrowth = useMemo(() => {
    if (followerChartPoints.length < 2) return null;
    const first = followerChartPoints[0].followers;
    const last = followerChartPoints[followerChartPoints.length - 1].followers;
    const diff = last - first;
    const pct = first > 0 ? (diff / first) * 100 : null;
    return { diff, pct };
  }, [followerChartPoints]);

  const totalGained = useMemo(
    () => sumNullable(windowedDailyByDate.map((d) => d.followersGained)),
    [windowedDailyByDate],
  );
  const totalLost = useMemo(
    () => sumNullable(windowedDailyByDate.map((d) => d.followersLost)),
    [windowedDailyByDate],
  );

  const uniqueReach = useMemo(() => {
    const dailyReach = sumNullable(windowedDailyByDate.map((d) => d.reach));
    if (dailyReach != null && dailyReach > 0) return dailyReach;
    return sumNullable(
      activeAccounts.map(
        (a) =>
          a.metaDetail?.analytics?.reachLast30Days ??
          a.metaDetail?.analytics?.reachLast28Days ??
          null,
      ),
    );
  }, [windowedDailyByDate, activeAccounts]);

  const totalViewsOrImpressions = useMemo(() => {
    const dailyViews = sumNullable(windowedDailyByDate.map((d) => d.views));
    if (dailyViews != null && dailyViews > 0) return dailyViews;
    const dailyImp = sumNullable(windowedDailyByDate.map((d) => d.impressions));
    if (dailyImp != null && dailyImp > 0) return dailyImp;
    return sumNullable(
      activeAccounts.map((a) => {
        if (a.metaDetail?.analytics?.viewsLast30Days != null) {
          return a.metaDetail.analytics.viewsLast30Days;
        }
        if (a.youtubeDetail?.totalViewCount != null) {
          const n = Number(a.youtubeDetail.totalViewCount);
          return Number.isFinite(n) ? n : null;
        }
        return null;
      }),
    );
  }, [windowedDailyByDate, activeAccounts]);

  const avgReachPerPost = useMemo(() => {
    if (activeAccounts.length === 1 && activeAccounts[0].metaDetail?.analytics?.avgReach != null) {
      return activeAccounts[0].metaDetail.analytics.avgReach;
    }
    const postReaches = unifiedPosts
      .map((p) => p.reachOrViews)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    if (postReaches.length === 0) return null;
    return Math.round(postReaches.reduce((a, b) => a + b, 0) / postReaches.length);
  }, [activeAccounts, unifiedPosts]);

  const engagementRate = useMemo(() => {
    if (
      activeAccounts.length === 1 &&
      activeAccounts[0].metaDetail?.analytics?.reachEngagementRate != null
    ) {
      return activeAccounts[0].metaDetail.analytics.reachEngagementRate;
    }
    const rates = unifiedPosts
      .map((p) => p.engRate)
      .filter((r): r is number => typeof r === "number" && Number.isFinite(r));
    if (rates.length === 0) return null;
    return Number((rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(2));
  }, [activeAccounts, unifiedPosts]);

  const totalPostsCount = useMemo(
    () =>
      sumNullable(
        activeAccounts.map((a) => a.mediaCount ?? a.youtubeDetail?.videoCount ?? null),
      ),
    [activeAccounts],
  );

  // Engagement depth totals (prefer windowedDailyByDate if non-zero, else sum from unifiedPosts)
  const engagementDepth = useMemo(() => {
    const dLikes = sumNullable(windowedDailyByDate.map((d) => d.likes));
    const dComments = sumNullable(windowedDailyByDate.map((d) => d.comments));
    const dShares = sumNullable(windowedDailyByDate.map((d) => d.shares));
    const dSaves = sumNullable(windowedDailyByDate.map((d) => d.saves));
    const dWatchMins = sumNullable(windowedDailyByDate.map((d) => d.watchMinutes));

    const pLikes = sumNullable(unifiedPosts.map((p) => p.likes));
    const pComments = sumNullable(unifiedPosts.map((p) => p.comments));
    const pShares = sumNullable(unifiedPosts.map((p) => p.shares));
    const pSaves = sumNullable(unifiedPosts.map((p) => p.saves));

    const likes = dLikes ?? pLikes;
    const comments = dComments ?? pComments;
    const shares = dShares ?? pShares;
    const saves = dSaves ?? pSaves;
    const commentToLike =
      likes && likes > 0 && comments != null
        ? `${((comments / likes) * 100).toFixed(1)}%`
        : "—";

    return {
      likes,
      comments,
      shares,
      saves,
      watchMinutes: dWatchMins,
      commentToLike,
      sourceLabel:
        dLikes != null ? `Last ${period} days (daily sync)` : "From recent top posts",
    };
  }, [windowedDailyByDate, unifiedPosts, period]);

  // Format-wise summary from unifiedPosts
  const formatBreakdown = useMemo(() => {
    if (unifiedPosts.length === 0) return [];
    const groups = new Map<string, UnifiedPost[]>();
    for (const p of unifiedPosts) {
      const key =
        p.format === "reel"
          ? "Reels / Shorts"
          : p.format === "video"
            ? "Videos"
            : p.format === "carousel"
              ? "Carousels"
              : "Images / Links";
      const arr = groups.get(key) ?? [];
      arr.push(p);
      groups.set(key, arr);
    }
    return Array.from(groups.entries()).map(([label, list]) => {
      const avgViews = sumNullable(list.map((x) => x.reachOrViews));
      const rates = list
        .map((x) => x.engRate)
        .filter((r): r is number => r != null);
      const avgEr =
        rates.length > 0
          ? `${(rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(1)}%`
          : "—";
      return {
        label,
        sharePct: Math.round((list.length / unifiedPosts.length) * 100),
        avgReachOrViews: avgViews != null ? Math.round(avgViews / list.length) : null,
        avgEr,
      };
    });
  }, [unifiedPosts]);

  if (socialAccounts.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center rounded-2xl border border-dashed border-border">
        <Share2 className="h-10 w-10 text-muted-foreground/30 mb-3" />
        <p className="font-bold text-muted-foreground">No connected social accounts</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Top Filter Bar ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", ...connectedPlatforms] as PlatformFilter[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className={cn(
                "rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors",
                platform === p
                  ? "bg-foreground text-background shadow-xs"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {p === "ALL" ? "All platforms" : platformLabel(p)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Period</span>
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            {([7, 30, 90] as PeriodDays[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setPeriod(d)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
                  period === d
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {d}D
              </button>
            ))}
          </div>
          {lastSyncedLabel && (
            <span className="hidden text-xs text-muted-foreground md:inline">
              · Last synced {lastSyncedLabel}
            </span>
          )}
        </div>
      </div>

      {/* ── KPI Cards Grid ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="Total followers"
          value={compactN(totalFollowers)}
          sub={
            platform === "ALL"
              ? `Across ${connectedPlatforms.length} platform(s)`
              : `on ${platformLabel(platform)}`
          }
        />
        <KpiCard
          label={`Follower growth (${period}D)`}
          value={
            followerGrowth?.pct != null
              ? `${followerGrowth.pct >= 0 ? "+" : ""}${followerGrowth.pct.toFixed(1)}%`
              : "—"
          }
          sub={
            followerGrowth
              ? `${followerGrowth.diff >= 0 ? "+" : ""}${compactN(followerGrowth.diff)} net followers`
              : "Needs 2+ daily snapshots"
          }
        />
        <KpiCard
          label="Avg reach / views per post"
          value={compactN(avgReachPerPost)}
          sub={
            totalFollowers && avgReachPerPost
              ? `${((avgReachPerPost / totalFollowers) * 100).toFixed(1)}% of followers`
              : "From synced posts"
          }
        />
        <KpiCard
          label="Engagement rate"
          value={engagementRate != null ? `${engagementRate.toFixed(2)}%` : "—"}
          sub="By reach / views"
        />
        <KpiCard
          label="Unique reach"
          value={compactN(uniqueReach)}
          sub={`Window / 30D account reach`}
        />
        <KpiCard
          label="Impressions / views"
          value={compactN(totalViewsOrImpressions)}
          sub={
            platform === "YOUTUBE"
              ? "Channel / daily views"
              : "Platform views & impressions"
          }
        />
        <KpiCard
          label="Posts / videos published"
          value={compactN(totalPostsCount)}
          sub="Total synced media count"
        />
        <KpiCard
          label="Daily snapshots stored"
          value={String(windowedDailyByDate.length)}
          sub={`Days available in ${period}D window`}
        />
      </div>

      {/* ── Follower Growth & Account Metadata ── */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">Follower growth & stability</h3>
            <span className="text-xs text-muted-foreground">
              {platform === "ALL" ? "All platforms" : platformLabel(platform)} · Last {period} days
            </span>
          </div>

          <FollowerChart points={followerChartPoints} />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Gained</p>
              <p className="text-base font-black text-emerald-600 dark:text-emerald-400">
                {totalGained != null ? `+${compactN(totalGained)}` : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Lost</p>
              <p className="text-base font-black text-rose-600 dark:text-rose-400">
                {totalLost != null ? `-${compactN(totalLost)}` : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Net change</p>
              <p className="text-base font-black">
                {followerGrowth
                  ? `${followerGrowth.diff >= 0 ? "+" : ""}${compactN(followerGrowth.diff)}`
                  : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Days synced</p>
              <p className="text-base font-black">{windowedDailyByDate.length}</p>
            </div>
          </div>
        </section>

        {/* Connected Account Details */}
        <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h3 className="font-bold text-sm">Connected Account Details</h3>
          <div className="space-y-3">
            {activeAccounts.map((acc) => {
              const handle =
                acc.metaDetail?.instagramHandle ||
                acc.youtubeDetail?.channelCustomUrl ||
                acc.metaDetail?.pageName ||
                acc.youtubeDetail?.channelTitle;
              return (
                <div
                  key={acc.platform}
                  className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {acc.platform === "YOUTUBE" ? (
                        <Video className="h-4 w-4 text-red-500" />
                      ) : (
                        <Share2 className="h-4 w-4 text-primary" />
                      )}
                      <span className="text-xs font-bold">{platformLabel(acc.platform)}</span>
                    </div>
                    <span className="text-xs font-black">
                      {compactN(acc.followersCount)} followers
                    </span>
                  </div>
                  {handle && (
                    <p className="text-xs text-muted-foreground">
                      @{handle.replace(/^@/, "")}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {acc.metaDetail?.accountType && (
                      <Badge variant="outline" className="text-[10px]">
                        {acc.metaDetail.accountType}
                      </Badge>
                    )}
                    {acc.metaDetail?.isBusinessAccount && (
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" /> Business
                      </Badge>
                    )}
                    {acc.metaDetail?.isCreatorAccount && (
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <Star className="h-2.5 w-2.5 text-amber-400" /> Creator
                      </Badge>
                    )}
                  </div>
                  {acc.youtubeDetail?.topicCategories &&
                    acc.youtubeDetail.topicCategories.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {acc.youtubeDetail.topicCategories.slice(0, 3).map((tc) => (
                          <span
                            key={tc}
                            className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                          >
                            {tc.split("/").pop()?.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── Engagement Depth ── */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Engagement depth</h3>
          <span className="text-xs text-muted-foreground">{engagementDepth.sourceLabel}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Likes", value: compactN(engagementDepth.likes) },
            { label: "Comments", value: compactN(engagementDepth.comments) },
            { label: "Shares", value: compactN(engagementDepth.shares) },
            { label: "Saves", value: compactN(engagementDepth.saves) },
            {
              label: "Watch minutes",
              value: compactN(engagementDepth.watchMinutes),
            },
            { label: "Comment-to-like", value: engagementDepth.commentToLike },
          ].map((tile) => (
            <div key={tile.label} className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">{tile.label}</p>
              <p className="mt-1 text-lg font-black">{tile.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Content Performance ── */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Content performance</h3>
          <span className="text-xs text-muted-foreground">
            {unifiedPosts.length} recent synced post(s)
          </span>
        </div>

        {formatBreakdown.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {formatBreakdown.map((fb) => (
              <div key={fb.label} className="rounded-xl border border-border/80 p-3 space-y-1">
                <p className="text-xs font-bold">{fb.label}</p>
                <p className="text-[11px] text-muted-foreground">{fb.sharePct}% of posts</p>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span>Eng. {fb.avgEr}</span>
                  <span className="font-bold">Avg {compactN(fb.avgReachOrViews)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {unifiedPosts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2.5 pr-3 font-semibold">Post</th>
                  <th className="py-2.5 px-2 font-semibold">Platform</th>
                  <th className="py-2.5 px-2 font-semibold">Date</th>
                  <th className="py-2.5 px-2 font-semibold text-right">Reach / Views</th>
                  <th className="py-2.5 px-2 font-semibold text-right">Likes</th>
                  <th className="py-2.5 px-2 font-semibold text-right">Comments</th>
                  <th className="py-2.5 px-2 font-semibold text-right">Shares</th>
                  <th className="py-2.5 px-2 font-semibold text-right">Saves</th>
                  <th className="py-2.5 pl-2 font-semibold text-right">Eng. rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {unifiedPosts.slice(0, 10).map((post) => (
                  <tr key={post.id} className="hover:bg-muted/20">
                    <td className="py-2.5 pr-3 max-w-[240px]">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-semibold">{post.title}</span>
                        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] capitalize text-muted-foreground">
                          {post.format}
                        </span>
                        {post.url && (
                          <a
                            href={post.url}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-muted-foreground">
                      {platformLabel(post.platform)}
                    </td>
                    <td className="py-2.5 px-2 text-muted-foreground whitespace-nowrap">
                      {formatDateShort(post.publishedAt)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold">
                      {compactN(post.reachOrViews)}
                    </td>
                    <td className="py-2.5 px-2 text-right">{compactN(post.likes)}</td>
                    <td className="py-2.5 px-2 text-right">{compactN(post.comments)}</td>
                    <td className="py-2.5 px-2 text-right">{compactN(post.shares)}</td>
                    <td className="py-2.5 px-2 text-right">{compactN(post.saves)}</td>
                    <td className="py-2.5 pl-2 text-right font-bold">
                      {post.engRate != null ? `${post.engRate.toFixed(1)}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No recent post breakdown synced yet for this selection.
          </p>
        )}
      </section>
    </div>
  );
}
