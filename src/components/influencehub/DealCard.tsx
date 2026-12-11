"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Check, X, ArrowLeftRight, Clock, ChevronDown, ChevronUp, IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";

export type DealStatus = "requested" | "negotiating" | "accepted" | "rejected" | "withdrawn" | "in_progress" | "completed";

export interface NegotiationRound {
  id: string;
  authorRole: "brand" | "influencer";
  authorName: string;
  proposedPrice: number;
  currency: string;
  message: string;
  createdAt: string;
}

export interface Deal {
  id: string;
  campaignTitle: string;
  influencerName: string;
  influencerHandle: string;
  influencerAvatar?: string;
  status: DealStatus;
  rounds: NegotiationRound[];
  currentUserRole: "brand" | "influencer";
}

const statusConfig: Record<DealStatus, { label: string; color: string }> = {
  requested: { label: "Requested", color: "bg-blue-500/15 text-blue-400" },
  negotiating: { label: "Negotiating", color: "bg-amber-500/15 text-amber-400" },
  accepted: { label: "Accepted", color: "bg-emerald-500/15 text-emerald-400" },
  rejected: { label: "Rejected", color: "bg-red-500/15 text-red-400" },
  withdrawn: { label: "Withdrawn", color: "bg-muted text-muted-foreground" },
  in_progress: { label: "In Progress", color: "bg-primary/15 text-primary" },
  completed: { label: "Completed", color: "bg-emerald-500/15 text-emerald-400" },
};

export default function DealCard({ deal }: { deal: Deal }) {
  const [expanded, setExpanded] = useState(false);
  const [counterMsg, setCounterMsg] = useState("");
  const [counterPrice, setCounterPrice] = useState("");

  const lastRound = deal.rounds[deal.rounds.length - 1];
  const canAct = ["requested", "negotiating"].includes(deal.status);
  const { label, color } = statusConfig[deal.status];
  const initials = deal.influencerName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className={cn("rounded-2xl border bg-card transition-all", expanded ? "border-primary/30" : "border-border")}>
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 ring-2 ring-primary/20">
              <AvatarImage src={deal.influencerAvatar} />
              <AvatarFallback className="gradient-brand text-white text-xs font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm">{deal.influencerName}</p>
              <p className="text-xs text-muted-foreground">@{deal.influencerHandle}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{deal.campaignTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={cn("text-[11px] font-semibold px-2.5 py-0.5 rounded-full", color)}>{label}</span>
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Latest offer summary */}
        {lastRound && (
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3">
            <IndianRupee className="h-4 w-4 text-primary flex-shrink-0" />
            <div className="flex-1">
              <span className="text-sm font-bold text-foreground">₹{lastRound.proposedPrice.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground ml-2">latest offer · Round {deal.rounds.length}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {lastRound.createdAt}
            </div>
          </div>
        )}
      </div>

      {/* Expanded negotiation thread */}
      {expanded && (
        <div className="border-t border-border px-5 pb-5 pt-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Negotiation History</p>
          <div className="space-y-3 mb-4">
            {deal.rounds.map((round, idx) => {
              const isMine = round.authorRole === deal.currentUserRole;
              return (
                <div key={round.id} className={cn("flex gap-3", isMine ? "flex-row-reverse" : "flex-row")}>
                  <div className={cn(
                    "flex-shrink-0 flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold",
                    isMine ? "gradient-brand text-white" : "bg-muted text-muted-foreground"
                  )}>
                    {idx + 1}
                  </div>
                  <div className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-3",
                    isMine ? "bg-primary/10 border border-primary/20 rounded-tr-sm" : "bg-muted rounded-tl-sm"
                  )}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-semibold">{round.authorName}</span>
                      <span className="text-[11px] font-bold text-primary">₹{round.proposedPrice.toLocaleString()}</span>
                      <span className="text-[10px] text-muted-foreground ml-auto">{round.createdAt}</span>
                    </div>
                    <p className="text-xs text-foreground/80">{round.message}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Counter-offer form */}
          {canAct && (
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground">Your Response</p>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="number"
                    placeholder="Counter price"
                    value={counterPrice}
                    onChange={(e) => setCounterPrice(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>
              <Textarea
                placeholder="Add a message with your counter offer..."
                value={counterMsg}
                onChange={(e) => setCounterMsg(e.target.value)}
                className="resize-none text-sm h-20 rounded-xl"
              />
              <div className="flex gap-2">
                <Button size="sm" className="flex-1 gradient-brand border-0 text-white hover:opacity-90">
                  <ArrowLeftRight className="h-3.5 w-3.5 mr-1.5" /> Counter
                </Button>
                <Button size="sm" className="flex-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25">
                  <Check className="h-3.5 w-3.5 mr-1.5" /> Accept
                </Button>
                <Button size="sm" variant="outline" className="flex-1 text-destructive hover:bg-destructive/10 border-destructive/20">
                  <X className="h-3.5 w-3.5 mr-1.5" /> Reject
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
