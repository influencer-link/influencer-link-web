"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BadgeCheck, MapPin } from "lucide-react";
import RequestState from "@/components/influencehub/RequestState";
import type { BrandDiscoverItem } from "@/actions/brand-actions";

type CreatorProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  error: string | null;
  data: (BrandDiscoverItem & Record<string, unknown>) | null;
  onRetry: () => void;
};

function compactN(n: number | null | undefined) {
  if (n == null) return "—";
  return new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export default function CreatorProfileDialog({
  open,
  onOpenChange,
  loading,
  error,
  data,
  onRetry,
}: CreatorProfileDialogProps) {
  const categories = data?.categories ?? [];
  const niches = data?.niches ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>{data?.displayName || data?.username || "Creator profile"}</DialogTitle>
          <DialogDescription>
            {data?.username ? `@${data.username}` : "Creator details for brand evaluation"}
          </DialogDescription>
        </DialogHeader>

        <RequestState loading={loading} error={error} onRetry={onRetry} loadingLabel="Loading profile..." />

        {!loading && !error && data ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {data.isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {data.location || data.country || "Unknown location"}
              </span>
            </div>

            <p className="text-sm text-muted-foreground">{data.bio || "No bio provided yet."}</p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-[11px] text-muted-foreground">Followers</p>
                <p className="text-sm font-bold">{compactN(data.socialSummary?.totalFollowers)}</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-[11px] text-muted-foreground">Engagement</p>
                <p className="text-sm font-bold">
                  {data.avgEngagementRate != null ? `${data.avgEngagementRate}%` : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-[11px] text-muted-foreground">Min base price</p>
                <p className="text-sm font-bold">
                  {data.pricingHint?.minBasePriceInr != null
                    ? `₹${new Intl.NumberFormat("en-IN").format(data.pricingHint.minBasePriceInr)}`
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-[11px] text-muted-foreground">Connected platforms</p>
                <p className="text-sm font-bold">{data.socialSummary?.connectedCount ?? "—"}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">Categories</p>
              <div className="flex flex-wrap gap-2">
                {categories.length ? (
                  categories.map((c) => (
                    <span key={c} className="rounded-full border border-border px-2 py-1 text-xs">
                      {c}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">No categories</span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">Niches</p>
              <div className="flex flex-wrap gap-2">
                {niches.length ? (
                  niches.map((n) => (
                    <span key={n} className="rounded-full border border-border px-2 py-1 text-xs">
                      {n}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">No niches</span>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
