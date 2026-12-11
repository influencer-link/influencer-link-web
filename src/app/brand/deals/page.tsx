"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Handshake,
  Loader2,
  ArrowRight,
  IndianRupee,
  Search,
  CheckCircle2,
  XCircle,
  Send,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useBrandSession } from "@/contexts/brand-session";
import {
  getBrandDealsAction,
  counterBrandDealAction,
  acceptBrandDealAction,
  rejectBrandDealAction,
  postBrandDealMessageAction,
  type BrandDealDto,
} from "@/actions/brand-actions";
import RequestState from "@/components/influencehub/RequestState";
import { cn } from "@/lib/utils";

type DealFilter = "ALL" | "INCOMING" | "NEGOTIATING" | "ACCEPTED" | "COMPLETED";

function currency(amount?: number | null, code?: string | null) {
  if (amount == null) return "Not set";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: code || "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function prettyDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function prettyStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (s) => s.toUpperCase());
}

function statusTone(status: string) {
  if (status === "NEGOTIATING")
    return "bg-amber-500/10 text-amber-600 border-amber-500/20";
  if (status === "AGREED" || status === "IN_PROGRESS") {
    return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
  }
  if (status === "COMPLETED")
    return "bg-primary/10 text-primary border-primary/20";
  if (status === "CANCELLED")
    return "bg-destructive/10 text-destructive border-destructive/20";
  return "bg-muted text-muted-foreground border-border/60";
}

function BrandDealsContent() {
  const { loading: sessionLoading } = useBrandSession();
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get("filter") as DealFilter) || "ALL";

  const [deals, setDeals] = useState<BrandDealDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<DealFilter>(initialFilter);
  const [search, setSearch] = useState("");
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);
  const [busyDealId, setBusyDealId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [counterAmount, setCounterAmount] = useState<Record<string, string>>(
    {},
  );
  const [counterMessage, setCounterMessage] = useState<Record<string, string>>(
    {},
  );
  const [chatDraft, setChatDraft] = useState<Record<string, string>>({});

  const loadDeals = async () => {
    try {
      const res = await getBrandDealsAction();
      setDeals(res.deals || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load deals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const filteredDeals = useMemo(() => {
    return deals.filter((d) => {
      const matchesSearch =
        d.influencerUser?.influencerProfile?.displayName
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        d.influencerUser?.email?.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;
      if (filter === "ALL") return true;
      if (filter === "NEGOTIATING") return d.status === "NEGOTIATING";
      if (filter === "ACCEPTED")
        return d.status === "AGREED" || d.status === "IN_PROGRESS";
      if (filter === "COMPLETED") return d.status === "COMPLETED";
      return true;
    });
  }, [deals, search, filter]);

  const runDealAction = async (dealId: string, action: () => Promise<void>) => {
    setBusyDealId(dealId);
    setActionMessage(null);
    try {
      await action();
      const res = await getBrandDealsAction();
      setDeals(res.deals || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusyDealId(null);
    }
  };

  const sendMessage = async (dealId: string, body: string) => {
    setBusyDealId(dealId);
    try {
      await postBrandDealMessageAction(dealId, { body });
      const res = await getBrandDealsAction();
      setDeals(res.deals || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send message.");
    } finally {
      setBusyDealId(null);
    }
  };

  if (sessionLoading) return <RequestState loading={true} error={null} />;

  return (
    <div className="space-y-10 pb-20">
      {/* Header section */}
      <section className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-black tracking-tight sm:text-5xl">
            Campaign <span className="text-primary">Deals</span>
          </h1>
          <p className="text-lg text-muted-foreground font-medium">
            Manage your collaborations and negotiations in one place.
          </p>
        </div>
      </section>

      {/* Filters and search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by creator name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 rounded-2xl border-border/50 bg-card/50 pl-11 shadow-sm backdrop-blur transition-all focus:border-primary/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            ["ALL", "NEGOTIATING", "ACCEPTED", "COMPLETED"] as DealFilter[]
          ).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-bold transition-all",
                filter === f
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "bg-card/50 border border-border/50 text-muted-foreground hover:bg-card hover:text-foreground",
              )}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {actionMessage && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm font-bold text-emerald-600">
          {actionMessage}
        </div>
      )}

      {/* Deals list */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm font-bold text-muted-foreground">
              Loading your deals…
            </p>
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[2.5rem] border border-dashed border-border/50 bg-card/30 py-24 text-center backdrop-blur">
            <div className="rounded-full bg-muted/50 p-6">
              <Handshake className="h-12 w-12 text-muted-foreground/50" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold">No deals found</h3>
              <p className="text-muted-foreground">
                Try adjusting your filters or search terms.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredDeals.map((d) => {
              const deal = d;
              const isExpanded = expandedDealId === deal.id;
              const canNegotiate = deal.status === "NEGOTIATING";

              const lastOffer = [...(deal.messages ?? [])]
                .reverse()
                .find((m) => {
                  const meta = m.metadata as Record<string, unknown> | null;
                  return (
                    meta?.kind === "counter_offer" ||
                    meta?.kind === "initial_offer"
                  );
                });
              const lastOfferRole = lastOffer?.senderRole ?? null;
              const lastOfferAmount = (
                lastOffer?.metadata as Record<string, unknown> | null
              )?.amountInr as number | undefined;

              // Brand can only accept if the influencer made the last offer
              const canAccept = canNegotiate && lastOfferRole === "INFLUENCER";
              const canCounter = canNegotiate && lastOfferRole !== "BRAND";

              return (
                <div
                  key={deal.id}
                  className="rounded-[2rem] border border-border/50 bg-card/70 p-6 shadow-sm backdrop-blur transition-all hover:border-primary/30"
                >
                  {/* Deal header */}
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        {d.influencerUser?.influencerProfile?.avatarUrl && (
                          <img
                            src={d.influencerUser.influencerProfile.avatarUrl}
                            alt=""
                            className="h-9 w-9 rounded-full border border-border/40 object-cover"
                          />
                        )}
                        <div>
                          <h2 className="text-xl font-bold tracking-tight">
                            {d.influencerUser?.influencerProfile?.displayName ||
                              d.influencerUser?.influencerProfile?.username ||
                              d.influencerUser?.email ||
                              "Creator"}
                          </h2>
                          {d.influencerUser?.influencerProfile?.username && (
                            <p className="text-xs text-muted-foreground">
                              @{d.influencerUser.influencerProfile.username}
                            </p>
                          )}
                        </div>
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${statusTone(d.status)}`}
                        >
                          {prettyStatus(d.status)}
                        </span>
                        {d.disputes && d.disputes.length > 0 && (
                          <span className={cn(
                            "inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider",
                            d.disputes[0].status === "RESOLVED"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                              : "bg-destructive/10 text-destructive border-destructive/20"
                          )}>
                            Dispute: {d.disputes[0].status}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span>Deal {d.id.slice(0, 10)}…</span>
                        <span>Updated {prettyDate(d.updatedAt)}</span>
                      </div>
                    </div>
                    {canNegotiate ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDealId((prev) =>
                            prev === deal.id ? null : deal.id,
                          )
                        }
                        className="rounded-xl border border-border/50 bg-background/70 px-4 py-2 text-sm font-semibold transition-colors hover:border-primary/30 hover:text-primary"
                      >
                        {isExpanded ? "Hide negotiation" : "Negotiate"}
                      </button>
                    ) : (
                      <Link
                        href={`/brand/deals/${deal.id}`}
                        className="rounded-xl border border-border/50 bg-primary/10 px-4 py-2 text-sm font-bold text-primary transition-all hover:bg-primary/20"
                      >
                        Open Workspace
                      </Link>
                    )}
                  </div>

                  {/* Stats row */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        {d.status === "NEGOTIATING" ? "Proposed" : "Amount"}
                      </p>
                      <p className="mt-2 text-lg font-black tracking-tight">
                        {d.status === "NEGOTIATING"
                          ? lastOfferAmount != null
                            ? currency(lastOfferAmount, d.currency)
                            : "No offer yet"
                          : currency(d.agreedAmount, d.currency)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        Milestones
                      </p>
                      <p className="mt-2 text-lg font-black tracking-tight">
                        {d.milestones?.length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Expanded detail section */}
                  {isExpanded && (
                    <div className="mt-8 grid gap-8 border-t border-border/40 pt-8 lg:grid-cols-[1fr_350px]">
                      <div className="space-y-10 min-w-0">
                        {/* ── Chat & Negotiation History ── */}
                        <div className="space-y-4">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                            Conversation & Offer History
                          </h3>
                          <div className="rounded-[2.5rem] border border-border/50 bg-background/40 p-6">
                            <div className="max-h-60 space-y-4 overflow-y-auto pr-2">
                              {(() => {
                                const displayMessages = (
                                  d.messages ?? []
                                ).filter((m) => {
                                  if (d.status !== "NEGOTIATING") return true;
                                  const meta = m.metadata as Record<
                                    string,
                                    unknown
                                  > | null;
                                  return (
                                    m.isSystem ||
                                    meta?.kind === "counter_offer" ||
                                    meta?.kind === "initial_offer"
                                  );
                                });

                                if (displayMessages.length === 0) {
                                  return (
                                    <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 p-4 text-center text-xs text-muted-foreground">
                                      No offer history yet.
                                    </div>
                                  );
                                }

                                return displayMessages.map((message) => {
                                  const isBrand =
                                    message.senderRole === "BRAND";
                                  if (message.isSystem) {
                                    return (
                                      <div
                                        key={message.id}
                                        className="flex justify-center my-2"
                                      >
                                        <div className="rounded-full bg-muted/50 px-3 py-1 text-[10px] font-medium text-muted-foreground border border-border/30">
                                          {message.body}
                                        </div>
                                      </div>
                                    );
                                  }
                                  return (
                                    <div
                                      key={message.id}
                                      className={cn(
                                        "flex",
                                        isBrand
                                          ? "justify-end"
                                          : "justify-start",
                                      )}
                                    >
                                      <div
                                        className={cn(
                                          "max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm",
                                          isBrand
                                            ? "gradient-brand text-white rounded-br-sm"
                                            : "bg-card border border-border/60 text-foreground rounded-bl-sm",
                                        )}
                                      >
                                        <p className="text-xs leading-relaxed">
                                          {message.body}
                                        </p>
                                        <p
                                          className={cn(
                                            "mt-1 text-[9px]",
                                            isBrand
                                              ? "text-white/60"
                                              : "text-muted-foreground",
                                          )}
                                        >
                                          {prettyDate(message.createdAt)}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                });
                              })()}
                            </div>

                            {/* Compose area: Only show if NOT negotiating */}
                            {d.status !== "NEGOTIATING" &&
                            d.status !== "CANCELLED" &&
                            d.status !== "COMPLETED" ? (
                              <div className="flex items-end gap-2 pt-2 border-t border-border/40">
                                <Textarea
                                  placeholder="Message the creator…"
                                  className="min-h-[80px] flex-1 resize-none rounded-xl text-sm"
                                  value={chatDraft[deal.id] ?? ""}
                                  onChange={(e) =>
                                    setChatDraft((prev) => ({
                                      ...prev,
                                      [deal.id]: e.target.value,
                                    }))
                                  }
                                />
                                <Button
                                  size="icon"
                                  className="h-10 w-10 shrink-0 rounded-xl gradient-brand border-0 text-white shadow-md"
                                  disabled={
                                    busyDealId === deal.id ||
                                    !(chatDraft[deal.id] ?? "").trim()
                                  }
                                  onClick={() => {
                                    const body = chatDraft[deal.id] ?? "";
                                    if (body.trim()) {
                                      void sendMessage(deal.id, body);
                                      setChatDraft((prev) => ({
                                        ...prev,
                                        [deal.id]: "",
                                      }));
                                    }
                                  }}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : null}
                          </div>

                          {/* ── Negotiate panel ── */}
                          {canNegotiate ? (
                            <div className="space-y-4 rounded-[2rem] border border-amber-500/30 bg-amber-500/5 p-6">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-base font-bold">
                                  Negotiate Deal
                                </h3>
                                {lastOfferAmount != null && (
                                  <div className="flex items-center gap-1.5 rounded-xl bg-background/80 border border-border/60 px-3 py-1.5">
                                    <IndianRupee className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-sm font-bold">
                                      {currency(lastOfferAmount, d.currency)}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      by{" "}
                                      {lastOfferRole === "BRAND"
                                        ? "you"
                                        : "creator"}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Turn indicator */}
                              <div
                                className={cn(
                                  "rounded-xl border px-4 py-2.5 text-sm font-semibold",
                                  canAccept
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                                    : lastOfferRole === "BRAND"
                                      ? "border-amber-500/30 bg-amber-500/10 text-amber-700"
                                      : "border-border/50 bg-muted/40 text-muted-foreground",
                                )}
                              >
                                {canAccept
                                  ? "Creator proposed a price — you can accept or counter."
                                  : lastOfferRole === "BRAND"
                                    ? "You made the last offer — waiting for the creator to respond."
                                    : "No price proposed yet — send a counter offer to start."}
                              </div>

                              <div className="flex gap-3">
                                <Button
                                  className="h-12 flex-1 rounded-xl gradient-brand border-0 font-bold text-white shadow-md shadow-primary/20 disabled:opacity-40"
                                  disabled={
                                    busyDealId === deal.id || !canAccept
                                  }
                                  onClick={() =>
                                    runDealAction(deal.id, async () => {
                                      await acceptBrandDealAction(deal.id);
                                      setActionMessage("Deal accepted.");
                                    })
                                  }
                                >
                                  {busyDealId === deal.id ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                  ) : (
                                    <>
                                      <CheckCircle2 className="mr-2 h-5 w-5" />{" "}
                                      Accept Deal
                                    </>
                                  )}
                                </Button>
                                <Button
                                  variant="outline"
                                  className="h-12 flex-1 rounded-xl border-destructive/30 font-bold text-destructive hover:bg-destructive/10"
                                  disabled={busyDealId === deal.id}
                                  onClick={() =>
                                    runDealAction(deal.id, async () => {
                                      await rejectBrandDealAction(deal.id);
                                      setActionMessage("Deal rejected.");
                                    })
                                  }
                                >
                                  <XCircle className="mr-2 h-5 w-5" /> Reject
                                </Button>
                              </div>

                              <div className="rounded-2xl border border-border/50 bg-card/60 p-4 space-y-3">
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                  Send Counter Offer
                                </p>
                                <div className="relative">
                                  <IndianRupee className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary" />
                                  <input
                                    type="number"
                                    value={counterAmount[deal.id] ?? ""}
                                    onChange={(e) =>
                                      setCounterAmount((prev) => ({
                                        ...prev,
                                        [deal.id]: e.target.value,
                                      }))
                                    }
                                    className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/30"
                                    placeholder="Counter amount"
                                  />
                                </div>
                                <Textarea
                                  value={counterMessage[deal.id] ?? ""}
                                  onChange={(e) =>
                                    setCounterMessage((prev) => ({
                                      ...prev,
                                      [deal.id]: e.target.value,
                                    }))
                                  }
                                  className="min-h-[80px] w-full rounded-xl border border-border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                                  placeholder="Add a short note for the creator..."
                                />
                                <Button
                                  className="h-11 w-full rounded-xl font-bold gradient-brand border-0 text-white shadow-md shadow-primary/20"
                                  disabled={
                                    busyDealId === deal.id ||
                                    !counterAmount[deal.id]?.trim() ||
                                    Number(counterAmount[deal.id]) <= 0 ||
                                    !canCounter
                                  }
                                  onClick={() =>
                                    runDealAction(deal.id, async () => {
                                      await counterBrandDealAction(deal.id, {
                                        amountInr: Number(
                                          counterAmount[deal.id],
                                        ),
                                        ...(counterMessage[deal.id]?.trim()
                                          ? {
                                              message:
                                                counterMessage[deal.id].trim(),
                                            }
                                          : {}),
                                      });
                                      setActionMessage("Counter offer sent.");
                                    })
                                  }
                                >
                                  {busyDealId === deal.id
                                    ? "Sending..."
                                    : "Send counter"}
                                </Button>
                              </div>
                            </div>
                          ) : null}
                        </div>

                        {/* ── Milestones ── */}
                        {(d.milestones ?? []).length ? (
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                              Milestones & Deliverables
                            </h3>
                            {(d.milestones ?? []).map((m) => {
                              const milestoneStatusTone =
                                m.status === "PAID"
                                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                  : m.status === "SUBMITTED"
                                    ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                    : m.status === "CHANGES_REQUESTED"
                                      ? "bg-orange-500/10 text-orange-600 border-orange-500/20"
                                      : m.status === "REJECTED"
                                        ? "bg-destructive/10 text-destructive border-destructive/20"
                                        : "bg-muted text-muted-foreground border-border/60";
                              return (
                                <div
                                  key={m.id}
                                  className="space-y-3 rounded-2xl border border-border/40 bg-background/60 p-4"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="text-sm font-bold">
                                        {m.title}
                                      </p>
                                      {m.description && (
                                        <p className="text-xs text-muted-foreground">
                                          {m.description}
                                        </p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-primary">
                                        #{m.sequenceNo}
                                      </span>
                                      <span
                                        className={cn(
                                          "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase",
                                          milestoneStatusTone,
                                        )}
                                      >
                                        {prettyStatus(m.status)}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex gap-4 text-[11px] text-muted-foreground font-medium">
                                    <span>
                                      {currency(m.amount, d.currency)}
                                    </span>
                                    {m.dueDate && (
                                      <span>Due {prettyDate(m.dueDate)}</span>
                                    )}
                                  </div>

                                  {/* Milestone submissions */}
                                  {m.submissions?.map((s) => (
                                    <div
                                      key={s.id}
                                      className="space-y-3 rounded-xl border border-border/30 bg-muted/20 p-3"
                                    >
                                      <div className="flex items-center justify-between gap-3">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                          Submission
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                          {prettyDate(s.submittedAt)}
                                        </p>
                                      </div>
                                      <a
                                        href={s.contentUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block truncate text-xs text-primary underline underline-offset-4 hover:text-primary/80"
                                      >
                                        {s.contentUrl}
                                      </a>
                                      {s.notes && (
                                        <p className="rounded-lg bg-background/50 p-2 text-xs italic text-muted-foreground">
                                          "{s.notes}"
                                        </p>
                                      )}

                                      {s.status === "SUBMITTED" && (
                                        <div className="text-xs text-muted-foreground">
                                          Submission approval feature coming soon
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>

                      {/* ── Sidebar: Creator details ── */}
                      <aside className="space-y-6">
                        <div className="rounded-[2rem] border border-border/50 bg-background/40 p-6 shadow-sm">
                          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                            About Creator
                          </h3>
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <Handshake className="h-6 w-6 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-bold">
                                  {deal.influencerUser?.influencerProfile
                                    ?.displayName || "Creator"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {deal.influencerUser?.email}
                                </p>
                              </div>
                            </div>

                            <div className="grid gap-3 pt-4 border-t border-border/30">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">
                                  Category
                                </span>
                                <span className="font-bold">
                                  {deal.influencerUser?.influencerProfile
                                    ?.categories?.[0] || "—"}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">
                                  Platform
                                </span>
                                <span className="font-bold">Social</span>
                              </div>
                            </div>

                            <Link
                              href={`/brand/discover/${deal.influencerUser?.influencerProfile?.id}`}
                              className="mt-4 flex w-full items-center justify-center rounded-xl bg-muted/50 py-2.5 text-xs font-bold transition-all hover:bg-muted"
                            >
                              View Full Profile
                              <ArrowRight className="ml-2 h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>

                        {/* Summary panel */}
                        <div className="rounded-[2rem] border border-border/50 bg-background/40 p-6 shadow-sm">
                          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                            Deal Summary
                          </h3>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">
                                Status
                              </span>
                              <span className="font-bold">
                                {prettyStatus(deal.status)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">
                                Created
                              </span>
                              <span className="font-bold">
                                {new Date(deal.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">
                                Currency
                              </span>
                              <span className="font-bold">{deal.currency}</span>
                            </div>
                          </div>
                        </div>
                      </aside>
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

export default function BrandDealsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BrandDealsContent />
    </Suspense>
  );
}
