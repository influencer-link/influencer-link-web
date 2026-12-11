"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatsCard from "@/components/influencehub/StatsCard";
import RequestState from "@/components/influencehub/RequestState";
import CampaignCard, {
  type Campaign,
} from "@/components/influencehub/CampaignCard";
import {
  Megaphone,
  Handshake,
  Heart,
  TrendingUp,
  Bell,
  ArrowRight,
  Clock,
  type LucideIcon, // Added this import for typing the recent deals array
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBrandSession } from "@/contexts/brand-session";
import {
  getBrandCampaignsAction,
  getBrandDealsAction,
  getBrandNotificationsAction,
  getBrandShortlistAction,
  brandDiscoverAction,
  createBrandDealRequestAction,
  mapCampaignStatusToUi,
  type BrandCampaignDto,
} from "@/actions/brand-actions";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import InfluencerCard, {
  type Influencer,
} from "@/components/influencehub/InfluencerCard";
import { toast } from "sonner";

function mapCampaign(c: BrandCampaignDto): Campaign {
  const deadline =
    c.endDate != null
      ? new Date(c.endDate).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "—";
  return {
    id: c.id,
    title: c.title,
    objective: c.objective || c.description.slice(0, 80) || "Campaign",
    budgetMin: c.budgetMin ?? 0,
    budgetMax: c.budgetMax ?? 0,
    currency: c.currency,
    deadline,
    status: mapCampaignStatusToUi(c.status),
    inviteCount: c._count?.invites ?? 0,
    dealsCount: c._count?.deals ?? 0,
  };
}

export default function BrandDashboardPage() {
  const { user, brand, loading: sessionLoading } = useBrandSession();

  // --- ADDED MISSING STATE DECLARATIONS ---
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeCamp, setActiveCamp] = useState(0);
  const [openDeals, setOpenDeals] = useState(0);
  const [shortlistN, setShortlistN] = useState(0);
  const [notifUnread, setNotifUnread] = useState(0);
  const [recommended, setRecommended] = useState<Influencer[]>([]);
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerUserId, setOfferUserId] = useState<string | null>(null);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerBusy, setOfferBusy] = useState(false);
  const [recent, setRecent] = useState<
    {
      icon: LucideIcon;
      text: string;
      time: string;
      color: string;
      dealId: string;
    }[]
  >([]);
  // ----------------------------------------

  const load = async () => {
    setPageLoading(true);
    setPageError(null);
    try {
      const [campRes, dealRes, shortRes, notifRes, discRes] = await Promise.all(
        [
          getBrandCampaignsAction(),
          getBrandDealsAction(),
          getBrandShortlistAction(),
          getBrandNotificationsAction(),
          brandDiscoverAction({ limit: 3, sort: "followers_high" }),
        ],
      );

      const camps = campRes.campaigns ?? [];
      setCampaigns(camps.slice(0, 4).map(mapCampaign));
      setActiveCamp(camps.filter((c) => c.status === "PUBLISHED").length);

      const deals = dealRes.deals ?? [];
      setOpenDeals(
        deals.filter(
          (d) => d.status !== "COMPLETED" && d.status !== "CANCELLED",
        ).length,
      );

      setShortlistN(shortRes.items?.length ?? 0);
      setNotifUnread(notifRes.unreadCount ?? 0);

      setRecent(
        deals.slice(0, 3).map((d) => ({
          icon: Handshake,
          text: `${d.influencerUser?.influencerProfile?.displayName || d.influencerUser?.influencerProfile?.username || "Creator"} — ${d.status.replaceAll("_", " ").toLowerCase()}`,
          time: new Date(d.updatedAt).toLocaleString(),
          color: "text-amber-400",
          dealId: d.id,
        })),
      );

      const shortlistedIds = new Set((shortRes.items ?? []).map((i) => i.userId));

      const mappedRecs = discRes.items.slice(0, 3).map(
        (row) =>
          ({
            id: row.id,
            influencerUserId: row.userId,
            name: row.displayName || row.username || "Creator",
            handle: row.username || row.userId.slice(0, 8),
            avatar: row.avatarUrl ?? undefined,
            cover: row.coverUrl ?? undefined,
            location: row.country || "—",
            categories: row.categories?.length ? row.categories : ["General"],
            verificationLevel: row.isVerified ? "L1" : "unverified",
            platforms: [{ platform: "instagram", followers: "—" }],
            engagementRate: row.avgEngagementRate ?? 0,
            basePrice: row.pricingHint.minBasePriceInr ?? 0,
            currency: "INR",
            bio: row.bio || "No bio yet.",
            portfolio: row.portfolio,
            isShortlisted: shortlistedIds.has(row.userId),
          }) as Influencer,
      );
      setRecommended(mappedRecs);
    } catch (e) {
      setCampaigns([]);
      setPageError(
        e instanceof Error ? e.message : "Could not load dashboard.",
      );
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const greeting = brand?.name || user?.email || "there";

  const openOffer = (influencerUserId: string) => {
    setOfferUserId(influencerUserId);
    setOfferAmount("");
    setOfferMessage("");
    setOfferOpen(true);
  };

  const submitOffer = async () => {
    if (!offerUserId) return;

    const amountInr = Number.parseInt(offerAmount, 10);
    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      toast.error("Enter a valid amount (INR).");
      return;
    }

    setOfferBusy(true);
    try {
      await createBrandDealRequestAction({
        influencerUserId: offerUserId,
        amountInr,
        ...(offerMessage.trim() ? { message: offerMessage.trim() } : {}),
      });
      toast.success("Deal request sent!");
      setOfferOpen(false);
      setOpenDeals((count) => count + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not send offer.",
      );
    } finally {
      setOfferBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[2rem] font-black tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Welcome back,{" "}
            <span className="font-bold text-foreground">{greeting}</span>
            {sessionLoading ? "…" : ""}
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/brand/discover">
            <Button
              variant="outline"
              className="rounded-xl border-2 font-bold h-11 px-6"
            >
              Browse Marketplace
            </Button>
          </Link>
          <Link href="/brand/campaigns/new">
            <Button className="rounded-xl gradient-brand border-0 text-white font-bold h-11 px-6 shadow-lg shadow-primary/20">
              <Megaphone className="mr-2 h-4 w-4" /> New campaign
            </Button>
          </Link>
        </div>
      </div>

      <RequestState
        loading={pageLoading}
        error={pageError}
        onRetry={() => void load()}
        loadingLabel="Loading dashboard..."
      />

      {!pageLoading && !pageError ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Active campaigns"
              value={String(activeCamp)}
              change={0}
              icon={<Megaphone className="h-5 w-5" />}
              gradient
            />
            <StatsCard
              title="Open deals"
              value={String(openDeals)}
              change={0}
              icon={<Handshake className="h-5 w-5" />}
            />
            <StatsCard
              title="Shortlisted"
              value={String(shortlistN)}
              change={0}
              icon={<Heart className="h-5 w-5" />}
            />
            <StatsCard
              title="Unread alerts"
              value={String(notifUnread)}
              change={0}
              icon={<Bell className="h-5 w-5" />}
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              {/* Recommended Creators */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Top creators for you
                  </h2>
                  <Link href="/brand/discover">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-primary font-bold"
                    >
                      View Marketplace{" "}
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {recommended.map((inf) => (
                    <InfluencerCard
                      key={inf.id}
                      influencer={inf}
                      onInvite={openOffer}
                      profileHref={`/brand/discover/${inf.id}`}
                    />
                  ))}
                </div>
              </section>

              {/* Campaigns */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Your campaigns</h2>
                  <Link href="/brand/campaigns">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-primary font-bold"
                    >
                      View all <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
                <div className="grid gap-4">
                  {campaigns.length ? (
                    campaigns.map((c) => (
                      <CampaignCard key={c.id} campaign={c} />
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border p-12 text-center">
                      <Megaphone className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
                      <p className="text-sm font-medium text-foreground mb-1">
                        No campaigns active
                      </p>
                      <p className="text-xs text-muted-foreground mb-6">
                        Start your first campaign to connect with creators.
                      </p>
                      <Link href="/brand/campaigns/new">
                        <Button
                          variant="outline"
                          className="rounded-xl h-9 text-xs border-2"
                        >
                          Create Campaign
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <section>
                <h2 className="mb-4 text-lg font-bold">Deal Activity</h2>
                <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
                  {recent.length ? (
                    recent.map((item, i) => (
                      <Link
                        key={i}
                        href={`/brand/deals?deal=${item.dealId}`}
                        className="flex items-start gap-3 border-b border-border/50 pb-4 last:border-0 last:pb-0 group/deal hover:bg-muted/30 -mx-1 px-1 rounded-xl transition-colors"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted group-hover/deal:bg-primary/10 transition-colors">
                          <item.icon className={`h-4.5 w-4.5 ${item.color}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold leading-relaxed text-foreground group-hover/deal:text-primary transition-colors">
                            {item.text}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-[10px] text-muted-foreground">
                              {item.time}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover/deal:opacity-100 transition-opacity shrink-0 mt-0.5" />
                      </Link>
                    ))
                  ) : (
                    <div className="py-8 text-center">
                      <Clock className="mx-auto h-10 w-10 text-muted-foreground/20 mb-3" />
                      <p className="text-xs text-muted-foreground">
                        No recent deal activity found.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              <Link
                href="/brand/notifications"
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm hover:border-primary/30 transition-all group"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Notifications</p>
                  <p className="text-[10px] text-muted-foreground">
                    {notifUnread > 0
                      ? `${notifUnread} unread alerts`
                      : "No new alerts"}
                  </p>
                </div>
                {notifUnread > 0 ? (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-lg shadow-primary/30">
                    {notifUnread}
                  </span>
                ) : (
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
                )}
              </Link>
            </div>
          </div>
        </>
      ) : null}

      <Dialog open={offerOpen} onOpenChange={setOfferOpen}>
        <DialogContent className="rounded-3xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Send deal offer
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              The creator will receive your offer and can accept, counter, or
              decline.
            </p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="offer-amount">
                Offer amount (INR) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="offer-amount"
                type="number"
                min="1"
                step="1"
                className="h-11 rounded-xl bg-muted/50 font-bold text-base"
                value={offerAmount}
                onChange={(event) => setOfferAmount(event.target.value)}
                placeholder="e.g. 50,000"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="offer-message">Message</Label>
              <textarea
                id="offer-message"
                className="w-full min-h-[90px] rounded-xl bg-muted/50 border border-border/60 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                value={offerMessage}
                onChange={(event) => setOfferMessage(event.target.value)}
                placeholder="Tell the creator about your campaign…"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="ghost"
              className="rounded-xl h-11 font-bold flex-1"
              onClick={() => setOfferOpen(false)}
              disabled={offerBusy}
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
