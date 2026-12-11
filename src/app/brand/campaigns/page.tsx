"use client";

import { useEffect, useState } from "react";
import CampaignCard, { type Campaign } from "@/components/influencehub/CampaignCard";
import RequestState from "@/components/influencehub/RequestState";
import { Button } from "@/components/ui/button";
import { Megaphone, Plus } from "lucide-react";
import Link from "next/link";
import {
  getBrandCampaignsAction,
  mapCampaignStatusToUi,
  type BrandCampaignDto,
} from "@/actions/brand-actions";
import VerificationGate from "@/components/brand/VerificationGate";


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
    objective: c.objective || c.description.slice(0, 100),
    budgetMin: c.budgetMin ?? 0,
    budgetMax: c.budgetMax ?? 0,
    currency: c.currency,
    deadline,
    status: mapCampaignStatusToUi(c.status),
    inviteCount: c._count?.invites ?? 0,
    dealsCount: c._count?.deals ?? 0,
  };
}

const filters = ["All", "Draft", "Active", "Paused", "Completed"] as const;

export default function BrandCampaignsPage() {
  const [raw, setRaw] = useState<BrandCampaignDto[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await getBrandCampaignsAction();
      setRaw(r.campaigns ?? []);
    } catch (e) {
      setRaw([]);
      setError(e instanceof Error ? e.message : "Could not load campaigns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const mapped = raw.map(mapCampaign);
  const filtered =
    filter === "All"
      ? mapped
      : mapped.filter((c) => c.status === filter.toLowerCase());

  return (
    <VerificationGate feature="campaign management">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">Campaigns</h1>
            <p className="text-sm text-muted-foreground">Create and manage creator campaigns.</p>
          </div>
          <Link href="/brand/campaigns/new">
            <Button className="gap-2 rounded-xl gradient-brand text-white">
              <Plus className="h-4 w-4" /> New campaign
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === s
                  ? "gradient-brand border-transparent text-white"
                  : "border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <RequestState loading={loading} error={error} onRetry={() => void load()} loadingLabel="Loading campaigns..." />
        {!loading && !error ? (
          <div className="space-y-3">
            {filtered.length ? (
              filtered.map((c) => <CampaignCard key={c.id} campaign={c} />)
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16">
                <Megaphone className="mb-3 h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No campaigns in this filter.</p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </VerificationGate>
  );
}

