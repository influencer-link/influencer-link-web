import { Megaphone, Users, Calendar, DollarSign, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface Campaign {
  id: string;
  title: string;
  objective: string;
  budgetMin: number;
  budgetMax: number;
  currency: string;
  deadline: string;
  status: "draft" | "active" | "paused" | "completed";
  inviteCount?: number;
  dealsCount?: number;
}

const statusConfig: Record<Campaign["status"], { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
  active: { label: "Active", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  paused: { label: "Paused", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  completed: { label: "Completed", className: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

interface CampaignCardProps {
  campaign: Campaign;
}

export default function CampaignCard({ campaign }: CampaignCardProps) {
  const { label, className } = statusConfig[campaign.status];

  return (
    <Link href={`/brand/campaigns/${campaign.id}`}>
      <div className="group rounded-2xl border border-border bg-card p-5 hover-lift hover:border-primary/30 transition-all cursor-pointer">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Megaphone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">{campaign.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{campaign.objective}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={cn("text-[11px] font-semibold px-2 py-0.5 rounded-full border", className)}>{label}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold">
                {campaign.budgetMin || campaign.budgetMax
                  ? `₹${(campaign.budgetMin || 0).toLocaleString()}–${(campaign.budgetMax || 0).toLocaleString()}`
                  : "Not set"}
              </p>
              <p className="text-[10px] text-muted-foreground">Budget</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold">{campaign.inviteCount ?? 0} invited</p>
              <p className="text-[10px] text-muted-foreground">{campaign.dealsCount ?? 0} deals</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold">{campaign.deadline}</p>
              <p className="text-[10px] text-muted-foreground">Deadline</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
