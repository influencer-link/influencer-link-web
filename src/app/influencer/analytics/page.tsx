"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Camera,
  CalendarDays,
  Eye,
  Globe2,
  Heart,
  Loader2,
  MessageCircle,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { getMetaAnalyticsAction } from "@/actions/social-actions";
import type {
  MetaAnalyticsBreakdown,
  MetaAnalyticsPost,
  MetaAnalyticsResponse,
  MetaPlatformAnalytics,
} from "@/lib/social";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Platform = "instagram" | "facebook";

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (days: number, until = today()) => {
  const date = new Date(`${until}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - days + 1);
  return date.toISOString().slice(0, 10);
};

function formatNumber(value: number | null | undefined) {
  return value == null ? "Unavailable" : new Intl.NumberFormat().format(value);
}

function formatMetricValue(value: number | string | null | undefined) {
  return typeof value === "string" ? value : formatNumber(value);
}

function formatDay(value: unknown) {
  if (typeof value !== "string") return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function insightNumber(post: MetaAnalyticsPost, keys: string[]) {
  for (const key of keys) {
    const raw = post.insights?.[key];
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
    if (typeof raw === "string" && raw.trim()) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

function postEngagement(post: MetaAnalyticsPost) {
  return insightNumber(post, ["total_interactions", "post_engaged_users"]);
}

function postReach(post: MetaAnalyticsPost, platform: Platform) {
  return platform === "instagram"
    ? insightNumber(post, ["reach"])
    : insightNumber(post, ["post_total_media_view_unique"]);
}

function MetricCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number | string | null | undefined;
  icon: typeof Users;
  accent: string;
}) {
  return (
    <Card className="relative min-w-0 overflow-hidden border-border/60 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-3 break-words text-2xl font-bold tracking-tight" aria-live="polite">
              {formatMetricValue(value)}
            </p>
          </div>
          <span className={`rounded-xl p-2.5 ${accent}`} aria-hidden="true">
            <Icon className="h-5 w-5" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className="min-w-0 border-border/60 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function NoChartData({ text = "No data available for this date range." }: { text?: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function BreakdownChart({
  title,
  description,
  rows,
}: {
  title: string;
  description: string;
  rows: MetaAnalyticsBreakdown[];
}) {
  const data = rows.slice().sort((a, b) => b.value - a.value).slice(0, 10);
  return (
    <ChartCard title={title} description={description}>
      {data.length === 0 ? (
        <NoChartData text="Meta has not provided this audience breakdown." />
      ) : (
        <div className="h-72" role="img" aria-label={`${title} audience bar chart`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 8, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis type="category" dataKey="label" width={104} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Audience" fill="#a855f7" radius={[0, 5, 5, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}

function PostCard({ post, platform }: { post: MetaAnalyticsPost; platform: Platform }) {
  const reach = postReach(post, platform);
  const views = insightNumber(
    post,
    platform === "facebook" ? ["post_media_view"] : ["views"],
  );
  const engagement = postEngagement(post);
  const title = post.caption?.trim() || `${post.mediaType ?? "Post"} · ${formatDay(post.publishedAt)}`;
  const preview = post.thumbnailUrl ?? post.mediaUrl;
  const comments = post.commentsList ?? [];

  return (
    <article className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      <div className="relative aspect-[4/3] bg-muted">
        {preview ? (
          <Image
            src={preview}
            alt={`${platform === "instagram" ? "Instagram" : "Facebook"} post preview`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Media preview unavailable
          </div>
        )}
        {post.mediaType && (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            {post.mediaType}
          </span>
        )}
      </div>
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="line-clamp-2 min-h-10 text-sm font-medium">{title}</p>
          <span className="shrink-0 text-xs text-muted-foreground">{formatDay(post.publishedAt)}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Eye className="h-3.5 w-3.5" /> {platform === "instagram" ? "Reach" : "Unique viewers"} {formatNumber(reach)}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" /> Engagement {formatNumber(engagement)}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Heart className="h-3.5 w-3.5" /> Likes {formatNumber(post.likes)}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5" /> Comments {formatNumber(post.comments)}
          </span>
          <span className="text-muted-foreground">Shares {formatNumber(post.shares)}</span>
          <span className="text-muted-foreground">Reactions {formatNumber(post.reactions)}</span>
          {views !== null && <span className="col-span-2 text-muted-foreground">Views {formatNumber(views)}</span>}
        </div>
        {comments.length > 0 && (
          <div className="border-t border-border/60 pt-3">
            <p className="mb-2 text-xs font-semibold">Recent comments</p>
            <ul className="space-y-2">
              {comments.slice(0, 2).map((comment, index) => (
                <li key={typeof comment.id === "string" ? comment.id : index} className="line-clamp-2 text-xs text-muted-foreground">
                  {typeof comment.message === "string"
                    ? comment.message
                    : typeof comment.text === "string"
                      ? comment.text
                      : "Comment text unavailable"}
                </li>
              ))}
            </ul>
          </div>
        )}
        {post.permalink && (
          <a
            href={post.permalink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View post
          </a>
        )}
      </div>
    </article>
  );
}

export default function CreatorAnalyticsPage() {
  const [since, setSince] = useState(() => daysAgo(30));
  const [until, setUntil] = useState(today);
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [response, setResponse] = useState<MetaAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getMetaAnalyticsAction(since, until);
      setResponse(result);
      setPlatform((current) => {
        if (result.accounts[current]?.accountAvailable) return current;
        const other: Platform = current === "instagram" ? "facebook" : "instagram";
        return result.accounts[other]?.accountAvailable ? other : current;
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load Meta analytics.");
    } finally {
      setLoading(false);
    }
  }, [since, until]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAnalytics();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAnalytics]);

  const account: MetaPlatformAnalytics | undefined = response?.accounts[platform];
  const kpis = account?.kpis;
  const trends = account?.trends ?? [];
  const audience = account?.audience;
  const postReachValues = (account?.posts ?? [])
    .map((post) => postReach(post, platform))
    .filter((value): value is number => value != null);
  const avgPostReach =
    postReachValues.length > 0
      ? Math.round(
          postReachValues.reduce((sum, value) => sum + value, 0) /
            postReachValues.length,
        )
      : null;
  const accountReach =
    platform === "instagram"
      ? kpis?.reach ?? null
      : kpis?.uniqueMediaViews ?? kpis?.reach ?? null;
  const engagementReachRate =
    kpis?.engagement != null &&
    accountReach != null &&
    accountReach > 0
      ? `${((kpis.engagement / accountReach) * 100).toFixed(2)}%`
      : null;
  const topPosts = useMemo(() => {
    return (account?.posts ?? [])
      .slice()
      .sort((a, b) => {
        const reachDifference =
          (postReach(b, platform) ?? -1) - (postReach(a, platform) ?? -1);
        if (reachDifference) return reachDifference;
        return (postEngagement(b) ?? -1) - (postEngagement(a) ?? -1);
      })
      .slice(0, 8);
  }, [account?.posts, platform]);

  const setPreset = (days: number) => {
    const end = today();
    setUntil(end);
    setSince(daysAgo(days, end));
  };

  const platformName = platform === "instagram" ? "Instagram" : "Facebook";
  const platformIcon = platform === "instagram" ? Camera : Globe2;
  const PlatformIcon = platformIcon;
  const accent = platform === "instagram" ? "bg-pink-500/10 text-pink-600" : "bg-blue-600/10 text-blue-700";

  return (
    <div className="ih-page-shell">
      <main className="ih-content w-full space-y-8 pb-16">
        <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="flex items-start gap-4">
            <div className={`rounded-2xl p-3.5 ${accent}`} aria-hidden="true">
              <BarChart3 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Meta analytics</h1>
              <p className="mt-1 text-muted-foreground">
                Real audience and content performance from your connected Meta account.
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => void loadAnalytics()} disabled={loading} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh data
          </Button>
        </header>

        <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/70 p-4 sm:flex-row sm:items-center sm:justify-between" aria-label="Analytics filters">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose platform">
            {(["instagram", "facebook"] as const).map((key) => {
              const label = key === "instagram" ? "Instagram" : "Facebook";
              const Icon = key === "instagram" ? Camera : Globe2;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => setPlatform(key)}
                  aria-pressed={platform === key}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    platform === key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="h-4 w-4" /> Date range
            </div>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              From
              <input
                type="date"
                value={since}
                min={daysAgo(90, until)}
                max={until}
                onChange={(event) => setSince(event.target.value)}
                className="block h-10 rounded-lg border border-input bg-background px-2 text-sm text-foreground"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              To
              <input
                type="date"
                value={until}
                min={since}
                max={today()}
                onChange={(event) => setUntil(event.target.value)}
                className="block h-10 rounded-lg border border-input bg-background px-2 text-sm text-foreground"
              />
            </label>
            <div className="flex gap-1" role="group" aria-label="Date range presets">
              {[7, 30, 90].map((days) => (
                <button
                  type="button"
                  key={days}
                  onClick={() => setPreset(days)}
                  className="min-h-10 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>
        </section>

        {error && (
          <div role="alert" className="flex flex-col justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center">
            <p>{error}</p>
            <Button type="button" variant="outline" onClick={() => void loadAnalytics()} disabled={loading}>
              Try again
            </Button>
          </div>
        )}

        {loading && !response && (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3 text-muted-foreground" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm">Loading your Meta analytics…</p>
          </div>
        )}

        {!loading && !error && !account?.accountAvailable && (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
            <PlatformIcon className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold">
              {account?.error ?? `Connect a ${platformName} account to view analytics`}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
              Your social access token stays on the server. Connect your creator account to securely retrieve profile, audience, and content insights.
            </p>
            <Button asChild className="mt-5">
              <Link href="/influencer/social">Manage social connections</Link>
            </Button>
          </div>
        )}

        {account?.accountAvailable && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <PlatformIcon className={`h-5 w-5 ${platform === "instagram" ? "text-pink-600" : "text-blue-700"}`} aria-hidden="true" />
                <h2 className="text-xl font-bold">{platformName} overview</h2>
                {typeof account.profile?.username === "string" && (
                  <span className="text-sm text-muted-foreground">@{account.profile.username}</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {since} – {until}{response?.fetchedAt ? ` · Updated ${new Date(response.fetchedAt).toLocaleTimeString()}` : ""}
              </p>
            </div>

            <section className="space-y-3" aria-label={`${platformName} account summary`}>
              <h3 className="text-sm font-bold text-foreground">Account summary</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Estimated Reach"
                  value={avgPostReach == null ? null : `~${formatNumber(avgPostReach)}`}
                  icon={Eye}
                  accent={accent}
                />
                <MetricCard
                  label={platform === "instagram" ? "30-Day Account Reach" : "28-Day Account Reach"}
                  value={accountReach}
                  icon={TrendingUp}
                  accent={accent}
                />
                <MetricCard
                  label={platform === "instagram" ? "30-Day Views" : "28-Day Page Views"}
                  value={platform === "instagram" ? kpis?.views : kpis?.profileViews}
                  icon={Eye}
                  accent={accent}
                />
                <MetricCard
                  label="Accounts Engaged / Reach ER"
                  value={
                    kpis?.engagement == null
                      ? null
                      : `${formatNumber(kpis.engagement)} / ${engagementReachRate ?? "Unavailable"}`
                  }
                  icon={Heart}
                  accent={accent}
                />
              </div>
            </section>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <MetricCard label="Current followers" value={kpis?.followers} icon={Users} accent={accent} />
              <MetricCard label="Following" value={kpis?.following} icon={Users} accent={accent} />
              <MetricCard
                label={platform === "instagram" ? "Period unique reach" : "Period unique media views"}
                value={platform === "instagram" ? kpis?.reach : kpis?.uniqueMediaViews}
                icon={Eye}
                accent={accent}
              />
              <MetricCard
                label={platform === "instagram" ? "Profile views" : "Page views"}
                value={kpis?.profileViews}
                icon={Eye}
                accent={accent}
              />
              <MetricCard label="Website clicks" value={kpis?.websiteClicks} icon={TrendingUp} accent={accent} />
              <MetricCard label="Engagement" value={kpis?.engagement} icon={TrendingUp} accent={accent} />
              <MetricCard label="Interactions" value={kpis?.interactions} icon={Heart} accent={accent} />
              <MetricCard label="Follows" value={kpis?.follows} icon={Users} accent={accent} />
              <MetricCard label="Unfollows" value={kpis?.unfollows} icon={Users} accent={accent} />
              <MetricCard label="Online followers" value={kpis?.onlineFollowers} icon={Users} accent={accent} />
            </div>

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2" aria-label={`${platformName} trend charts`}>
              <ChartCard
                title={platform === "instagram" ? "Reach & engagement" : "Unique media views & engagement"}
                description={platform === "instagram"
                  ? "Daily reach is shown here; period-level reach and engagement totals are shown above."
                  : "Daily unique media views are not the same as period-level unique reach."}
              >
                {trends.some((row) =>
                  (platform === "instagram" ? row.reach : row.uniqueMediaViews) != null ||
                  row.engagement != null,
                ) ? (
                  <div className="h-72" role="img" aria-label="Reach and engagement trend chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trends} margin={{ left: 0, right: 12 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDay} minTickGap={24} />
                        <YAxis />
                        <Tooltip labelFormatter={formatDay} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey={platform === "instagram" ? "reach" : "uniqueMediaViews"}
                          name={platform === "instagram" ? "Daily reach" : "Daily unique media views"}
                          stroke="#8b5cf6"
                          connectNulls={false}
                          dot={false}
                        />
                        {trends.some((row) => row.engagement != null) && (
                          <Line type="monotone" dataKey="engagement" name="Engagement" stroke="#ec4899" connectNulls={false} dot={false} />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : <NoChartData />}
              </ChartCard>
              <ChartCard
                title="Follower growth"
                description={platform === "instagram"
                  ? "Daily follower count reported by Meta."
                  : "Daily follower totals; this is not daily follow event activity."}
              >
                {trends.some((row) => row.followers != null) ? (
                  <div className="h-72" role="img" aria-label="Follower growth trend chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDay} minTickGap={24} />
                        <YAxis />
                        <Tooltip labelFormatter={formatDay} />
                        <Line type="monotone" dataKey="followers" name="Followers" stroke="#10b981" connectNulls={false} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : <NoChartData text="Follower history is unavailable; the current profile count is shown above when provided." />}
              </ChartCard>
              <ChartCard
                title="Follows vs. unfollows"
                description={platform === "instagram"
                  ? "Separate totals are unavailable because this request intentionally omits the unverified follow_type breakdown."
                  : "The Page follower-total trend is separate from daily follow/unfollow activity."}
              >
                {trends.some((row) => row.follows != null || row.unfollows != null) ? (
                  <div className="h-72" role="img" aria-label="Follows and unfollows trend chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDay} minTickGap={24} />
                        <YAxis />
                        <Tooltip labelFormatter={formatDay} />
                        <Legend />
                        <Bar dataKey="follows" fill="#10b981" />
                        <Bar dataKey="unfollows" fill="#f97316" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : <NoChartData text="Separate follow and unfollow history is unavailable from Meta for this account." />}
              </ChartCard>
              <ChartCard
                title="Additional engagement"
                description={platform === "instagram"
                  ? "Selected-range totals are shown above; daily series are unavailable for these metrics."
                  : "Daily Page views are shown when Meta returns them."}
              >
                {trends.some((row) => row.interactions != null || row.profileViews != null) ? (
                  <div className="h-72" role="img" aria-label="Interactions and profile view trend chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDay} minTickGap={24} />
                        <YAxis />
                        <Tooltip labelFormatter={formatDay} />
                        <Legend />
                        {trends.some((row) => row.interactions != null) && (
                          <Line type="monotone" dataKey="interactions" stroke="#0ea5e9" dot={false} />
                        )}
                        {trends.some((row) => row.profileViews != null) && (
                          <Line type="monotone" dataKey="profileViews" stroke="#f59e0b" dot={false} />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : <NoChartData />}
              </ChartCard>
            </section>

            <section className="space-y-4" aria-labelledby="audience-heading">
              <div>
                <h2 id="audience-heading" className="text-xl font-bold">Audience demographics</h2>
                <p className="mt-1 text-sm text-muted-foreground">Audience data is subject to Meta eligibility and minimum audience thresholds.</p>
              </div>
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <BreakdownChart
                  title="Age & gender"
                  description={platform === "instagram"
                    ? "Follower age and gender distribution."
                    : "Meta no longer documents a Page age/gender insights metric."}
                  rows={audience?.ageGender ?? []}
                />
                <BreakdownChart
                  title="Top countries"
                  description={platform === "instagram"
                    ? "Follower distribution by country."
                    : "Page follower distribution by country."}
                  rows={audience?.countries ?? []}
                />
                <BreakdownChart
                  title="Top cities"
                  description={platform === "instagram"
                    ? "Follower distribution by city."
                    : "Page follower distribution by city."}
                  rows={audience?.cities ?? []}
                />
              </div>
            </section>

            <section className="space-y-4" aria-labelledby="posts-heading">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 id="posts-heading" className="text-xl font-bold">Top-performing posts</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Sorted by reported reach or unique viewers, then direct engagement. Missing metrics are labeled unavailable.</p>
                </div>
                <span className="text-sm text-muted-foreground">{topPosts.length} posts</span>
              </div>
              {topPosts.length ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {topPosts.map((post, index) => (
                    <PostCard key={post.id ?? index} post={post} platform={platform} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                  No posts were returned for this account. Check the connected account permissions or try refreshing.
                </div>
              )}
            </section>

            {platform === "facebook" && account.media && (
              <section className="space-y-5" aria-labelledby="page-media-heading">
                <div>
                  <h2 id="page-media-heading" className="text-xl font-bold">Page photos & videos</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Media returned by your connected Facebook Page.</p>
                </div>
                {([
                  ["Photos", account.media.photos],
                  ["Videos", account.media.videos],
                ] as const).map(([label, items]) => (
                  <div key={label} className="space-y-3">
                    <h3 className="font-semibold">{label}</h3>
                    {items.length ? (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {items.slice(0, 4).map((post, index) => (
                          <PostCard key={post.id ?? `${label}-${index}`} post={post} platform="facebook" />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-border px-5 py-7 text-sm text-muted-foreground">
                        No {label.toLowerCase()} were returned, or this media endpoint is unavailable.
                      </div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {account.availability && Object.values(account.availability).some((item) => !item.available) && (
              <details className="rounded-xl border border-border/60 bg-muted/20 p-4 text-sm">
                <summary className="cursor-pointer font-semibold">Some Meta metrics are unavailable</summary>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  {Object.entries(account.availability).filter(([, item]) => !item.available).map(([key, item]) => (
                    <li key={key}>
                      <span className="font-medium text-foreground">{key}</span>: {item.error ?? "Not returned by Meta"}
                      {item.retryAfterSeconds !== undefined &&
                        ` Retry after approximately ${item.retryAfterSeconds} seconds.`}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
      </main>
    </div>
  );
}
