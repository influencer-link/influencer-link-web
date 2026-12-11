"use client";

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
import { useBrandSession } from "@/contexts/brand-session";
import { clearAuthToken } from "@/lib/auth";
import { SidebarTrigger } from "@/components/ui/sidebar";
import NotificationBell from "@/components/layout/NotificationBell";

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

export default function BrandDashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, brand, loading } = useBrandSession();

  const email = user?.email ?? "";
  const company = brand?.name || "Brand";

  const getPageTitle = () => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length <= 1) return "Dashboard";
    const lastPart = parts[parts.length - 1] ?? "dashboard";
    if (lastPart.match(/^[a-z0-9]{20,}$/i)) return "Detail";
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1).replace(/-/g, " ");
  };

  const handleLogout = () => {
    clearAuthToken("brand");
    router.push("/auth/brand/login");
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-border/40 bg-background/80 px-4 backdrop-blur-xl transition-all sm:px-6">
      <div className="flex flex-1 items-center gap-4">
        <SidebarTrigger className="h-9 w-9 rounded-xl" />
        <h1 className="hidden text-base font-bold md:block lg:text-lg">{getPageTitle()}</h1>
        <div className="relative w-full max-w-sm lg:max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search creators, campaigns..."
            className="w-full rounded-xl border-border/40 bg-muted/20 pl-9 transition-all focus:bg-background focus:ring-primary/20"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <ThemeToggle />
        <NotificationBell role="brand" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-9 w-9 rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-background"
            >
              <Avatar className="h-9 w-9">
                <AvatarImage src={brand?.avatarUrl ?? ""} alt="" />
                <AvatarFallback className="gradient-brand text-xs font-bold text-white">
                  {loading ? "…" : initialsFromCompany(brand?.name, email || "?")}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{company}</p>
                <p className="text-xs leading-none text-muted-foreground">{email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="rounded-lg">
              <Link href="/brand/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="rounded-lg">
              <Link href="/brand/campaigns">Campaigns</Link>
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
