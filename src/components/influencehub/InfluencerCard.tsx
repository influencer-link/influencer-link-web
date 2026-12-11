"use client";

import { Heart, Star, TrendingUp, MapPin, MessageCircle } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import VerificationBadge from "./VerificationBadge";
import PlatformBadge from "./PlatformBadge";
import { cn } from "@/lib/utils";

export interface Influencer {
  id: string;
  /** Influencer user id (for shortlist / offers); falls back to `id` if omitted. */
  influencerUserId?: string;
  name: string;
  handle: string;
  avatar?: string;
  cover?: string;
  location: string;
  categories: string[];
  verificationLevel: "L1" | "L2" | "L3" | "unverified";
  platforms: { platform: "instagram" | "youtube" | "facebook" | "tiktok"; followers: string }[];
  engagementRate: number;
  basePrice: number;
  currency: string;
  bio: string;
  rating?: number;
  completedDeals?: number;
  isShortlisted?: boolean;
  portfolio?: Array<{
    id: string;
    platform: string;
    url: string;
    thumbnailUrl?: string | null;
  }>;
}

interface InfluencerCardProps {
  influencer: Influencer;
  onShortlist?: (id: string, val: boolean) => void;
  onInvite?: (id: string) => void;
  onViewProfile?: (profileId: string) => void;
  profileHref?: string;
}

export default function InfluencerCard({
  influencer,
  onShortlist,
  onInvite,
  onViewProfile,
  profileHref,
}: InfluencerCardProps) {
  const [shortlisted, setShortlisted] = useState(influencer.isShortlisted ?? false);

  const subjectId = influencer.influencerUserId ?? influencer.id;

  const handleShortlist = () => {
    const next = !shortlisted;
    setShortlisted(next);
    onShortlist?.(subjectId, next);
  };

  const initials = influencer.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="group relative rounded-2xl border border-border bg-card hover-lift overflow-hidden transition-all hover:border-primary/30 flex flex-col h-full">
      {/* Media Preview Section */}
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {(() => {
          const portfolioItem = influencer.portfolio?.[0];
          const mediaSrc = portfolioItem?.thumbnailUrl ?? influencer.cover ?? null;
          if (mediaSrc) {
            return (
              <div className="relative h-full w-full">
                <img
                  src={mediaSrc}
                  alt={influencer.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                {portfolioItem && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <PlatformBadge platform={portfolioItem.platform as any} followers="" className="bg-white/10 backdrop-blur-md border-white/20 text-white" />
                  </div>
                )}
              </div>
            );
          }
          if (influencer.avatar) {
            return (
              <div className="flex h-full w-full items-center justify-center bg-muted/40">
                <img
                  src={influencer.avatar}
                  alt={influencer.name}
                  className="h-20 w-20 rounded-full object-cover ring-4 ring-background/60"
                />
              </div>
            );
          }
          return (
            <div className="flex h-full w-full items-center justify-center gradient-brand opacity-30">
              <TrendingUp className="h-10 w-10 text-white opacity-60" />
            </div>
          );
        })()}
        
        {/* Shortlist Overlay */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleShortlist();
          }}
          className={cn(
            "absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all shadow-lg",
            shortlisted
              ? "bg-accent text-white"
              : "bg-black/20 text-white hover:bg-black/40"
          )}
          aria-label="Shortlist"
        >
          <Heart className={cn("h-4.5 w-4.5", shortlisted && "fill-current")} />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 ring-2 ring-primary/20 shrink-0">
              <AvatarImage src={influencer.avatar} />
              <AvatarFallback className="gradient-brand text-white font-bold text-sm">{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-bold text-base leading-tight truncate">{influencer.name}</p>
              <p className="text-xs text-muted-foreground">@{influencer.handle}</p>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {influencer.categories.slice(0, 3).map((c) => (
            <span key={c} className="text-[10px] font-semibold bg-primary/5 text-primary px-2.5 py-0.5 rounded-full border border-primary/10 uppercase tracking-wider">{c}</span>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-xl bg-muted/30 p-3 border border-border/50">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Engagement</p>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-sm font-bold text-foreground">{influencer.engagementRate}%</span>
            </div>
          </div>
          <div className="rounded-xl bg-muted/30 p-3 border border-border/50">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Base Price</p>
            <p className="text-sm font-bold text-foreground">₹{influencer.basePrice.toLocaleString()}</p>
          </div>
        </div>

        {/* Bio */}
        <p className="text-xs text-muted-foreground line-clamp-2 mb-6 flex-1 italic">"{influencer.bio}"</p>

        {/* Platforms & Actions */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 pb-1">
            {influencer.platforms.map(({ platform, followers }) => (
              <PlatformBadge key={platform} platform={platform} followers={followers} />
            ))}
          </div>
          
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-[1.5] gradient-brand border-0 text-white hover:opacity-90 shadow-md h-10 font-bold"
              onClick={() => onInvite?.(subjectId)}
            >
              <MessageCircle className="h-4 w-4 mr-2" /> Send Offer
            </Button>
            {profileHref ? (
              <Button size="sm" variant="outline" className="flex-1 h-10 font-semibold border-2" asChild>
                <Link href={profileHref}>Profile</Link>
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="flex-1 h-10 font-semibold border-2"
                onClick={() => onViewProfile?.(influencer.id)}
              >
                Profile
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
