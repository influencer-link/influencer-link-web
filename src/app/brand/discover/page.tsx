"use client";

export const dynamic = "force-dynamic";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import VerificationGate from "@/components/brand/VerificationGate";
import RequestState from "@/components/influencehub/RequestState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search, SlidersHorizontal, X, Sparkles, Users, BookmarkCheck,
  CheckCircle2, ChevronRight, ChevronDown, LayoutGrid, List,
  Zap, ArrowUpDown, Megaphone, ArrowLeft, Loader2,
} from "lucide-react";
import {
  addBrandShortlistAction,
  brandDiscoverAction,
  createBrandDealRequestAction,
  getBrandShortlistAction,
  getBrandCampaignsAction,
  removeBrandShortlistAction,
  inviteBrandCampaignAction,
  getBrandCampaignAction,
} from "@/actions/brand-actions";
import { formatFollowerCount } from "@/lib/influencer-api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  "Fashion", "Tech", "Food", "Fitness", "Beauty", "Travel",
  "Lifestyle", "Gaming", "Finance", "Education", "Comedy", "Music",
  "Health", "Parenting", "Sports", "Automotive",
];

const FOLLOWER_PRESETS = [
  { label: "1K+", value: 1_000 },
  { label: "10K+", value: 10_000 },
  { label: "50K+", value: 50_000 },
  { label: "100K+", value: 100_000 },
  { label: "500K+", value: 500_000 },
  { label: "1M+", value: 1_000_000 },
];

const PRICE_PRESETS = [
  { label: "Under ₹5K", value: 5_000 },
  { label: "Under ₹25K", value: 25_000 },
  { label: "Under ₹50K", value: 50_000 },
  { label: "Under ₹1L", value: 100_000 },
];

const ENGAGEMENT_PRESETS = [
  { label: "1%+", value: 1 },
  { label: "3%+", value: 3 },
  { label: "5%+", value: 5 },
  { label: "10%+", value: 10 },
];

const SERVICE_TYPE_OPTIONS = [
  { value: "SHORT_VIDEO", label: "Short Video" },
  { value: "LONG_VIDEO", label: "Long Video" },
  { value: "IMAGE_POST", label: "Image Post" },
  { value: "STORY_STATUS", label: "Story / Status" },
  { value: "CAROUSEL", label: "Carousel Post" },
  { value: "LIVE_STREAM", label: "Live Stream" },
];

const SORT_OPTIONS = [
  { value: "default", label: "Best Match" },
  { value: "followers_high", label: "Most Followed" },
  { value: "engagement_high", label: "Highest Engagement" },
  { value: "price_low", label: "Price: Low → High" },
  { value: "price_high", label: "Price: High → Low" },
  { value: "newest", label: "Newest Creators" },
  { value: "recently_active", label: "Recently Active" },
  { value: "portfolio_rich", label: "Best Portfolio" },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type DiscoverItem = {
  id: string;
  userId: string;
  displayName: string | null;
  username: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  country: string | null;
  categories: string[];
  isVerified: boolean;
  avgEngagementRate: number | null;
  socialSummary: { totalFollowers: number; connectedCount: number };
  pricingHint: { minBasePriceInr: number | null };
  portfolio?: Array<{ id: string; thumbnailUrl?: string | null }>;
};

// ─── Main Component ───────────────────────────────────────────────────────────

type CampaignOption = { id: string; title: string };

function BrandDiscoverPageInner() {
  const searchParams = useSearchParams();
  const urlCampaignId = searchParams.get("campaignId");

  // campaign mode state — can come from URL or from the picker dropdown
  const [pickedCampaignId, setPickedCampaignId] = useState<string | null>(null);
  const [campaignTitle, setCampaignTitle] = useState<string | null>(null);
  const [invitedIds, setInvitedIds] = useState<Set<string>>(new Set());
  const [invitingId, setInvitingId] = useState<string | null>(null);

  // published campaigns list for the selector
  const [publishedCampaigns, setPublishedCampaigns] = useState<CampaignOption[]>([]);
  const [campaignPickerOpen, setCampaignPickerOpen] = useState(false);

  const campaignId = urlCampaignId ?? pickedCampaignId;

  // load published campaigns once
  useEffect(() => {
    getBrandCampaignsAction()
      .then((res) => {
        const campaigns = (res.campaigns ?? []) as Array<{ id: string; title: string; status: string }>;
        setPublishedCampaigns(campaigns.filter((c) => c.status === "PUBLISHED").map((c) => ({ id: c.id, title: c.title })));
      })
      .catch(() => {});
  }, []);

  // fetch campaign title when campaignId changes
  useEffect(() => {
    if (!campaignId) { setCampaignTitle(null); return; }
    getBrandCampaignAction(campaignId)
      .then((r) => setCampaignTitle(r.campaign.title))
      .catch(() => {});
  }, [campaignId]);

  const selectCampaign = (c: CampaignOption) => {
    setPickedCampaignId(c.id);
    setCampaignTitle(c.title);
    setInvitedIds(new Set());
    setCampaignPickerOpen(false);
  };

  const clearCampaign = () => {
    setPickedCampaignId(null);
    setCampaignTitle(null);
    setInvitedIds(new Set());
  };

  const handleCampaignInvite = async (userId: string) => {
    if (!campaignId) return;
    setInvitingId(userId);
    try {
      await inviteBrandCampaignAction(campaignId, { influencerUserId: userId });
      setInvitedIds((prev) => new Set(prev).add(userId));
      toast.success("Invite sent!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send invite.");
    } finally { setInvitingId(null); }
  };

  // search & filters
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [platform, setPlatform] = useState<"" | "META" | "YOUTUBE">("");
  const [minFollowers, setMinFollowers] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [minEngagement, setMinEngagement] = useState<number | "">("");
  const [serviceType, setServiceType] = useState<string>("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(true);
  const [sortOpen, setSortOpen] = useState(false);

  // results
  const [results, setResults] = useState<DiscoverItem[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // shortlist
  const [shortlisted, setShortlisted] = useState<Set<string>>(new Set());

  // offer dialog
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerUserId, setOfferUserId] = useState<string | null>(null);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerBusy, setOfferBusy] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  // load shortlist once
  useEffect(() => {
    getBrandShortlistAction()
      .then((s) => {
        const ids = new Set(s.items.map((i: { userId?: string }) => i.userId).filter(Boolean) as string[]);
        setShortlisted(ids);
      })
      .catch(() => {});
  }, []);

  // fetch results when filters change
  useEffect(() => {
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const query: Record<string, string | number | undefined> = {
          page: 1,
          limit: 30,
          sort: sort === "default" ? undefined : sort,
        };
        if (search.trim()) query.q = search.trim();
        if (platform) query.platform = platform;
        if (selectedCategories.length === 1) query.category = selectedCategories[0];
        if (selectedCategories.length > 1) query.categories = selectedCategories.join(",");
        if (typeof minFollowers === "number" && minFollowers > 0) query.minFollowers = minFollowers;
        if (typeof maxPrice === "number" && maxPrice > 0) query.maxPrice = maxPrice;
        if (typeof minEngagement === "number" && minEngagement > 0) query.minEngagement = minEngagement;
        if (serviceType) query.serviceType = serviceType;
        if (verifiedOnly) query.verifiedOnly = "true";

        const payload = await brandDiscoverAction(query);
        setTotal(payload.meta?.total ?? null);
        setResults(payload.items);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load creators.");
        setResults([]);
        setTotal(null);
      } finally {
        setIsLoading(false);
      }
    };
    void run();
  }, [search, platform, selectedCategories, minFollowers, maxPrice, minEngagement, verifiedOnly, sort, tick]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const handleShortlist = useCallback(async (userId: string, add: boolean) => {
    try {
      if (add) {
        await addBrandShortlistAction(userId);
        setShortlisted((p) => new Set(p).add(userId));
        toast.success("Saved to shortlist.");
      } else {
        await removeBrandShortlistAction(userId);
        setShortlisted((p) => { const n = new Set(p); n.delete(userId); return n; });
        toast.success("Removed from shortlist.");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Shortlist update failed.");
    }
  }, []);

  const openOffer = useCallback((userId: string) => {
    setOfferUserId(userId);
    setOfferAmount("");
    setOfferMessage("");
    setOfferOpen(true);
  }, []);

  const submitOffer = async () => {
    if (!offerUserId) return;
    const amt = Number.parseInt(offerAmount, 10);
    if (!Number.isFinite(amt) || amt <= 0) { toast.error("Enter a valid amount (INR)."); return; }
    setOfferBusy(true);
    try {
      await createBrandDealRequestAction({
        influencerUserId: offerUserId,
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

  const clearAll = () => {
    setSearch("");
    setSelectedCategories([]);
    setPlatform("");
    setMinFollowers("");
    setMaxPrice("");
    setMinEngagement("");
    setVerifiedOnly(false);
    setServiceType("");
    setSort("default");
  };

  const activeFilterCount = [
    selectedCategories.length > 0,
    platform !== "",
    minFollowers !== "",
    maxPrice !== "",
    minEngagement !== "",
    serviceType !== "",
    verifiedOnly,
    sort !== "default",
  ].filter(Boolean).length;

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Best Match";

  return (
    <VerificationGate feature="influencer discovery">
      <div className="flex flex-col gap-6 pb-10 animate-in fade-in slide-in-from-bottom-3 duration-500">

        {/* ── Campaign selector / active campaign banner ── */}
        {campaignId ? (
          <div className="flex items-center gap-4 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Megaphone className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-0.5">Inviting for campaign</p>
              <p className="text-sm font-bold text-foreground truncate">
                {campaignTitle ?? "Loading…"} — click <span className="text-primary">Invite</span> on any creator
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              {urlCampaignId ? (
                <Link
                  href={`/brand/campaigns/${campaignId}`}
                  className="flex items-center gap-1.5 rounded-xl border border-primary/20 bg-background px-3 py-2 text-xs font-bold text-primary hover:bg-primary/5 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to campaign
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={clearCampaign}
                  className="flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
                >
                  <X className="h-3.5 w-3.5" /> Clear
                </button>
              )}
              {/* Switch campaign */}
              {!urlCampaignId && publishedCampaigns.length > 1 && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCampaignPickerOpen((v) => !v)}
                    className="flex items-center gap-1.5 rounded-xl border border-primary/20 bg-background px-3 py-2 text-xs font-bold text-primary hover:bg-primary/5 transition-colors"
                  >
                    Switch <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {campaignPickerOpen && (
                    <div className="absolute right-0 top-full mt-1 z-50 w-64 rounded-2xl border border-border bg-card shadow-xl py-2 animate-in fade-in slide-in-from-top-2 duration-150">
                      {publishedCampaigns.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => selectCampaign(c)}
                          className={cn(
                            "flex items-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-left hover:bg-muted transition-colors",
                            c.id === campaignId ? "text-primary" : "text-foreground",
                          )}
                        >
                          <Megaphone className="h-3.5 w-3.5 shrink-0 opacity-60" />
                          <span className="truncate">{c.title}</span>
                          {c.id === campaignId && <CheckCircle2 className="h-3.5 w-3.5 ml-auto text-primary" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : publishedCampaigns.length > 0 ? (
          /* ── Campaign picker (no active campaign) ── */
          <div className="relative flex items-center gap-4 rounded-2xl border border-border bg-card/70 px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
              <Megaphone className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Invite for a campaign</p>
              <p className="text-sm text-muted-foreground">Select a published campaign to invite creators directly from here</p>
            </div>
            <div className="shrink-0 relative">
              <button
                type="button"
                onClick={() => setCampaignPickerOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
              >
                Select campaign <ChevronDown className="h-4 w-4" />
              </button>
              {campaignPickerOpen && (
                <div className="absolute right-0 top-full mt-1 z-50 w-72 rounded-2xl border border-border bg-card shadow-xl py-2 animate-in fade-in slide-in-from-top-2 duration-150">
                  {publishedCampaigns.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectCampaign(c)}
                      className="flex items-center gap-2 w-full px-4 py-3 text-sm font-semibold text-left hover:bg-muted transition-colors text-foreground"
                    >
                      <Megaphone className="h-4 w-4 shrink-0 text-primary/60" />
                      <span className="truncate">{c.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* ── Hero ── */}
        <section className="relative rounded-3xl overflow-hidden bg-card border border-border p-8 md:p-10">
          <div className="absolute inset-0 gradient-brand opacity-5" />
          <div className="absolute top-0 right-0 w-64 h-64 gradient-brand opacity-10 blur-3xl rounded-full translate-x-1/3 -translate-y-1/3" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1 space-y-3">
              <Badge className="bg-primary/10 text-primary border-primary/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                <Sparkles className="h-3 w-3 mr-1.5 fill-primary/30" /> Creator Marketplace
              </Badge>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
                Find your perfect <span className="gradient-text">creator</span>
              </h1>
              <p className="text-muted-foreground text-sm max-w-md">
                Browse verified influencers on Instagram & YouTube — filter by audience, niche, budget, and engagement.
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              {shortlisted.size > 0 && (
                <Link href="/brand/shortlist" className="flex items-center gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 hover:bg-primary/10 transition-colors">
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs font-bold text-primary">{shortlisted.size} shortlisted</p>
                    <p className="text-[10px] text-muted-foreground">View list →</p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* ── Search bar ── */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            ref={searchRef}
            placeholder="Search by name, handle, bio, or niche…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 pl-11 pr-10 rounded-2xl border-border bg-card text-sm focus-visible:ring-primary/30"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-6">
          {/* ── Filter Sidebar ── */}
          <aside className={cn(
            "shrink-0 transition-all duration-300 overflow-hidden",
            showFilters ? "w-72 opacity-100" : "w-0 opacity-0",
          )}>
            <div className="w-72 space-y-6 sticky top-6">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-6">

                {/* Platform */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Platform</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "" as const, label: "All" },
                      { value: "META" as const, label: "Instagram" },
                      { value: "YOUTUBE" as const, label: "YouTube" },
                    ].map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPlatform(p.value)}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs font-bold transition-all",
                          platform === p.value
                            ? "border-primary bg-primary text-white shadow-md shadow-primary/20"
                            : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Categories</p>
                    {selectedCategories.length > 0 && (
                      <button type="button" onClick={() => setSelectedCategories([])} className="text-[10px] text-primary hover:underline">Clear</button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all",
                            active
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-transparent text-muted-foreground hover:border-primary/40 hover:text-foreground",
                          )}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Followers */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Min Followers</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FOLLOWER_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setMinFollowers(minFollowers === p.value ? "" : p.value)}
                        className={cn(
                          "rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all",
                          minFollowers === p.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-transparent text-muted-foreground hover:border-primary/40",
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <Input
                    type="number"
                    placeholder="Custom min…"
                    value={typeof minFollowers === "number" ? String(minFollowers) : ""}
                    onChange={(e) => setMinFollowers(e.target.value ? Number(e.target.value) : "")}
                    className="h-9 rounded-xl text-xs bg-background border-border"
                  />
                </div>

                {/* Max Price */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Max Budget (₹)</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRICE_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setMaxPrice(maxPrice === p.value ? "" : p.value)}
                        className={cn(
                          "rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all",
                          maxPrice === p.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-transparent text-muted-foreground hover:border-primary/40",
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <Input
                    type="number"
                    placeholder="Custom max…"
                    value={typeof maxPrice === "number" ? String(maxPrice) : ""}
                    onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : "")}
                    className="h-9 rounded-xl text-xs bg-background border-border"
                  />
                </div>

                {/* Service Type */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Service Type</p>
                  <select
                    className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-xs font-semibold ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                  >
                    <option value="">Any Service</option>
                    {SERVICE_TYPE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                {/* Engagement */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Min Engagement Rate</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ENGAGEMENT_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setMinEngagement(minEngagement === p.value ? "" : p.value)}
                        className={cn(
                          "rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all",
                          minEngagement === p.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-transparent text-muted-foreground hover:border-primary/40",
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Verified only */}
                <button
                  type="button"
                  onClick={() => setVerifiedOnly((v) => !v)}
                  className={cn(
                    "flex items-center gap-3 w-full rounded-xl border p-3 transition-all text-left",
                    verifiedOnly
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:border-primary/30",
                  )}
                >
                  <CheckCircle2 className={cn("h-4 w-4", verifiedOnly ? "text-primary" : "text-muted-foreground")} />
                  <div>
                    <p className={cn("text-xs font-bold", verifiedOnly ? "text-primary" : "text-foreground")}>Verified creators only</p>
                    <p className="text-[10px] text-muted-foreground">Platform-verified profiles</p>
                  </div>
                </button>

                {/* Clear all */}
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="flex items-center gap-2 w-full rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs font-bold text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <X className="h-3 w-3" /> Clear all filters
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* ── Main Content ── */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* Toolbar */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all",
                  showFilters
                    ? "border-primary/40 bg-primary/5 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30",
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Active pills */}
              {selectedCategories.map((cat) => (
                <FilterPill key={cat} label={cat} onRemove={() => toggleCategory(cat)} />
              ))}
              {platform && (
                <FilterPill label={platform === "META" ? "Instagram" : "YouTube"} onRemove={() => setPlatform("")} />
              )}
              {minFollowers !== "" && (
                <FilterPill label={`≥ ${formatFollowerCount(Number(minFollowers))}`} onRemove={() => setMinFollowers("")} />
              )}
              {maxPrice !== "" && (
                <FilterPill label={`≤ ₹${Number(maxPrice).toLocaleString()}`} onRemove={() => setMaxPrice("")} />
              )}
              {minEngagement !== "" && (
                <FilterPill label={`≥ ${minEngagement}% eng.`} onRemove={() => setMinEngagement("")} />
              )}
              {serviceType && (
                <FilterPill label={SERVICE_TYPE_OPTIONS.find(o => o.value === serviceType)?.label || serviceType} onRemove={() => setServiceType("")} />
              )}
              {verifiedOnly && (
                <FilterPill label="Verified only" onRemove={() => setVerifiedOnly(false)} />
              )}

              <div className="ml-auto flex items-center gap-2">
                {/* Sort dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSortOpen((v) => !v)}
                    className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground hover:border-primary/30 hover:text-foreground transition-all"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    {currentSortLabel}
                  </button>
                  {sortOpen && (
                    <div className="absolute right-0 top-full mt-1 z-50 w-48 rounded-2xl border border-border bg-card shadow-xl py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                      {SORT_OPTIONS.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => { setSort(o.value); setSortOpen(false); }}
                          className={cn(
                            "flex items-center justify-between w-full px-3 py-2 text-xs font-semibold hover:bg-muted transition-colors",
                            sort === o.value ? "text-primary" : "text-foreground",
                          )}
                        >
                          {o.label}
                          {sort === o.value && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* View toggle */}
                <div className="flex rounded-xl border border-border overflow-hidden bg-card">
                  <button type="button" onClick={() => setViewMode("grid")} className={cn("px-2.5 py-2 transition-colors", viewMode === "grid" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground")}>
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => setViewMode("list")} className={cn("px-2.5 py-2 transition-colors", viewMode === "list" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground")}>
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Result count */}
            <div className="flex items-center gap-2 min-h-5">
              {!isLoading && (
                <p className="text-xs text-muted-foreground">
                  {total != null
                    ? `${results.length} of ${total} creators`
                    : `${results.length} creators`}
                </p>
              )}
              {isLoading && <p className="text-xs text-muted-foreground animate-pulse">Searching…</p>}
            </div>

            <RequestState
              loading={isLoading}
              error={error}
              onRetry={() => setTick((p) => p + 1)}
              loadingLabel="Finding creators…"
            />

            {/* Grid */}
            {!isLoading && results.length > 0 && (
              <div className={cn(
                viewMode === "grid"
                  ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-3",
              )}>
                {results.map((item) => (
                  <CreatorCard
                    key={item.id}
                    item={item}
                    isShortlisted={shortlisted.has(item.userId)}
                    onShortlist={handleShortlist}
                    onOffer={openOffer}
                    viewMode={viewMode}
                    campaignId={campaignId ?? undefined}
                    isInvited={invitedIds.has(item.userId)}
                    isInviting={invitingId === item.userId}
                    onInvite={handleCampaignInvite}
                  />
                ))}
              </div>
            )}

            {/* Empty */}
            {!isLoading && results.length === 0 && !error && (
              <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border border-dashed border-border">
                <div className="mb-4 h-14 w-14 rounded-2xl gradient-brand opacity-20 flex items-center justify-center">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <p className="text-base font-bold mb-1">No creators found</p>
                <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                  Try adjusting your filters or broadening your search.
                </p>
                <Button variant="outline" size="sm" onClick={clearAll} className="rounded-xl px-6 h-10 font-semibold">
                  <X className="h-4 w-4 mr-2" /> Reset filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Offer Dialog ── */}
      <Dialog open={offerOpen} onOpenChange={setOfferOpen}>
        <DialogContent className="rounded-3xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Send deal offer</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              The creator will receive your offer and can accept, counter, or decline.
            </p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Offer amount (INR) <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-sm">₹</span>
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
              <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Message</Label>
              <textarea
                className="w-full min-h-[90px] rounded-xl bg-muted/50 border border-border/60 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                value={offerMessage}
                onChange={(e) => setOfferMessage(e.target.value)}
                placeholder="Tell the creator about your campaign…"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button variant="ghost" className="rounded-xl h-11 font-bold flex-1" onClick={() => setOfferOpen(false)}>Cancel</Button>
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
    </VerificationGate>
  );
}

export default function BrandDiscoverPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <BrandDiscoverPageInner />
    </Suspense>
  );
}

// ─── Creator Card ─────────────────────────────────────────────────────────────

function CreatorCard({
  item, isShortlisted, onShortlist, onOffer, viewMode,
  campaignId, isInvited, isInviting, onInvite,
}: {
  item: DiscoverItem;
  isShortlisted: boolean;
  onShortlist: (userId: string, add: boolean) => void;
  onOffer: (userId: string) => void;
  viewMode: "grid" | "list";
  campaignId?: string;
  isInvited?: boolean;
  isInviting?: boolean;
  onInvite?: (userId: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const name = item.displayName || item.username || "Creator";
  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const followers = formatFollowerCount(item.socialSummary.totalFollowers);
  const price = item.pricingHint.minBasePriceInr;
  const engagement = item.avgEngagementRate;

  const handleShortlist = async () => {
    setBusy(true);
    await onShortlist(item.userId, !isShortlisted);
    setBusy(false);
  };

  if (viewMode === "list") {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/30 transition-all group">
        <Avatar className="h-12 w-12 shrink-0 rounded-2xl">
          <AvatarImage src={item.avatarUrl ?? ""} className="object-cover" />
          <AvatarFallback className="gradient-brand text-white font-bold text-sm rounded-2xl">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-bold text-sm truncate">{name}</p>
            {item.isVerified && <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />}
          </div>
          <p className="text-xs text-muted-foreground truncate">@{item.username} · {item.country || "—"}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            {item.categories.slice(0, 3).map((c) => (
              <span key={c} className="text-[10px] font-semibold text-muted-foreground border border-border rounded-md px-1.5 py-0.5">{c}</span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-6 text-center shrink-0 hidden sm:flex">
          <div>
            <p className="text-sm font-black">{followers}</p>
            <p className="text-[10px] text-muted-foreground">Followers</p>
          </div>
          {engagement != null && (
            <div>
              <p className="text-sm font-black text-emerald-600">{engagement.toFixed(1)}%</p>
              <p className="text-[10px] text-muted-foreground">Eng. Rate</p>
            </div>
          )}
          {price != null && (
            <div>
              <p className="text-sm font-black text-primary">₹{price >= 1000 ? `${(price / 1000).toFixed(0)}K` : price}</p>
              <p className="text-[10px] text-muted-foreground">From</p>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={handleShortlist}
            className={cn(
              "rounded-xl border p-2 transition-all",
              isShortlisted
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            <BookmarkCheck className="h-4 w-4" />
          </button>
          {campaignId ? (
            <Button
              size="sm"
              disabled={isInvited || isInviting}
              onClick={() => onInvite?.(item.userId)}
              className={cn(
                "rounded-xl h-9 px-4 text-xs font-bold border-0 shadow-sm",
                isInvited ? "bg-emerald-500 text-white" : "gradient-brand text-white shadow-primary/20",
              )}
            >
              {isInviting ? "…" : isInvited ? <><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Invited</> : <><Megaphone className="h-3.5 w-3.5 mr-1" />Invite</>}
            </Button>
          ) : (
            <Link href={`/brand/discover/${item.id}`}>
              <Button size="sm" className="rounded-xl gradient-brand text-white border-0 h-9 px-4 text-xs font-bold shadow-sm shadow-primary/20">
                View <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all group">
      {/* Card header: cover photo + portfolio strip */}
      <div className="relative h-32 bg-muted overflow-hidden">
        {/* Cover photo as background */}
        {item.coverUrl ? (
          <img src={item.coverUrl} alt="Cover" className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="absolute inset-0 gradient-brand opacity-20" />
        )}
        {/* Portfolio thumbnails as a bottom strip when cover is present */}
        {item.portfolio && item.portfolio.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 flex h-10 border-t border-white/10">
            {item.portfolio.slice(0, 3).map((p, i) => (
              <div key={p.id} className={cn("flex-1 overflow-hidden", i > 0 && "border-l border-white/10")}>
                {p.thumbnailUrl ? (
                  <img src={p.thumbnailUrl} alt="" className="h-full w-full object-cover opacity-80" />
                ) : (
                  <div className="h-full bg-black/20" />
                )}
              </div>
            ))}
          </div>
        )}
        {/* Shortlist button */}
        <button
          type="button"
          disabled={busy}
          onClick={handleShortlist}
          className={cn(
            "absolute top-3 right-3 rounded-xl border p-2 backdrop-blur-sm transition-all shadow-sm",
            isShortlisted
              ? "border-primary/50 bg-primary/80 text-white"
              : "border-white/30 bg-black/20 text-white hover:bg-black/40",
          )}
        >
          <BookmarkCheck className="h-3.5 w-3.5" />
        </button>
        {item.isVerified && (
          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/80 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
            <CheckCircle2 className="h-3 w-3" /> Verified
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10 shrink-0 rounded-xl ring-2 ring-card -mt-7 shadow-lg">
            <AvatarImage src={item.avatarUrl ?? ""} className="object-cover" />
            <AvatarFallback className="gradient-brand text-white font-bold text-xs rounded-xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm leading-tight">{name}</p>
            <p className="text-xs text-muted-foreground">@{item.username}</p>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1">
          {item.categories.slice(0, 3).map((c) => (
            <span key={c} className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">{c}</span>
          ))}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border">
          <div className="text-center">
            <p className="text-sm font-black">{followers}</p>
            <p className="text-[9px] text-muted-foreground font-medium uppercase">Followers</p>
          </div>
          <div className="text-center border-x border-border">
            <p className="text-sm font-black text-emerald-600">
              {engagement != null ? `${engagement.toFixed(1)}%` : "—"}
            </p>
            <p className="text-[9px] text-muted-foreground font-medium uppercase">Eng. Rate</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-black text-primary">
              {price != null ? `₹${price >= 1000 ? `${Math.round(price / 1000)}K` : price}` : "—"}
            </p>
            <p className="text-[9px] text-muted-foreground font-medium uppercase">From</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            href={campaignId ? `/brand/discover/${item.id}?campaignId=${campaignId}` : `/brand/discover/${item.id}`}
            className="flex-1"
          >
            <Button size="sm" variant="outline" className="w-full rounded-xl h-9 text-xs font-bold">
              View Profile
            </Button>
          </Link>
          {campaignId ? (
            <Button
              size="sm"
              disabled={isInvited || isInviting}
              onClick={() => onInvite?.(item.userId)}
              className={cn(
                "flex-1 rounded-xl h-9 text-xs font-bold border-0 shadow-sm",
                isInvited ? "bg-emerald-500 text-white shadow-emerald-500/20" : "gradient-brand text-white shadow-primary/20",
              )}
            >
              {isInviting ? <Loader2 className="h-3 w-3 animate-spin" /> : isInvited ? <><CheckCircle2 className="h-3 w-3 mr-1" />Invited</> : <><Megaphone className="h-3 w-3 mr-1" />Invite</>}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => onOffer(item.userId)}
              className="flex-1 rounded-xl h-9 text-xs font-bold gradient-brand text-white border-0 shadow-sm shadow-primary/20"
            >
              <Zap className="h-3 w-3 mr-1" /> Offer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Filter Pill ──────────────────────────────────────────────────────────────

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[11px] font-semibold text-primary">
      {label}
      <button type="button" onClick={onRemove} className="hover:opacity-60 transition-opacity ml-0.5">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
