"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  User,
  IndianRupee,
  Share2,
  Handshake,
  Wallet,
  Bell,
  Settings,
  Zap,
  LogOut,
  Megaphone,
  Mail,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { clearAuthToken } from "@/lib/auth";
import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar";

const navItems = [
  { href: "/influencer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/influencer/profile", label: "Profile & Portfolio", icon: User },
  { href: "/influencer/rates", label: "Rate Card", icon: IndianRupee },
  { href: "/influencer/social", label: "Social Connections", icon: Share2 },
  { href: "/influencer/analytics", label: "Meta Analytics", icon: BarChart3 },
  { href: "/influencer/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/influencer/deals", label: "Deals", icon: Handshake },
  { href: "/influencer/outreach", label: "Outreach", icon: Mail },
  { href: "/influencer/wallet", label: "Wallet", icon: Wallet },
];

const bottomItems = [
  { href: "/influencer/notifications", label: "Notifications", icon: Bell },
  { href: "/influencer/settings", label: "Settings", icon: Settings },
];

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

export default function InfluencerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { dashboard, loading } = useInfluencerSession();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === "collapsed";

  const profile = dashboard?.profile;
  const displayName = profile?.displayName?.trim() || "Creator";
  const handle = profile?.username ? `@${profile.username}` : dashboard?.user.email ?? "";

  const handleLogout = () => {
    clearAuthToken("influencer");
    router.push("/auth/influencer/login");
  };

  const handleItemClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const sidebarContent = (
    <>
      <div className={cn("relative flex h-16 items-center border-b border-white/8 transition-all px-4", isCollapsed ? "justify-center" : "px-6")}>
        <div className="gradient-brand flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm">
          <Zap className="h-4 w-4 text-white" />
        </div>
        {!isCollapsed && (
          <>
            <span className="gradient-text font-bold ml-2">InfluenceHub</span>
            <span className="ml-auto text-[10px] font-bold text-zinc-600 dark:text-zinc-300 bg-zinc-200/70 dark:bg-zinc-800 px-1.5 py-0.5 rounded-full">
              Creator
            </span>
          </>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={handleItemClick}
              title={isCollapsed ? label : undefined}
              className={cn(
                "flex items-center rounded-xl text-sm font-bold transition-all duration-300",
                isCollapsed ? "justify-center h-12 w-12 mx-auto px-0" : "gap-3 px-4 py-3",
                active
                  ? "gradient-brand text-white shadow-lg shadow-primary/20 scale-[1.02]"
                  : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent hover:translate-x-1",
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active && "scale-110")} />
              {!isCollapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/8 px-3 py-4 space-y-2">
        {bottomItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={handleItemClick}
            title={isCollapsed ? label : undefined}
            className={cn(
              "flex items-center rounded-xl text-sm font-medium transition-all duration-300",
              isCollapsed ? "justify-center h-12 w-12 mx-auto px-0" : "gap-3 px-4 py-3",
              "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>{label}</span>}
          </Link>
        ))}
      </div>

      <div className="border-t border-white/8 p-4">
        <div className={cn("flex items-center gap-3", isCollapsed && "flex-col items-center")}>
          <Avatar className={cn("h-10 w-10 ring-2 ring-primary/30 transition-all", isCollapsed && "h-12 w-12")}>
            <AvatarImage src={profile?.avatarUrl ?? ""} alt="" />
            <AvatarFallback className="gradient-brand text-white text-xs font-bold">
              {loading ? "…" : initialsFromName(profile?.displayName, dashboard?.user.email ?? "?")}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate tracking-tight">
                {loading ? "Loading…" : displayName}
              </p>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest truncate">{handle}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            className={cn("text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-destructive/5", isCollapsed && "mt-2")}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <Sidebar
      className="border-r border-white/8 bg-sidebar"
      collapsible="icon"
    >
      <SidebarContent className="gap-0">{sidebarContent}</SidebarContent>
    </Sidebar>
  );
}
