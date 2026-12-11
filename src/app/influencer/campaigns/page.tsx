"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Megaphone,
  Loader2,
  IndianRupee,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Camera,
  Film,
  Building2,
  Sparkles,
  ListChecks,
  Globe,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getMyCampaignInvitesAction,
  acceptCampaignInviteAction,
  declineCampaignInviteAction,
} from "@/actions/influencer-actions";
import { cn } from "@/lib/utils";
import RequestState from "@/components/influencehub/RequestState";
import { toast } from "sonner";

// ── Types ─────────────────────────────────────────────────────────────────────

type Deliverable = {
  id: string;
  platform: string;
  contentType: string;
  quantity: number;
  requirements?: { description?: string } | null;
};

type Campaign = {
  id: string;
  title: string;
  description?: string | null;
  objective?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  currency?: string | null;
  endDate?: string | null;
  status: string;
  deliverables?: Deliverable[];
};

type CampaignInvite = {
  id: string;
  status: string;
  sentAt: string;
  message?: string | null;
  brand: { id: string; name: string; avatarUrl?: string | null };
  campaign: Campaign;
  deals?: { id: string; status: string }[];
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function currency(min?: number | null, max?: number | null, code?: string | null) {
  if (!min && !max) return "Not disclosed";
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: code || "INR", maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

function prettyDate(v?: string | null) {
  if (!v) return "—";
  return new Date(v).toLocaleDateString(undefined, { dateStyle: "medium" });
}

const PLATFORM_META = {
  META: { label: "Instagram", icon: Camera, bg: "bg-pink-500/10", text: "text-pink-600" },
  YOUTUBE: { label: "YouTube", icon: Film, bg: "bg-red-500/10", text: "text-red-600" },
};

function inviteStatusConfig(status: string) {
  if (status === "ACCEPTED") return { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10 border-emerald-500/20", label: "Accepted" };
  if (status === "DECLINED") return { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10 border-destructive/20", label: "Declined" };
  if (status === "EXPIRED") return { icon: XCircle, color: "text-muted-foreground", bg: "bg-muted border-border/40", label: "Expired" };
  return { icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10 border-amber-500/20", label: "Pending" };
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function InfluencerCampaignsPage() {
  const [invites, setInvites] = useState<CampaignInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<"ALL" | "SENT" | "ACCEPTED" | "DECLINED">("ALL");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyCampaignInvitesAction();
      setInvites((res.invites ?? []) as CampaignInvite[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load campaign invites.");
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const handleAccept = async (inviteId: string) => {
    setBusyId(inviteId);
    try {
      const res = await acceptCampaignInviteAction(inviteId) as { invite: unknown; deal?: { id: string; status: string } };
      setInvites((prev) => prev.map((inv) =>
        inv.id === inviteId
          ? { ...inv, status: "ACCEPTED", deals: res.deal ? [res.deal] : inv.deals }
          : inv,
      ));
      toast.success("Invite accepted! A deal has been created — check your Deals page.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not accept invite.");
    } finally { setBusyId(null); }
  };

  const handleDecline = async (inviteId: string) => {
    if (!confirm("Decline this campaign invite?")) return;
    setBusyId(inviteId);
    try {
      await declineCampaignInviteAction(inviteId);
      setInvites((prev) => prev.map((inv) => inv.id === inviteId ? { ...inv, status: "DECLINED" } : inv));
      toast.success("Invite declined.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not decline invite.");
    } finally { setBusyId(null); }
  };

  if (loading || error) {
    return <RequestState loading={loading} error={error} onRetry={() => void load()} loadingLabel="Loading campaign invites…" />;
  }

  const filtered = activeFilter === "ALL"
    ? invites
    : invites.filter((inv) => inv.status === activeFilter);

  const counts = {
    all: invites.length,
    pending: invites.filter((i) => i.status === "SENT" || i.status === "VIEWED").length,
    accepted: invites.filter((i) => i.status === "ACCEPTED").length,
    declined: invites.filter((i) => i.status === "DECLINED").length,
  };

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-10 pb-20">

        {/* ── Header ── */}
        <div className="relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10" />
          <h1 className="text-2xl font-bold tracking-tight mb-1">Campaign Invites</h1>
          <p className="text-base text-muted-foreground">
            Brands that invited you to collaborate on their campaigns.
          </p>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total", value: counts.all, color: "text-primary", bg: "bg-primary/10" },
            { label: "Pending", value: counts.pending, color: "text-amber-600", bg: "bg-amber-500/10" },
            { label: "Accepted", value: counts.accepted, color: "text-emerald-600", bg: "bg-emerald-500/10" },
            { label: "Declined", value: counts.declined, color: "text-muted-foreground", bg: "bg-muted/60" },
          ].map((s) => (
            <div key={s.label} className="rounded-3xl border border-border/50 bg-card/60 p-5 backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-2">{s.label}</p>
              <p className={cn("text-3xl font-black tracking-tight", s.color)}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Filter tabs ── */}
        {invites.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {(["ALL", "SENT", "ACCEPTED", "DECLINED"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-bold transition-all",
                  activeFilter === f
                    ? "gradient-brand text-white border-0 shadow-md"
                    : "border-border/50 bg-background text-muted-foreground hover:border-border",
                )}
              >
                {f === "ALL" ? "All" : f === "SENT" ? "Pending" : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        )}

        {/* ── Empty state ── */}
        {invites.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-border/30 bg-muted/10 py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-muted/50 mb-5">
              <Megaphone className="h-10 w-10 text-muted-foreground/30" />
            </div>
            <p className="text-xl font-bold text-muted-foreground">No campaign invites yet</p>
            <p className="mt-2 text-sm text-muted-foreground/60 max-w-xs leading-relaxed">
              When verified brands invite you to their campaigns, you&apos;ll see the full campaign details here to review and respond.
            </p>
          </div>
        )}

        {/* ── Invite cards ── */}
        {filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((invite) => {
              const sc = inviteStatusConfig(invite.status);
              const StatusIcon = sc.icon;
              const campaign = invite.campaign;
              const isExpanded = expandedId === invite.id;
              const isPending = invite.status === "SENT" || invite.status === "VIEWED";
              const isBusy = busyId === invite.id;
              const deliverables = campaign.deliverables ?? [];

              return (
                <div
                  key={invite.id}
                  className={cn(
                    "rounded-[2rem] border bg-card/70 shadow-sm backdrop-blur overflow-hidden transition-all",
                    isPending ? "border-primary/20" : "border-border/50",
                  )}
                >
                  {/* ── Card header ── */}
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Brand logo / initials */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-sm font-black text-muted-foreground overflow-hidden">
                        {invite.brand.avatarUrl ? (
                          <img src={invite.brand.avatarUrl} alt={invite.brand.name} className="h-full w-full object-cover" />
                        ) : (
                          invite.brand.name.slice(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                            <Building2 className="h-3.5 w-3.5" /> {invite.brand.name}
                          </span>
                          <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", sc.bg)}>
                            <StatusIcon className={cn("h-3 w-3", sc.color)} />
                            <span className={sc.color}>{sc.label}</span>
                          </span>
                        </div>
                        <h2 className="text-lg font-black tracking-tight text-foreground leading-tight">{campaign.title}</h2>
                        {campaign.objective && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" /> {campaign.objective}
                          </p>
                        )}
                      </div>

                      {/* Sent date */}
                      <div className="shrink-0 text-right">
                        <p className="text-[10px] text-muted-foreground">Invited</p>
                        <p className="text-xs font-semibold">{prettyDate(invite.sentAt)}</p>
                      </div>
                    </div>

                    {/* Invite message */}
                    {invite.message && (
                      <div className="mt-4 rounded-2xl border border-border/40 bg-muted/30 px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Message from brand</p>
                        <p className="text-sm text-foreground leading-relaxed">{invite.message}</p>
                      </div>
                    )}

                    {/* Key info chips */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <div className="flex items-center gap-1.5 rounded-full border border-border/50 bg-background px-3 py-1.5 text-xs font-semibold">
                        <IndianRupee className="h-3.5 w-3.5 text-violet-500" />
                        <span>{currency(campaign.budgetMin, campaign.budgetMax, campaign.currency)}</span>
                      </div>
                      {campaign.endDate && (
                        <div className="flex items-center gap-1.5 rounded-full border border-border/50 bg-background px-3 py-1.5 text-xs font-semibold">
                          <Calendar className="h-3.5 w-3.5 text-blue-500" />
                          <span>Ends {prettyDate(campaign.endDate)}</span>
                        </div>
                      )}
                      {deliverables.length > 0 && (
                        <div className="flex items-center gap-1.5 rounded-full border border-border/50 bg-background px-3 py-1.5 text-xs font-semibold">
                          <ListChecks className="h-3.5 w-3.5 text-emerald-500" />
                          <span>{deliverables.length} content step{deliverables.length !== 1 ? "s" : ""}</span>
                        </div>
                      )}
                      <div className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold",
                        campaign.status === "PUBLISHED"
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                          : "border-border/50 bg-background text-muted-foreground",
                      )}>
                        <Globe className="h-3.5 w-3.5" />
                        <span>{campaign.status.charAt(0) + campaign.status.slice(1).toLowerCase()}</span>
                      </div>
                    </div>

                    {/* Expand / actions row */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : invite.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        {isExpanded ? "Hide" : "View"} full campaign details
                      </button>

                      {isPending && (
                        <div className="ml-auto flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-9 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/10 px-4 text-xs font-bold"
                            disabled={isBusy}
                            onClick={() => void handleDecline(invite.id)}
                          >
                            {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Decline"}
                          </Button>
                          <Button
                            size="sm"
                            className="h-9 rounded-2xl gradient-brand text-white border-0 px-5 text-xs font-bold shadow-md"
                            disabled={isBusy}
                            onClick={() => void handleAccept(invite.id)}
                          >
                            {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Accept Invite"}
                          </Button>
                        </div>
                      )}

                      {invite.status === "ACCEPTED" && (
                        <div className="ml-auto flex items-center gap-2">
                          {invite.deals && invite.deals.length > 0 ? (
                            <Link href={`/influencer/deals?deal=${invite.deals[0].id}`}>
                              <Button size="sm" className="h-9 rounded-2xl gradient-brand text-white border-0 px-4 text-xs font-bold gap-1.5 shadow-md">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Go to Deal <ArrowRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          ) : (
                            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              <span className="text-xs font-semibold text-emerald-600">Accepted</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ── Expanded campaign details ── */}
                  {isExpanded && (
                    <div className="border-t border-border/40 bg-muted/10 px-6 py-6 space-y-6">
                      {/* Description */}
                      {campaign.description && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Campaign Brief</p>
                          <p className="text-sm text-foreground leading-relaxed">{campaign.description}</p>
                        </div>
                      )}

                      {/* Content steps */}
                      {deliverables.length > 0 && (
                        <div className="space-y-3">
                          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1.5">
                            <ListChecks className="h-3.5 w-3.5" /> Content Steps Required
                          </p>
                          <div className="space-y-2">
                            {deliverables.map((d, idx) => {
                              const plt = PLATFORM_META[d.platform as keyof typeof PLATFORM_META];
                              const Icon = plt?.icon ?? Film;
                              return (
                                <div key={d.id} className="flex items-start gap-3 rounded-2xl border border-border/40 bg-background/60 p-3.5">
                                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-black text-primary">
                                    {idx + 1}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <div className={cn("flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-semibold", plt?.bg, plt?.text)}>
                                        <Icon className="h-3 w-3" /> {plt?.label ?? d.platform}
                                      </div>
                                      <span className="text-sm font-bold">{d.contentType}</span>
                                    </div>
                                    {d.requirements?.description && (
                                      <p className="text-xs text-muted-foreground leading-relaxed">{d.requirements.description}</p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Budget + dates */}
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-border/40 bg-background/60 p-4">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Budget</p>
                          <p className="text-sm font-black">{currency(campaign.budgetMin, campaign.budgetMax, campaign.currency)}</p>
                        </div>
                        <div className="rounded-2xl border border-border/40 bg-background/60 p-4">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Campaign Ends</p>
                          <p className="text-sm font-black">{prettyDate(campaign.endDate)}</p>
                        </div>
                        <div className="rounded-2xl border border-border/40 bg-background/60 p-4">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Brand</p>
                          <p className="text-sm font-black truncate">{invite.brand.name}</p>
                        </div>
                      </div>

                      {/* Pending actions repeated at bottom */}
                      {isPending && (
                        <div className="flex gap-3 pt-2">
                          <Button
                            variant="outline"
                            className="flex-1 h-11 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/10 font-bold"
                            disabled={isBusy}
                            onClick={() => void handleDecline(invite.id)}
                          >
                            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Decline Invite"}
                          </Button>
                          <Button
                            className="flex-1 h-11 rounded-2xl gradient-brand text-white border-0 font-bold shadow-md"
                            disabled={isBusy}
                            onClick={() => void handleAccept(invite.id)}
                          >
                            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle2 className="mr-2 h-4 w-4" /> Accept & Collaborate</>}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
