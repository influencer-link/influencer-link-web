"use client";

import { useEffect, useState } from "react";
import InfluencerCard, { type Influencer } from "@/components/influencehub/InfluencerCard";
import RequestState from "@/components/influencehub/RequestState";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  addBrandShortlistAction,
  createBrandDealRequestAction,
  getBrandShortlistAction,
  removeBrandShortlistAction,
  type BrandDiscoverItem,
} from "@/actions/brand-actions";
import { formatFollowerCount } from "@/lib/influencer-api";
import { toast } from "sonner";

function rowToInfluencer(row: BrandDiscoverItem): Influencer {
  const minPrice = row.pricingHint.minBasePriceInr ?? 0;
  return {
    id: row.id,
    influencerUserId: row.userId,
    name: row.displayName || row.username || "Creator",
    handle: row.username || row.userId.slice(0, 8),
    avatar: row.avatarUrl ?? undefined,
    cover: row.coverUrl ?? undefined,
    location: row.country || "—",
    categories: row.categories?.length ? row.categories : ["General"],
    verificationLevel: row.isVerified ? "L1" : "unverified",
    platforms: [
      { platform: "instagram", followers: formatFollowerCount(row.socialSummary.totalFollowers) },
    ],
    engagementRate: row.avgEngagementRate ?? 0,
    basePrice: minPrice,
    currency: "INR",
    bio: row.bio || "",
    isShortlisted: true,
  };
}

export default function BrandShortlistPage() {
  const [items, setItems] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerUserId, setOfferUserId] = useState<string | null>(null);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerBusy, setOfferBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getBrandShortlistAction();
      setItems((res.items as BrandDiscoverItem[]).map(rowToInfluencer));
    } catch (e) {
      setItems([]);
      setError(e instanceof Error ? e.message : "Could not load shortlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const onShortlist = async (userId: string, val: boolean) => {
    try {
      if (val) await addBrandShortlistAction(userId);
      else {
        await removeBrandShortlistAction(userId);
        setItems((prev) => prev.filter((i) => (i.influencerUserId ?? i.id) !== userId));
        toast.success("Removed from shortlist.");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed.");
    }
  };

  const openOffer = (userId: string) => {
    setOfferUserId(userId);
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
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send offer.");
    } finally {
      setOfferBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15">
          <Heart className="h-5 w-5 fill-accent text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Shortlist</h1>
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading…" : `${items.length} creators saved`}
          </p>
        </div>
      </div>

      <RequestState loading={loading} error={error} onRetry={() => void load()} loadingLabel="Loading shortlist..." />

      {!loading && !error && items.length === 0 ? (
        <div className="py-20 text-center">
          <Heart className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
          <p className="mb-2 font-semibold">No creators shortlisted yet</p>
          <p className="text-sm text-muted-foreground">Save creators from Discover.</p>
        </div>
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((inf) => (
            <InfluencerCard
              key={inf.id}
              influencer={inf}
              onShortlist={onShortlist}
              onInvite={openOffer}
              profileHref={`/brand/discover/${inf.id}`}
            />
          ))}
        </div>
      ) : null}

      <Dialog open={offerOpen} onOpenChange={setOfferOpen}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader>
            <DialogTitle>Send deal offer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="shortlist-offer-amount">Offer amount (INR) *</Label>
              <Input
                id="shortlist-offer-amount"
                type="number"
                min="1"
                step="1"
                value={offerAmount}
                onChange={(event) => setOfferAmount(event.target.value)}
                placeholder="e.g. 50000"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shortlist-offer-message">Message</Label>
              <textarea
                id="shortlist-offer-message"
                className="min-h-[90px] w-full resize-none rounded-xl border border-border/60 bg-muted/50 p-3 text-sm"
                value={offerMessage}
                onChange={(event) => setOfferMessage(event.target.value)}
                placeholder="Tell the creator about your campaign..."
              />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="ghost" onClick={() => setOfferOpen(false)} disabled={offerBusy}>
              Cancel
            </Button>
            <Button
              onClick={() => void submitOffer()}
              disabled={offerBusy || !offerAmount}
              className="gradient-brand text-white"
            >
              {offerBusy ? "Sending..." : "Send Offer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
