"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Trophy,
  Globe,
  Languages,
  MapPin,
  ExternalLink,
  BookmarkCheck,
  Image,
  Users,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  Star,
  Video,
  Share2,
  Clock,
  Pin,
  Zap,
  BarChart2,
  Megaphone,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import RequestState from "@/components/influencehub/RequestState";
import {
  getBrandDiscoverDetailAction,
  getBrandShortlistAction,
  addBrandShortlistAction,
  removeBrandShortlistAction,
  createBrandDealRequestAction,
  inviteBrandCampaignAction,
  getBrandCampaignAction,
  getInfluencerReviewsAction,
  type BrandDiscoverDetail,
  type InfluencerReviewDto,
} from "@/actions/brand-actions";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type {
  BrandTopContentItem,
  SocialAccountDetail,
} from "@/lib/brand-api";
import CreatorSocialReport from "@/components/brand/CreatorSocialReport";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function compactN(n: number | string | null | undefined) {
  if (n == null) return "—";
  const num = typeof n === "string" ? Number(n) : n;
  if (!Number.isFinite(num)) return "—";
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num);
}

function platformLabel(raw: string) {
  if (raw === "INSTAGRAM") return "Instagram";
  if (raw === "FACEBOOK") return "Facebook";
  if (raw === "YOUTUBE") return "YouTube";
  return raw;
}

function platformColor(raw: string) {
  if (raw === "INSTAGRAM") return "from-pink-500 to-orange-400";
  if (raw === "FACEBOOK") return "from-blue-500 to-blue-700";
  if (raw === "YOUTUBE") return "from-red-500 to-red-700";
  return "from-primary to-primary";
}

type ContentPlatformKey = "instagram" | "facebook" | "youtube";
type ContentRanking = "overall" | "reach" | "engagement" | "engagementRate";

function contentReach(
  item: BrandTopContentItem,
  platform: ContentPlatformKey,
) {
  return platform === "youtube"
    ? item.metrics.viewsLast30Days
    : item.metrics.reach;
}

function contentInteractions(
  item: BrandTopContentItem,
  platform: ContentPlatformKey,
) {
  if (platform !== "youtube") return item.metrics.engagement;
  const { likesLast30Days, commentsLast30Days } = item.metrics;
  return likesLast30Days == null || commentsLast30Days == null
    ? null
    : likesLast30Days + commentsLast30Days;
}

function contentEngagementRate(
  item: BrandTopContentItem,
  platform: ContentPlatformKey,
) {
  const reach = contentReach(item, platform);
  const interactions = contentInteractions(item, platform);
  return reach != null && reach > 0 && interactions != null
    ? (interactions / reach) * 100
    : null;
}

function rankContent(
  items: BrandTopContentItem[],
  platform: ContentPlatformKey,
  ranking: ContentRanking,
) {
  const maxReach = Math.max(0, ...items.map((item) => contentReach(item, platform) ?? 0));
  const maxInteractions = Math.max(
    0,
    ...items.map((item) => contentInteractions(item, platform) ?? 0),
  );
  const overallScore = (item: BrandTopContentItem) => {
    const reach = contentReach(item, platform);
    const interactions = contentInteractions(item, platform);
    const scores = [
      reach != null && maxReach > 0 ? reach / maxReach : null,
      interactions != null && maxInteractions > 0
        ? interactions / maxInteractions
        : null,
    ].filter((score): score is number => score != null);
    return scores.length > 0
      ? scores.reduce((sum, score) => sum + score, 0) / scores.length
      : null;
  };
  const selectedMetric = (item: BrandTopContentItem) => {
    if (ranking === "reach") return contentReach(item, platform);
    if (ranking === "engagement") return contentInteractions(item, platform);
    if (ranking === "engagementRate") return contentEngagementRate(item, platform);
    return overallScore(item);
  };

  return [...items]
    .sort((a, b) => {
      const compareDescending = (left: number | null, right: number | null) => {
        if (left == null && right == null) return 0;
        if (left == null) return 1;
        if (right == null) return -1;
        return right - left;
      };
      return (
        compareDescending(selectedMetric(a), selectedMetric(b)) ||
        compareDescending(
          contentReach(a, platform),
          contentReach(b, platform),
        ) ||
        compareDescending(
          contentInteractions(a, platform),
          contentInteractions(b, platform),
        )
      );
    })
    .slice(0, 5);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function BrandCreatorProfilePage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const campaignId = searchParams.get("campaignId");
  const profileId = params?.id;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<BrandDiscoverDetail | null>(null);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [shortlistBusy, setShortlistBusy] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerBusy, setOfferBusy] = useState(false);
  const [campaignTitle, setCampaignTitle] = useState<string | null>(null);
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);
  const [reviews, setReviews] = useState<InfluencerReviewDto[]>([]);
  const [selectedContentPlatform, setSelectedContentPlatform] =
    useState<ContentPlatformKey>("instagram");
  const [contentRanking, setContentRanking] =
    useState<ContentRanking>("overall");

  const load = async () => {
    if (!profileId) {
      setError("Missing profile id.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const fetches: Promise<unknown>[] = [
        getBrandDiscoverDetailAction(profileId),
        getBrandShortlistAction().catch(() => ({ items: [] })),
      ];
      if (campaignId) fetches.push(getBrandCampaignAction(campaignId).catch(() => null));
      const [res, shortlistRes, campaignRes] = await Promise.all(fetches);
      const profileRes = res as Awaited<ReturnType<typeof getBrandDiscoverDetailAction>>;
      const slRes = shortlistRes as { items: { userId: string }[] };
      setProfile(profileRes.influencer);
      setIsShortlisted((slRes.items ?? []).some((item) => item.userId === profileRes.influencer.userId));
      if (campaignRes) {
        const cr = campaignRes as { campaign: { title: string } };
        setCampaignTitle(cr.campaign?.title ?? null);
      }
      try {
        const reviewsRes = await getInfluencerReviewsAction(profileRes.influencer.userId);
        setReviews(reviewsRes.reviews ?? []);
      } catch {
        setReviews([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load creator profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!profile || !campaignId) return;
    setInviteBusy(true);
    try {
      await inviteBrandCampaignAction(campaignId, { influencerUserId: profile.userId });
      setInviteSent(true);
      toast.success("Invite sent!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send invite.");
    } finally { setInviteBusy(false); }
  };

  useEffect(() => {
    void load();
  }, [profileId]);

  const languages = useMemo(() => {
    if (!profile) return [];
    return [
      ...new Set(
        [
          profile.primaryLanguage,
          ...(profile.additionalLanguages ?? []),
        ].filter(Boolean),
      ),
    ];
  }, [profile]);

  const handleShortlist = async () => {
    if (!profile) return;
    setShortlistBusy(true);
    try {
      if (isShortlisted) {
        await removeBrandShortlistAction(profile.userId);
        setIsShortlisted(false);
        toast.success("Removed from shortlist.");
      } else {
        await addBrandShortlistAction(profile.userId);
        setIsShortlisted(true);
        toast.success("Saved to shortlist!");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Shortlist update failed.");
    } finally {
      setShortlistBusy(false);
    }
  };

  const submitOffer = async () => {
    if (!profile) return;
    const amt = Number.parseInt(offerAmount, 10);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast.error("Enter a valid amount (INR).");
      return;
    }
    setOfferBusy(true);
    try {
      await createBrandDealRequestAction({
        influencerUserId: profile.userId,
        amountInr: amt,
        ...(offerMessage.trim() ? { message: offerMessage.trim() } : {}),
      });
      toast.success("Deal request sent!");
      setOfferOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send offer.");
    } finally {
      setOfferBusy(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="space-y-5 pb-12" aria-label="Loading creator profile">
        <Skeleton className="h-8 w-56 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-72 rounded-xl" />
          <Skeleton className="h-4 w-56 rounded-lg" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
        <div className="grid gap-5 rounded-3xl border border-border p-4 sm:p-6 lg:grid-cols-2">
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <div className="space-y-4 py-2">
            <Skeleton className="h-7 w-32 rounded-lg" />
            <Skeleton className="h-6 w-full rounded-lg" />
            <Skeleton className="h-4 w-4/5 rounded-lg" />
            <div className="grid grid-cols-3 gap-2 pt-3">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <RequestState
        loading={false}
        error={error}
        onRetry={() => void load()}
        loadingLabel="Loading creator profile…"
      />
    );
  }

  const name = profile.displayName || profile.username || "Creator";
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const socialAccounts: SocialAccountDetail[] =
    (profile.connectedSocialAccounts as SocialAccountDetail[] | undefined) ??
    [];

  const instagramAccount = socialAccounts.find(
    (a) => a.platform === "INSTAGRAM"
  );
  const facebookAccount = socialAccounts.find(
    (a) => a.platform === "FACEBOOK"
  );

  const ytAccount = socialAccounts.find(
    (a) => a.platform === "YOUTUBE"
  );

  const topContent = profile.topPerformingContent;
  const instagramTopContent = topContent?.instagram;
  const facebookTopContent = topContent?.facebook;
  const youtubeTopContent = topContent?.youtube;
  const contentPlatforms = [
    {
      key: "instagram" as const,
      label: "Instagram",
      icon: Share2,
      gradient: "from-pink-500 to-orange-400",
      connected: instagramTopContent?.connected ?? Boolean(instagramAccount),
      items: instagramTopContent?.items ?? [],
      refreshedAt: instagramTopContent?.refreshedAt,
    },
    {
      key: "facebook" as const,
      label: "Facebook",
      icon: Share2,
      gradient: "from-blue-500 to-blue-700",
      connected:
        facebookTopContent?.connected ??
        socialAccounts.some((account) => account.platform === "FACEBOOK"),
      items: facebookTopContent?.items ?? [],
      refreshedAt: facebookTopContent?.refreshedAt,
    },
    {
      key: "youtube" as const,
      label: "YouTube",
      icon: Video,
      gradient: "from-red-500 to-red-700",
      connected: youtubeTopContent?.connected ?? Boolean(ytAccount),
      items: youtubeTopContent?.items ?? [],
      refreshedAt: youtubeTopContent?.refreshedAt,
    },
  ];
  const activeContentPlatform = contentPlatforms.find(
    (platform) => platform.key === selectedContentPlatform,
  )!;
  const rankedContent = rankContent(
    activeContentPlatform.items,
    activeContentPlatform.key,
    contentRanking,
  );
  const contentPeriod =
    activeContentPlatform.key === "youtube"
      ? youtubeTopContent?.dateRange?.startDate &&
        youtubeTopContent.dateRange.endDate
        ? `${youtubeTopContent.dateRange.startDate} – ${youtubeTopContent.dateRange.endDate}`
        : "Last 30 days"
      : "Lifetime Meta post insights";
  const contentTabCount =
    contentPlatforms.reduce(
      (count, platform) => count + Math.min(platform.items.length, 5),
      0,
    );

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      {/* ── Nav ── */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="rounded-xl text-muted-foreground"
          asChild
        >
          <Link href="/brand/discover">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to discover
          </Link>
        </Button>
      </div>

      {/* ── Hero ── */}
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[0_10px_40px_rgba(0,0,0,0.08)] backdrop-blur">
        {/* Cover */}
        <div className="relative h-44 w-full overflow-hidden">
          {profile.coverUrl || ytAccount?.youtubeDetail?.channelBannerUrl ? (
            <>
              <img
                src={
                  profile.coverUrl ??
                  ytAccount?.youtubeDetail?.channelBannerUrl ??
                  ""
                }
                alt="Cover"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-black/10" />

              {/* Glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_35%)]" />
            </>
          ) : (
            <div className="h-full w-full bg-linear-to-br from-primary/20 via-primary/5 to-muted" />
          )}
        </div>

        {/* Floating blur */}
        <div className="absolute -right-10 top-20 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative px-6 pb-6">
          {/* Avatar row — overlaps cover, actions float to the right */}
          <div className="-mt-16 flex items-end justify-between">
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-3xl bg-black/70 blur-2xl" />
              <div className="relative rounded-[30px] border-[5px] border-card bg-zinc-900 p-1 shadow-2xl">
                <Avatar className="h-28 w-28 rounded-[24px]">
                  <AvatarImage
                    src={profile.avatarUrl ?? ""}
                    className="object-cover"
                  />
                  <AvatarFallback className="gradient-brand rounded-[24px] text-3xl font-black text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </div>
              {profile.isVerified && (
                <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-xl border-4 border-card bg-primary shadow-lg">
                  <BadgeCheck className="h-3.5 w-3.5 text-white" />
                </div>
              )}
            </div>

            {/* Action buttons sit at the same level as the avatar bottom */}
            <div className="flex gap-3 pb-1">
              <Button
                onClick={handleShortlist}
                disabled={shortlistBusy}
                variant="outline"
                className={cn(
                  "h-10 rounded-2xl border border-border/70 bg-background/70 px-4 font-bold shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md",
                  isShortlisted
                    ? "border-primary/30 bg-primary/5 text-primary hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                    : "",
                )}
              >
                <BookmarkCheck className="mr-2 h-4 w-4" />
                {shortlistBusy ? "Updating…" : isShortlisted ? "Shortlisted" : "Shortlist"}
              </Button>
              {campaignId ? (
                <Button
                  onClick={() => void handleInvite()}
                  disabled={inviteBusy || inviteSent}
                  className={cn(
                    "h-10 rounded-2xl border-0 px-5 font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5",
                    inviteSent
                      ? "bg-emerald-500 shadow-emerald-500/20"
                      : "gradient-brand shadow-[0_8px_25px_rgba(var(--primary),0.35)]",
                  )}
                >
                  {inviteBusy ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : inviteSent ? (
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                  ) : (
                    <Megaphone className="mr-2 h-4 w-4" />
                  )}
                  {inviteSent ? "Invited!" : "Invite to Campaign"}
                </Button>
              ) : (
                <Button
                  onClick={() => { setOfferAmount(""); setOfferMessage(""); setOfferOpen(true); }}
                  className="gradient-brand h-10 rounded-2xl border-0 px-5 font-bold text-white shadow-[0_8px_25px_rgba(var(--primary),0.35)] transition-all duration-300 hover:-translate-y-0.5"
                >
                  <Zap className="mr-2 h-4 w-4" />
                  Send Offer
                </Button>
              )}
            </div>
          </div>

          {/* Campaign context banner */}
          {campaignId && campaignTitle && (
            <div className="mx-6 mb-4 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
              <Megaphone className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-primary">Inviting for campaign</p>
                <p className="text-sm font-bold text-foreground truncate">{campaignTitle}</p>
              </div>
              <Link href={`/brand/campaigns/${campaignId}`} className="text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0">
                View campaign →
              </Link>
            </div>
          )}

          {/* Name / info — fully below the cover */}
          <div className="mt-4 space-y-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-foreground">
                  {name}
                </h1>
                {profile.isVerified && (
                  <Badge className="rounded-xl border-primary/20 bg-primary/10 px-2.5 py-1 text-primary">
                    Verified Creator
                  </Badge>
                )}
              </div>
              {profile.username && (
                <p className="text-sm font-medium text-muted-foreground">
                  @{profile.username}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {(profile.location || profile.country) && (
                <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/50 px-3 py-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>{profile.location || profile.country}</span>
                </div>
              )}
              {languages.length > 0 && (
                <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/50 px-3 py-1">
                  <Languages className="h-3.5 w-3.5 text-primary" />
                  <span>{languages.join(", ")}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.categories?.slice(0, 5).map((c: string) => (
                <span
                  key={c}
                  className="rounded-xl border border-primary/20 bg-primary/[0.08] px-3 py-1 text-xs font-bold tracking-wide text-primary"
                >
                  {c}
                </span>
              ))}
              {profile.niches?.slice(0, 3).map((n: string) => (
                <span
                  key={n}
                  className="rounded-xl border border-border/60 bg-muted/70 px-3 py-1 text-xs font-semibold text-muted-foreground"
                >
                  {n}
                </span>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                label: "Total Followers",
                value: compactN(profile.socialSummary.totalFollowers),
                icon: Users,
                color: "text-blue-500",
                bg: "bg-blue-500/10",
              },
              {
                label: "Avg. Engagement",
                value:
                  profile.avgEngagementRate != null
                    ? `${profile.avgEngagementRate.toFixed(1)}%`
                    : "—",
                icon: TrendingUp,
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
              },
              {
                label: "Base Rate",
                value:
                  profile.pricingHint.minBasePriceInr != null
                    ? `₹${compactN(profile.pricingHint.minBasePriceInr)}`
                    : "—",
                icon: CreditCard,
                color: "text-purple-500",
                bg: "bg-purple-500/10",
              },
              {
                label: "Platforms",
                value: profile.socialSummary.connectedCount,
                icon: Globe,
                color: "text-orange-500",
                bg: "bg-orange-500/10",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-background/70 p-4 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Glow */}
                <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
                </div>

                <div
                  className={cn(
                    "relative mb-3 flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm",
                    stat.bg,
                  )}
                >
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>

                <p className="relative text-2xl font-black tracking-tight text-foreground">
                  {stat.value}
                </p>

                <p className="relative mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList className="bg-card border border-border p-1 rounded-2xl w-full overflow-x-auto justify-start gap-1 h-80 m-2">
          {[
            { value: "overview", label: "Overview" },
            { value: "social", label: `Social Insights` },
            {
              value: "content",
              label: `Content${contentTabCount > 0 ? ` (${contentTabCount})` : ""}`,
            },
            {
              value: "rates",
              label: `Rate Card${profile.rates?.length ? ` (${profile.rates.length})` : ""}`,
            },
            {
              value: "portfolio",
              label: `Portfolio${profile.portfolio?.length ? ` (${profile.portfolio.length})` : ""}`,
            },
            {
              value: "reviews",
              label: `Reviews${reviews.length > 0 ? ` (${reviews.length})` : ""}`,
            },
          ].map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="h-full rounded-xl px-4 text-xs font-bold data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-sm whitespace-nowrap"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ── Overview ── */}
        <TabsContent
          value="overview"
          className="space-y-6 animate-in fade-in-50 duration-300"
        >
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {profile.bio && (
                <section className="rounded-2xl border border-border bg-card p-6 space-y-3">
                  <h3 className="font-bold flex items-center gap-2">
                    <div className="h-5 w-1 gradient-brand rounded-full" />
                    About
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {profile.bio}
                  </p>
                </section>
              )}

              {/* Platform account summaries */}
              {socialAccounts.length > 0 && (
                <section className="space-y-3">
                  <h3 className="font-bold flex items-center gap-2">
                    <div className="h-5 w-1 gradient-brand rounded-full" />
                    Connected Platforms
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {socialAccounts.map((acc, i) => {
                      const handle =
                        acc.metaDetail?.instagramHandle ||
                        acc.youtubeDetail?.channelCustomUrl;
                      const title =
                        acc.metaDetail?.instagramName ||
                        acc.youtubeDetail?.channelTitle;
                      return (
                        <div
                          key={i}
                          className="rounded-2xl border border-border bg-card p-4"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <div
                              className={cn(
                                "h-10 w-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-bold",
                                platformColor(acc.platform),
                              )}
                            >
                              {acc.platform === "INSTAGRAM" || acc.platform === "FACEBOOK" ? (
                                <Share2 className="h-5 w-5" />
                              ) : (
                                <Video className="h-5 w-5" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-sm">
                                {platformLabel(acc.platform)}
                              </p>
                              {handle && (
                                <p className="text-xs text-muted-foreground">
                                  @{handle.replace(/^@/, "")}
                                </p>
                              )}
                              {title && !handle && (
                                <p className="text-xs text-muted-foreground">
                                  {title}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-muted-foreground">
                                Followers
                              </p>
                              <p className="text-lg font-black">
                                {compactN(acc.followersCount)}
                              </p>
                            </div>
                            {acc.mediaCount != null && (
                              <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground">
                                  Posts
                                </p>
                                <p className="text-lg font-black">
                                  {compactN(acc.mediaCount)}
                                </p>
                              </div>
                            )}
                            {acc.youtubeDetail?.totalViewCount != null && (
                              <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground">
                                  Total Views
                                </p>
                                <p className="text-lg font-black">
                                  {compactN(acc.youtubeDetail.totalViewCount)}
                                </p>
                              </div>
                            )}
                            {acc.youtubeDetail?.videoCount != null && (
                              <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground">
                                  Videos
                                </p>
                                <p className="text-lg font-black">
                                  {compactN(acc.youtubeDetail.videoCount)}
                                </p>
                              </div>
                            )}
                          </div>
                          {acc.lastSyncAt && (
                            <p className="text-[10px] text-muted-foreground mt-3 flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Synced{" "}
                              {new Date(acc.lastSyncAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            <div className="space-y-4">
              {/* Trust signals */}
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <h4 className="font-bold text-sm">Trust Signals</h4>
                {(profile.location || profile.country) && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" /> Location
                    </span>
                    <span className="text-sm font-bold">
                      {profile.location || profile.country}
                    </span>
                  </div>
                )}
                {languages.length > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Languages className="h-3.5 w-3.5" /> Languages
                    </span>
                    <span className="text-sm font-bold">
                      {languages.join(", ")}
                    </span>
                  </div>
                )}
                {profile.fakeFollowerScore != null && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <BarChart2 className="h-3.5 w-3.5" /> Audience Score
                    </span>
                    <span
                      className={cn(
                        "text-sm font-bold",
                        profile.fakeFollowerScore >= 80
                          ? "text-emerald-500"
                          : profile.fakeFollowerScore >= 60
                            ? "text-amber-500"
                            : "text-red-500",
                      )}
                    >
                      {profile.fakeFollowerScore}/100
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                  </span>
                  <span
                    className={cn(
                      "text-sm font-bold",
                      profile.isVerified
                        ? "text-emerald-500"
                        : "text-muted-foreground",
                    )}
                  >
                    {profile.isVerified ? "Yes" : "No"}
                  </span>
                </div>
              </div>

              {/* Quick offer CTA */}
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-3">
                <p className="font-bold text-sm">Ready to collaborate?</p>
                <p className="text-xs text-muted-foreground">
                  Send a deal offer directly. The creator will respond within
                  48h.
                </p>
                <Button
                  onClick={() => setOfferOpen(true)}
                  className="w-full rounded-xl gradient-brand text-white font-bold h-10 border-0 shadow-md shadow-primary/20"
                >
                  <Zap className="h-4 w-4 mr-2" /> Send Offer
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Social Insights ── */}
        <TabsContent
          value="social"
          className="space-y-6 animate-in fade-in-50 duration-300"
        >
          <CreatorSocialReport
            socialAccounts={socialAccounts}
            topPerformingContent={profile.topPerformingContent}
          />
        </TabsContent>

        {/* ── Content ── */}
        <TabsContent
          value="content"
          className="animate-in fade-in-50 duration-300"
        >
          <section className="space-y-5 rounded-3xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
            <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                  Top Performing Content
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Creator performance · Last 30 days
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <span className="text-xs font-semibold text-muted-foreground">
                  Rank by
                </span>
                <Select
                  value={contentRanking}
                  onValueChange={(value) => {
                    if (
                      value === "overall" ||
                      value === "reach" ||
                      value === "engagement" ||
                      value === "engagementRate"
                    ) {
                      setContentRanking(value);
                    }
                  }}
                >
                  <SelectTrigger className="w-full rounded-xl sm:w-52" size="default">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="overall">Overall Performance</SelectItem>
                    <SelectItem value="reach">Reach / Views</SelectItem>
                    <SelectItem value="engagement">Engagement</SelectItem>
                    <SelectItem value="engagementRate">Engagement Rate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </header>

            <div
              className="flex w-full gap-1 overflow-x-auto rounded-2xl border border-border bg-muted/40 p-1"
              role="tablist"
              aria-label="Content platform"
            >
              {contentPlatforms.map((platform) => (
                <button
                  key={platform.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedContentPlatform === platform.key}
                  onClick={() => setSelectedContentPlatform(platform.key)}
                  className={cn(
                    "flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-all",
                    selectedContentPlatform === platform.key
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full bg-gradient-to-br ${platform.gradient}`}
                  />
                  {platform.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
              <p className="text-xs font-semibold text-muted-foreground">
                Period: {contentPeriod}
              </p>
              {activeContentPlatform.refreshedAt && (
                <p className="text-xs text-muted-foreground">
                  Synced{" "}
                  {new Date(activeContentPlatform.refreshedAt).toLocaleString()}
                </p>
              )}
            </div>

            {!activeContentPlatform.connected ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-5 py-12 text-center">
                <Globe className="mb-3 h-9 w-9 text-muted-foreground/40" />
                <p className="font-bold">Platform not connected</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This creator has not connected {activeContentPlatform.label}.
                </p>
              </div>
            ) : rankedContent.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-5 py-12 text-center">
                <Image className="mb-3 h-9 w-9 text-muted-foreground/40" />
                <p className="font-bold">No ranked content available</p>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {activeContentPlatform.refreshedAt
                    ? "The platform returned no eligible content or performance metrics for this period."
                    : "Analytics have not been synced for this platform yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeContentPlatform.key !== "youtube" && (
                  <p className="text-xs text-muted-foreground">
                    Meta reports per-post reach and interaction totals as lifetime metrics.
                  </p>
                )}
                {(() => {
                  const featured = rankedContent[0];
                  const interactions = contentInteractions(
                    featured,
                    activeContentPlatform.key,
                  );
                  const reach = contentReach(
                    featured,
                    activeContentPlatform.key,
                  );
                  const engagementRate = contentEngagementRate(
                    featured,
                    activeContentPlatform.key,
                  );
                  const featureStats = [
                    {
                      label:
                        activeContentPlatform.key === "youtube"
                          ? "Views · 30 days"
                          : "Reach",
                      value: reach == null ? "Unavailable" : compactN(reach),
                    },
                    {
                      label: "Total interactions",
                      value:
                        interactions == null
                          ? "Unavailable"
                          : compactN(interactions),
                    },
                    {
                      label: "Engagement rate",
                      value:
                        engagementRate == null
                          ? "Unavailable"
                          : `${engagementRate.toFixed(2)}%`,
                    },
                  ];
                  const title =
                    featured.title || featured.caption || "Untitled content";
                  const featuredCard = (
                    <div className="grid overflow-hidden rounded-3xl border border-border bg-background shadow-sm lg:grid-cols-[1.05fr_1fr]">
                      <div className="relative aspect-[16/10] min-h-56 bg-muted lg:aspect-auto">
                        {featured.thumbnailUrl ? (
                          <img
                            src={featured.thumbnailUrl}
                            alt={title}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                            <Image className="h-12 w-12 text-muted-foreground/40" />
                          </div>
                        )}
                        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-white/20 bg-black/65 px-3 py-2 text-sm font-black text-white shadow-lg backdrop-blur">
                          <Trophy className="h-4 w-4 text-amber-300" />
                          #1 Top Performer
                        </div>
                      </div>
                      <div className="flex flex-col justify-center gap-4 p-5 sm:p-6">
                        <div>
                          <Badge className="mb-3 rounded-lg bg-primary/10 text-primary hover:bg-primary/10">
                            Featured content
                          </Badge>
                          <h3 className="text-lg font-black leading-snug tracking-tight sm:text-xl">
                            {title}
                          </h3>
                          {featured.title && featured.caption && (
                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                              {featured.caption}
                            </p>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
                          {featureStats.map((stat) => (
                            <div
                              key={stat.label}
                              className="rounded-xl border border-border/70 bg-card px-3 py-3"
                            >
                              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                {stat.label}
                              </p>
                              <p className="mt-1 text-base font-black">
                                {stat.value}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {featured.publishedAt
                              ? `Published ${new Date(featured.publishedAt).toLocaleDateString()}`
                              : "Publish date unavailable"}
                          </p>
                          {featured.url && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-xl"
                              asChild
                            >
                              <a
                                href={featured.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                View original
                                <ExternalLink className="ml-2 h-3.5 w-3.5" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );

                  const remaining = rankedContent.slice(1, 5);
                  return (
                    <>
                      {featuredCard}
                      {remaining.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-sm font-bold text-muted-foreground">
                            Other top performers
                          </h3>
                          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
                            {remaining.map((item, index) => {
                              const interactions = contentInteractions(
                                item,
                                activeContentPlatform.key,
                              );
                              const reach = contentReach(
                                item,
                                activeContentPlatform.key,
                              );
                              const engagementRate = contentEngagementRate(
                                item,
                                activeContentPlatform.key,
                              );
                              const indicator =
                                contentRanking === "engagementRate"
                                  ? engagementRate == null
                                    ? "Engagement rate unavailable"
                                    : `${engagementRate.toFixed(2)}% engagement rate`
                                  : contentRanking === "engagement"
                                    ? interactions == null
                                      ? "Interactions unavailable"
                                      : `${compactN(interactions)} interactions`
                                    : reach == null
                                      ? "Reach/views unavailable"
                                      : `${compactN(reach)} ${activeContentPlatform.key === "youtube" ? "views" : "reach"}`;
                              const row = (
                                <div className="flex items-center gap-3 px-3 py-3 transition-colors hover:bg-muted/40 sm:gap-4 sm:px-4">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-xs font-black text-muted-foreground">
                                    #{index + 2}
                                  </span>
                                  {item.thumbnailUrl ? (
                                    <img
                                      src={item.thumbnailUrl}
                                      alt=""
                                      className="h-14 w-20 shrink-0 rounded-lg bg-muted object-cover sm:h-16 sm:w-24"
                                    />
                                  ) : (
                                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-muted sm:h-16 sm:w-24">
                                      <Image className="h-5 w-5 text-muted-foreground/40" />
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-sm font-bold leading-snug">
                                      {item.title || item.caption || "Untitled content"}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {indicator}
                                      {contentRanking === "overall" &&
                                        interactions != null &&
                                        ` · ${compactN(interactions)} interactions`}
                                    </p>
                                  </div>
                                  {item.url && (
                                    <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                                  )}
                                </div>
                              );
                              return item.url ? (
                                <a
                                  key={item.id}
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block"
                                >
                                  {row}
                                </a>
                              ) : (
                                <div key={item.id}>{row}</div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
                {rankedContent.length < 5 && (
                  <p className="text-center text-xs text-muted-foreground">
                    Showing {rankedContent.length} of 5: the platform returned
                    only {rankedContent.length}{" "}
                    {rankedContent.length === 1 ? "item" : "items"} with
                    available analytics for this period.
                  </p>
                )}
              </div>
            )}
          </section>
        </TabsContent>

        {/* ── Rates ── */}
        <TabsContent
          value="rates"
          className="animate-in fade-in-50 duration-300"
        >
          {!profile.rates || profile.rates.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center rounded-2xl border border-dashed border-border">
              <CreditCard className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="font-bold text-muted-foreground">
                No rate card available
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.rates.map((rate) => (
                <div
                  key={rate.id}
                  className="group rounded-2xl border border-border bg-card p-5 space-y-4 hover:border-primary/30 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                        {rate.serviceType.replace("_", " ")}
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {rate.platforms.map((p) => (
                          <span key={p} className="px-1.5 py-0.5 rounded bg-muted border border-border text-[9px] font-bold">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                  </div>

                  {rate.serviceDescription && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {rate.serviceDescription}
                    </p>
                  )}

                  <div>
                    <p className="text-[10px] text-muted-foreground">
                      Package price
                    </p>
                    <p className="text-2xl font-black tracking-tight">
                      ₹
                      {new Intl.NumberFormat("en-IN").format(rate.basePriceInr)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />{" "}
                      {rate.deliveryDays
                        ? `${rate.deliveryDays} days`
                        : "Flexible"}
                    </span>
                    {rate.revisionsIncluded != null && (
                      <span>
                        {rate.revisionsIncluded} revision
                        {rate.revisionsIncluded !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  <Button
                    onClick={() => {
                      setOfferAmount(String(rate.basePriceInr));
                      setOfferOpen(true);
                    }}
                    className="w-full rounded-xl gradient-brand text-white font-bold h-10 border-0 shadow-sm shadow-primary/20 text-sm"
                  >
                    Select Package
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── Portfolio ── */}
        <TabsContent
          value="portfolio"
          className="animate-in fade-in-50 duration-300"
        >
          {!profile.portfolio || profile.portfolio.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center rounded-2xl border border-dashed border-border">
              <Image className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="font-bold text-muted-foreground">
                No portfolio items yet
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.portfolio.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-border bg-muted shadow-sm"
                >
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title || "Portfolio"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full gradient-brand opacity-20 flex items-center justify-center">
                      <Image className="h-12 w-12 text-primary/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-50 group-hover:opacity-80 transition-opacity" />
                  {item.isPinned && (
                    <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg bg-amber-500/80 backdrop-blur-sm px-2 py-1 text-[10px] font-bold text-white">
                      <Pin className="h-3 w-3" /> Featured
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-1 group-hover:translate-y-0 transition-transform">
                    <span className="text-[10px] font-bold uppercase text-white/70">
                      {platformLabel(item.platform)}
                    </span>
                    {item.title && (
                      <p className="text-white font-bold text-sm line-clamp-1 mt-0.5">
                        {item.title}
                      </p>
                    )}
                    {item.description && (
                      <p className="text-white/70 text-[11px] line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    )}
                    {item.publishedAt && (
                      <p className="text-white/50 text-[10px] mt-1">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="absolute top-3 right-3 h-8 w-8 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0">
                    <ExternalLink className="h-4 w-4" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── Reviews ── */}
        <TabsContent
          value="reviews"
          className="space-y-4 animate-in fade-in-50 duration-300"
        >
          {reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center rounded-2xl border border-dashed border-border bg-muted/30">
              <Star className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <p className="text-base font-bold mb-1">No reviews yet</p>
              <p className="text-sm text-muted-foreground">
                Reviews will appear here after completed deals.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start justify-between mb-4 pb-4 border-b border-border">
                <div>
                  <p className="text-sm font-bold text-muted-foreground">Average Rating</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4",
                            i < Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground/30"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold">
                      {(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)} / 5.0
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
              </div>
              {reviews.map((review) => (
                <div key={review.id} className="rounded-2xl border border-border bg-card p-4 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-3.5 w-3.5",
                            i < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground/20"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-foreground leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ── Offer Dialog ── */}
      <Dialog open={offerOpen} onOpenChange={setOfferOpen}>
        <DialogContent className="rounded-3xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Send deal offer
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Offering to <strong>{name}</strong>. They can accept, counter, or
              decline.
            </p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Offer amount (INR) <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">
                  ₹
                </span>
                <Input
                  type="number"
                  className="h-11 rounded-xl bg-muted/50 pl-8 font-bold text-base"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  placeholder="e.g. 50,000"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Message
              </Label>
              <textarea
                className="w-full min-h-[90px] rounded-xl bg-muted/50 border border-border/60 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                value={offerMessage}
                onChange={(e) => setOfferMessage(e.target.value)}
                placeholder="Tell the creator about your campaign…"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="ghost"
              className="rounded-xl h-11 font-bold flex-1"
              onClick={() => setOfferOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={offerBusy || !offerAmount}
              onClick={() => void submitOffer()}
              className="rounded-xl h-11 font-bold flex-1 gradient-brand text-white border-0 shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {offerBusy ? "Sending…" : "Send Offer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">
        {label}
      </p>
      <p className="text-xl font-black tracking-tight mt-1">{value}</p>
    </div>
  );
}
