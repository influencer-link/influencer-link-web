"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Megaphone,
  Loader2,
  Send,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  closeBrandCampaignAction,
  getBrandCampaignAction,
  getBrandCampaignInvitesAction,
  getBrandCampaignTargetingAction,
  getBrandCampaignDeliverablesAction,
  putBrandCampaignDeliverablesAction,
  getBrandCampaignCloseImpactAction,
  pauseBrandCampaignAction,
  publishBrandCampaignAction,
  putBrandCampaignTargetingAction,
  mapCampaignStatusToUi,
  type BrandCampaignDto,
} from "@/actions/brand-actions";
import { toast } from "sonner";

export default function CampaignDetailPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const [campaign, setCampaign] = useState<BrandCampaignDto | null>(null);
  const [targeting, setTargeting] = useState<unknown>(null);
  const [deliverables, setDeliverables] = useState<Array<{
    id: string;
    platform: string;
    contentType: string;
    quantity: number;
    description?: string;
  }>>([]);
  const [invites, setInvites] = useState<unknown[]>([]);
  const [impact, setImpact] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [plat, setPlat] = useState("instagram");
  const [ctype, setCtype] = useState("reel");

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const c = await getBrandCampaignAction(id);
      setCampaign(c.campaign);
    } catch {
      setCampaign(null);
      setLoading(false);
      return;
    }
    try {
      const t = await getBrandCampaignTargetingAction(id);
      setTargeting(t.targeting);
    } catch {
      setTargeting(null);
    }
    try {
      const rows = await getBrandCampaignDeliverablesAction(id);
      setDeliverables(rows.deliverables ?? []);
    } catch {
      setDeliverables([]);
    }
    try {
      const inv = await getBrandCampaignInvitesAction(id);
      setInvites(inv.invites ?? []);
    } catch {
      setInvites([]);
    }
    try {
      const imp = await getBrandCampaignCloseImpactAction(id);
      setImpact(imp.impact);
    } catch {
      setImpact(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, [id]);

  if (!id) {
    return <p className="text-sm text-destructive">Invalid campaign.</p>;
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!campaign) {
    return <p className="text-sm text-destructive">Campaign not found.</p>;
  }

  const uiStatus = mapCampaignStatusToUi(campaign.status);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Link
        href="/brand/campaigns"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl gradient-brand">
            <Megaphone className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{campaign.title}</h1>
            <p className="text-muted-foreground capitalize">{uiStatus}</p>
            <p className="mt-2 text-sm text-muted-foreground">{campaign.description}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {campaign.status === "DRAFT" ? (
            <Button
              className="rounded-xl"
              onClick={() =>
                void publishBrandCampaignAction(id)
                  .then(() => toast.success("Published"))
                  .then(() => load())
              }
            >
              Publish
            </Button>
          ) : null}
          {campaign.status === "PUBLISHED" ? (
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() =>
                void pauseBrandCampaignAction(id).then(() => load())
              }
            >
              Pause
            </Button>
          ) : null}
          {campaign.status !== "CLOSED" ? (
            <Button
              variant="destructive"
              className="rounded-xl"
              onClick={() => void closeBrandCampaignAction(id).then(() => load())}
            >
              Close
            </Button>
          ) : null}
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Targeting (saved to campaign)</h2>
        <p className="text-xs text-muted-foreground">
          Current: {targeting ? JSON.stringify(targeting) : "none"}
        </p>
        <Button
          size="sm"
          variant="secondary"
          className="rounded-xl"
          onClick={() =>
            void putBrandCampaignTargetingAction(id, {
              platforms: ["META", "YOUTUBE"],
              categories: ["Lifestyle"],
              countries: ["India"],
              minFollowers: 10000,
            })
              .then(() => toast.success("Targeting saved"))
              .then(() => load())
          }
        >
          Apply sample targeting
        </Button>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Deliverables</h2>
        {deliverables.length ? (
          <div className="space-y-2">
            {deliverables.map((deliverable) => (
              <div key={deliverable.id} className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm">
                <span>{deliverable.contentType} on {deliverable.platform} x{deliverable.quantity}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const next = deliverables.filter((row) => row.id !== deliverable.id);
                    setDeliverables(next);
                    void putBrandCampaignDeliverablesAction(id, next)
                      .then(() => toast.success("Deliverable removed"));
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No deliverables added yet.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <Input className="max-w-[140px] rounded-xl" value={plat} onChange={(e) => setPlat(e.target.value)} />
          <Input className="max-w-[140px] rounded-xl" value={ctype} onChange={(e) => setCtype(e.target.value)} />
          <Button
            size="sm"
            className="rounded-xl"
            disabled={!plat.trim() || !ctype.trim()}
            onClick={() => {
              const next = [
                ...deliverables,
                {
                  id: `deliverable-${Date.now()}`,
                  platform: plat.trim(),
                  contentType: ctype.trim(),
                  quantity: 1,
                },
              ];
              setDeliverables(next);
              void putBrandCampaignDeliverablesAction(id, next)
                .then(() => toast.success("Deliverable added"));
            }}
          >
            Add row
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 space-y-6">
        <h2 className="text-xl font-bold tracking-tight">Campaign Analytics</h2>

        {impact ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
              <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2">
                <Send className="h-3.5 w-3.5" /> Invites Sent
              </p>
              <p className="text-2xl font-bold">{impact.pendingInvites ?? 0}</p>
            </div>

            <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
              <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2">
                <Clock className="h-3.5 w-3.5" /> Negotiating
              </p>
              <p className="text-2xl font-bold">{impact.negotiatingDeals ?? 0}</p>
            </div>

            <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
              <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5" /> Agreed
              </p>
              <p className="text-2xl font-bold">{impact.agreedDeals ?? 0}</p>
            </div>

            <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
              <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2">
                <Users className="h-3.5 w-3.5" /> Active
              </p>
              <p className="text-2xl font-bold">{impact.activeDeals ?? 0}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No analytics data available yet.</p>
        )}
      </section>
    </div>
  );
}
