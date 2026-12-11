"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/influencehub/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { clearAuthToken } from "@/lib/auth";
import { SidebarTrigger } from "@/components/ui/sidebar";
import NotificationBell from "@/components/layout/NotificationBell";

const QUICK_SEARCH_ITEMS = [
  {
    href: "/influencer/dashboard",
    label: "Dashboard",
    keywords: "overview home stats",
  },
  {
    href: "/influencer/profile",
    label: "Profile & Portfolio",
    keywords: "bio portfolio creator",
  },
  {
    href: "/influencer/rates",
    label: "Rate Card",
    keywords: "pricing packages services",
  },
  {
    href: "/influencer/social",
    label: "Social Connections",
    keywords: "youtube meta instagram analytics",
  },
  {
    href: "/influencer/deals",
    label: "Deals",
    keywords: "offers negotiation milestones",
  },
  {
    href: "/influencer/wallet",
    label: "Wallet",
    keywords: "payouts earnings balance",
  },
  {
    href: "/influencer/notifications",
    label: "Notifications",
    keywords: "alerts inbox updates",
  },
  {
    href: "/influencer/settings",
    label: "Settings",
    keywords: "account preferences security",
  },
] as const;

function initialsFromName(name: string | null | undefined, email: string) {
  const n = name?.trim();
  if (n) {
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export default function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { dashboard, loading } = useInfluencerSession();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const profile = dashboard?.profile;
  const email = dashboard?.user.email ?? "";

  const getPageTitle = () => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length <= 1) return "Dashboard";
    const lastPart = parts[parts.length - 1];
    return (
      lastPart.charAt(0).toUpperCase() + lastPart.slice(1).replace(/-/g, " ")
    );
  };

  const handleLogout = () => {
    clearAuthToken("influencer");
    router.push("/auth/influencer/login");
  };

  const trimmedQuery = query.trim().toLowerCase();
  const quickSearchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return QUICK_SEARCH_ITEMS.filter((item) => {
      const haystack = `${item.label} ${item.keywords}`.toLowerCase();
      return haystack.includes(trimmedQuery);
    }).slice(0, 6);
  }, [trimmedQuery]);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border/40 bg-background/80 px-4 backdrop-blur-xl transition-all sm:px-6">
      <div className="flex flex-1 items-center gap-4">
        <SidebarTrigger className="h-9 w-9 rounded-xl" />
        <h1 className="hidden text-base font-bold md:block lg:text-lg">
          {getPageTitle()}
        </h1>
        <div className="relative w-full max-w-sm lg:max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={`Search ${getPageTitle().toLowerCase()} or jump to page...`}
            value={query}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 100)}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpen(false);
                return;
              }
              if (e.key === "Enter" && quickSearchResults[0]) {
                router.push(quickSearchResults[0].href);
                setOpen(false);
              }
            }}
            className="w-full rounded-xl bg-muted/20 border-border/40 pl-9 transition-all focus:bg-background focus:ring-primary/20"
          />
          {open && trimmedQuery ? (
            <div className="absolute top-[calc(100%+0.5rem)] z-50 w-full rounded-xl border border-border/50 bg-card/95 p-2 shadow-xl backdrop-blur">
              {quickSearchResults.length ? (
                quickSearchResults.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground/90 transition-colors hover:bg-muted/60"
                  >
                    {item.label}
                  </Link>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-muted-foreground">
                  No matching pages.
                </p>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <ThemeToggle />

        <NotificationBell role="influencer" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-9 w-9 rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-background"
            >
              <Avatar className="h-9 w-9">
                <AvatarImage
                  src={profile?.avatarUrl ?? ""}
                  alt="User profile"
                />
                <AvatarFallback className="gradient-brand text-xs font-bold text-white">
                  {loading
                    ? "…"
                    : initialsFromName(profile?.displayName, email || "?")}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {profile?.displayName?.trim() || "Creator"}
                </p>
                <p className="text-xs leading-none text-muted-foreground">
                  {email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="rounded-lg">
              <Link href="/influencer/profile">Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="rounded-lg">
              <Link href="/influencer/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="rounded-lg text-destructive focus:text-destructive"
              onClick={handleLogout}
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
