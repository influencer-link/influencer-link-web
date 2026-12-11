"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  Megaphone,
  Handshake,
  Heart,
  Bell,
  Settings,
  Zap,
  LogOut,
  Mail,
  Users,
  ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useBrandSession } from "@/contexts/brand-session";
import { clearAuthToken } from "@/lib/auth";
import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar";

const navItems = [
  { href: "/brand/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/brand/discover", label: "Discover", icon: Search },
  { href: "/brand/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/brand/deals", label: "Deals", icon: Handshake },
  { href: "/brand/shortlist", label: "Shortlist", icon: Heart },
  { href: "/brand/outreach", label: "Outreach", icon: Mail },
  { href: "/brand/team", label: "Team", icon: Users },
  { href: "/brand/verify", label: "Verification", icon: ShieldCheck },
];




const bottomItems = [
  { href: "/brand/notifications", label: "Notifications", icon: Bell },
  { href: "/brand/settings", label: "Settings", icon: Settings },
];

function initialsFromCompany(name: string | null | undefined, email: string) {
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

export default function BrandSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, brand, loading } = useBrandSession();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === "collapsed";

  const displayName = brand?.name || "Brand";
  const subline = user?.email ?? "";


  const handleLogout = () => {
    clearAuthToken("brand");
    router.push("/auth/brand/login");
  };

  const handleItemClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  const sidebarContent = (
    <>
      <div
        className={cn(
          "relative flex h-16 items-center border-b border-white/8 px-4 transition-all",
          isCollapsed ? "justify-center" : "px-6",
        )}
      >
        <div className="gradient-brand flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm">
          <Zap className="h-4 w-4 text-white" />
        </div>
        {!isCollapsed && (
          <>
            <span className="gradient-text ml-2 font-bold">InfluenceHub</span>
            <span className="ml-auto rounded-full bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              Brand
            </span>
          </>
        )}
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-6">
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
                isCollapsed ? "mx-auto h-12 w-12 justify-center px-0" : "gap-3 px-4 py-3",
                active
                  ? "gradient-brand scale-[1.02] text-white shadow-lg shadow-primary/20"
                  : "text-sidebar-foreground/60 hover:translate-x-1 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active && "scale-110")} />
              {!isCollapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/8 px-3 py-4">
        {bottomItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={handleItemClick}
            title={isCollapsed ? label : undefined}
            className={cn(
              "flex items-center rounded-xl text-sm font-medium transition-all duration-300",
              isCollapsed ? "mx-auto h-12 w-12 justify-center px-0" : "gap-3 px-4 py-3",
              "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span className="flex-1">{label}</span>}
          </Link>
        ))}
      </div>

      <div className="border-t border-white/8 p-4">
        <div className={cn("flex items-center gap-3", isCollapsed && "flex-col items-center")}>
          <Avatar
            className={cn(
              "h-10 w-10 ring-2 ring-primary/30 transition-all",
              isCollapsed && "h-12 w-12",
            )}
          >
            <AvatarImage src={brand?.avatarUrl ?? ""} alt="" />
            <AvatarFallback className="gradient-brand text-xs font-bold text-white">
              {loading ? "…" : initialsFromCompany(brand?.name, user?.email ?? "?")}
            </AvatarFallback>

          </Avatar>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold tracking-tight">
                {loading ? "Loading…" : displayName}
              </p>
              <p className="truncate text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {subline}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            className={cn(
              "rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive",
              isCollapsed && "mt-2",
            )}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <Sidebar className="border-r border-white/8 bg-sidebar" collapsible="icon">
      <SidebarContent className="gap-0">{sidebarContent}</SidebarContent>
    </Sidebar>
  );
}
