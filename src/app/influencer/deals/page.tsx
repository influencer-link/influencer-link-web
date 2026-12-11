"use client";

export const dynamic = "force-dynamic";

import { Suspense, useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  Handshake,
  Loader2,
  ArrowRight,
  IndianRupee,
  Clock3,
  CheckCircle2,
  XCircle,
  Send,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useInfluencerSession } from "@/contexts/influencer-session";
import {
  acceptInfluencerDealAction,
  counterInfluencerDealAction,
  getMyInfluencerDealsAction,
  getInfluencerDealByIdAction,
  rejectInfluencerDealAction,
  withdrawInfluencerDealAction,
  markInfluencerDealInProgressAction,
  completeInfluencerDealAction,
  postInfluencerDealReviewBrandAction,
  postMilestoneSubmissionAction,
  postInfluencerDealMessageAction,
  type InfluencerDealDto,
  type DealMilestoneDto,
} from "@/actions/influencer-actions";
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

function InfluencerDealsContent() {
  const { loading: sessionLoading } = useInfluencerSession();
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get("filter") as DealFilter) || "ALL";

  const [deals, setDeals] = useState<InfluencerDealDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<DealFilter>(initialFilter);
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);
  const [busyDealId, setBusyDealId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<Record<string, string>>({});

  const [counterAmount, setCounterAmount] = useState<Record<string, string>>(
    {},
  );
  const [counterMessage, setCounterMessage] = useState<Record<string, string>>(
    {},
  );
  const [chatDraft, setChatDraft] = useState<Record<string, string>>({});
  const chatScrollRef = useRef<Record<string, HTMLDivElement | null>>({});

  const loadDeals = async () => {
    setError(null);
    try {
      const res = await getMyInfluencerDealsAction();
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

  useEffect(() => {
    const dealId = searchParams.get("deal");
    if (dealId && deals.some((d) => d.id === dealId)) {
      setExpandedDealId(dealId);
      // Scroll to the deal
      setTimeout(() => {
        const el = document.getElementById(`deal-${dealId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  }, [searchParams, deals]);

  const filteredDeals = useMemo(() => {
    return deals.filter((d) => {
      if (filter === "ALL") return true;
      if (filter === "NEGOTIATING") return d.status === "NEGOTIATING";
      if (filter === "ACCEPTED")
        return d.status === "AGREED" || d.status === "IN_PROGRESS";
      if (filter === "COMPLETED") return d.status === "COMPLETED";
      return true;
    });
  }, [deals, filter]);

  useEffect(() => {
    if (expandedDealId && chatScrollRef.current[expandedDealId]) {
      const el = chatScrollRef.current[expandedDealId];
      el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [expandedDealId, deals]);

  const runDealAction = async (dealId: string, action: () => Promise<void>) => {
    setBusyDealId(dealId);
    setActionMessage(null);
    setError(null);
    try {
      await action();
      const res = await getMyInfluencerDealsAction();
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
      await postInfluencerDealMessageAction(dealId, { body });
      const res = await getMyInfluencerDealsAction();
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
            Collaboration <span className="text-primary">Deals</span>
          </h1>
          <p className="text-lg text-muted-foreground font-medium">
            Track your active deals, negotiate terms, and manage your work.
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "NEGOTIATING", "ACCEPTED", "COMPLETED"] as DealFilter[]).map(
          (f) => (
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
          ),
        )}
      </div>

      {actionMessage && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm font-bold text-emerald-600">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm font-bold text-destructive">
          {error}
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
              <h3 className="text-xl font-bold">No deals yet</h3>
              <p className="text-muted-foreground">
                Your active collaborations will appear here.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredDeals.map((deal) => {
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
              const canAccept = canNegotiate && lastOfferRole === "BRAND";
              const canCounter = canNegotiate && lastOfferRole !== "INFLUENCER";

              return (
                <div
                  key={deal.id}
                  id={`deal-${deal.id}`}
                  className="rounded-[2rem] border border-border/50 bg-card/70 p-6 shadow-sm backdrop-blur transition-all hover:border-primary/30"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-bold tracking-tight">
                          {deal.brand?.name ?? "Brand collaboration"}
                        </h2>
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${statusTone(deal.status)}`}
                        >
                          {prettyStatus(deal.status)}
                        </span>
                        {deal.disputes && deal.disputes.length > 0 && (
                          <span className={cn(
                            "inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider",
                            deal.disputes[0].status === "RESOLVED"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                              : "bg-destructive/10 text-destructive border-destructive/20"
                          )}>
                            Dispute: {deal.disputes[0].status}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span>Deal ID: {deal.id.slice(0, 10)}</span>
                        <span>Updated: {prettyDate(deal.updatedAt)}</span>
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
                        href={`/influencer/deals/${deal.id}`}
                        className="rounded-xl border border-border/50 bg-primary/10 px-4 py-2 text-sm font-bold text-primary transition-all hover:bg-primary/20"
                      >
                        Open Workspace
                      </Link>
                    )}
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        {deal.status === "NEGOTIATING" ? "Proposed" : "Amount"}
                      </p>
                      <p className="mt-2 text-lg font-black tracking-tight">
                        {deal.status === "NEGOTIATING"
                          ? lastOfferAmount != null
                            ? currency(lastOfferAmount, deal.currency)
                            : "No offer yet"
                          : currency(deal.agreedAmount, deal.currency)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        Milestones
                      </p>
                      <p className="mt-2 text-lg font-black tracking-tight">
                        {deal.milestones?.length || 0}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        Next Deadline
                      </p>
                      <p className="mt-2 text-lg font-black tracking-tight">
                        {deal.milestones?.[0]?.dueDate
                          ? new Date(
                              deal.milestones[0].dueDate,
                            ).toLocaleDateString()
                          : "No deadline"}
                      </p>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-8 grid gap-8 border-t border-border/40 pt-8 lg:grid-cols-[1fr_350px]">
                      <div className="space-y-10 min-w-0">
                        {/* Conversation history */}
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                            Conversation & Offer History
                          </h3>
                          <div className="rounded-[2rem] border border-border/50 bg-background/40 p-6">
                            <div
                              ref={(el) => {
                                chatScrollRef.current[deal.id] = el;
                              }}
                              className="max-h-60 space-y-4 overflow-y-auto pr-2"
                            >
                              {(() => {
                                const displayMessages = (
                                  deal.messages ?? []
                                ).filter((m) => {
                                  if (deal.status !== "NEGOTIATING")
                                    return true;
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
                                  const isMe =
                                    message.senderRole === "INFLUENCER";
                                  if (message.isSystem) {
                                    const meta = message.metadata as Record<
                                      string,
                                      any
                                    > | null;
                                    const isOffer =
                                      meta?.kind === "counter_offer" ||
                                      meta?.kind === "initial_offer";
                                    return (
                                      <div
                                        key={message.id}
                                        className="flex flex-col items-center gap-2 my-4"
                                      >
                                        <div className="rounded-full bg-muted/50 px-3 py-1 text-[10px] font-medium text-muted-foreground border border-border/30">
                                          {message.body}
                                        </div>
                                        {isOffer && meta?.amountInr && (
                                          <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-2 text-center">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-primary/60">
                                              {meta.kind === "counter_offer"
                                                ? "Counter Offer"
                                                : "Initial Offer"}
                                            </p>
                                            <p className="text-sm font-black text-primary">
                                              {currency(
                                                meta.amountInr,
                                                deal.currency,
                                              )}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  }
                                  return (
                                    <div
                                      key={message.id}
                                      className={cn(
                                        "flex",
                                        isMe ? "justify-end" : "justify-start",
                                      )}
                                    >
                                      <div
                                        className={cn(
                                          "max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm",
                                          isMe
                                            ? "bg-primary text-primary-foreground rounded-br-sm"
                                            : "bg-card border border-border/60 text-foreground rounded-bl-sm",
                                        )}
                                      >
                                        <p className="text-xs leading-relaxed">
                                          {message.body}
                                        </p>
                                        <p
                                          className={cn(
                                            "mt-1 text-[9px]",
                                            isMe
                                              ? "text-primary-foreground/60"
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

                            {/* Compose area */}
                            {deal.status !== "NEGOTIATING" &&
                            deal.status !== "CANCELLED" &&
                            deal.status !== "COMPLETED" ? (
                              <div className="flex items-end gap-2 pt-2 border-t border-border/40">
                                <Textarea
                                  placeholder="Message the brand…"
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
                                  className="h-10 w-10 shrink-0 rounded-xl bg-primary text-primary-foreground shadow-md"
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
                                      {currency(lastOfferAmount, deal.currency)}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      by{" "}
                                      {lastOfferRole === "BRAND"
                                        ? "brand"
                                        : "you"}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div
                                className={cn(
                                  "rounded-xl border px-4 py-2.5 text-sm font-semibold",
                                  canAccept
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                                    : lastOfferRole === "INFLUENCER"
                                      ? "border-amber-500/30 bg-amber-500/10 text-amber-700"
                                      : "border-border/50 bg-muted/40 text-muted-foreground",
                                )}
                              >
                                {canAccept
                                  ? "Brand proposed a price — you can accept or counter."
                                  : lastOfferRole === "INFLUENCER"
                                    ? "You made the last offer — waiting for the brand to respond."
                                    : "No price proposed yet — send a counter offer to start."}
                              </div>

                              <div className="flex gap-3">
                                <Button
                                  className="h-12 flex-1 rounded-xl bg-emerald-600 font-bold text-white shadow-md hover:bg-emerald-700 disabled:opacity-40"
                                  disabled={
                                    busyDealId === deal.id || !canAccept
                                  }
                                  onClick={() =>
                                    runDealAction(deal.id, async () => {
                                      await acceptInfluencerDealAction(deal.id);
                                      setActionMessage("Deal accepted.");
                                    })
                                  }
                                >
                                  <CheckCircle2 className="mr-2 h-5 w-5" />{" "}
                                  Accept Deal
                                </Button>
                                <Button
                                  variant="outline"
                                  className="h-12 flex-1 rounded-xl border-destructive/30 font-bold text-destructive hover:bg-destructive/10"
                                  disabled={busyDealId === deal.id}
                                  onClick={() =>
                                    runDealAction(deal.id, async () => {
                                      await rejectInfluencerDealAction(deal.id);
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
                                  placeholder="Add a short note for the brand..."
                                />
                                <Button
                                  className="h-11 w-full rounded-xl font-bold bg-primary text-primary-foreground shadow-md"
                                  disabled={
                                    busyDealId === deal.id ||
                                    !counterAmount[deal.id]?.trim() ||
                                    Number(counterAmount[deal.id]) <= 0 ||
                                    !canCounter
                                  }
                                  onClick={() =>
                                    runDealAction(deal.id, async () => {
                                      await counterInfluencerDealAction(
                                        deal.id,
                                        {
                                          amountInr: Number(
                                            counterAmount[deal.id],
                                          ),
                                          ...(counterMessage[deal.id]?.trim()
                                            ? {
                                                message:
                                                  counterMessage[
                                                    deal.id
                                                  ].trim(),
                                              }
                                            : {}),
                                        },
                                      );
                                      setCounterAmount((prev) => {
                                        const next = { ...prev };
                                        delete next[deal.id];
                                        return next;
                                      });
                                      setCounterMessage((prev) => {
                                        const next = { ...prev };
                                        delete next[deal.id];
                                        return next;
                                      });
                                      setLocalSuccess((prev) => ({
                                        ...prev,
                                        [deal.id]: "Counter offer sent!",
                                      }));
                                      setTimeout(() => {
                                        setLocalSuccess((prev) => {
                                          const next = { ...prev };
                                          delete next[deal.id];
                                          return next;
                                        });
                                      }, 3000);
                                      setActionMessage("Counter offer sent.");
                                    })
                                  }
                                >
                                  {busyDealId === deal.id
                                    ? "Sending..."
                                    : "Send counter"}
                                </Button>
                                {localSuccess[deal.id] && (
                                  <p className="text-center text-xs font-bold text-emerald-600 animate-in fade-in slide-in-from-top-1">
                                    {localSuccess[deal.id]}
                                  </p>
                                )}
                              </div>
                            </div>
                          ) : null}
                        </div>

                        {/* Milestones */}
                        {deal.milestones && deal.milestones.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                              Milestones
                            </h3>
                            <div className="space-y-3">
                              {deal.milestones.map((m) => {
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
                                    className="rounded-2xl border border-border/40 bg-background/60 p-4 space-y-3"
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="space-y-1">
                                        <p className="font-bold">{m.title}</p>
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
                                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${milestoneStatusTone}`}
                                        >
                                          {prettyStatus(m.status)}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                                      <span className="font-semibold text-foreground">
                                        {currency(m.amount, deal.currency)}
                                      </span>
                                      {m.dueDate && (
                                        <span>
                                          Due: {prettyDate(m.dueDate)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Brand details sidebar */}
                      <aside className="space-y-6">
                        <div className="rounded-[2rem] border border-border/50 bg-background/40 p-6 shadow-sm">
                          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                            About Brand
                          </h3>
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <Handshake className="h-6 w-6 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-bold">
                                  {deal.brand?.name ?? "Brand"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Active Collaboration
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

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

export default function InfluencerDealsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <InfluencerDealsContent />
    </Suspense>
  );
}
