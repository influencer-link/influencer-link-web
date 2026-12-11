"use client";

import type { CSSProperties, ReactNode } from "react";
import { BrandSessionProvider } from "@/contexts/brand-session";
import BrandSidebar from "@/components/layout/BrandSidebar";
import BrandDashboardHeader from "@/components/layout/BrandDashboardHeader";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function BrandShell({ children }: { children: ReactNode }) {
  return (
    <BrandSessionProvider>
      <SidebarProvider
        className="h-screen overflow-hidden bg-background text-foreground"
        style={
          {
            "--sidebar-width-icon": "5rem",
          } as CSSProperties
        }
      >
        <BrandSidebar />
        <SidebarInset className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-transparent">
          <div className="pointer-events-none absolute top-[-10%] left-[-10%] -z-10 h-[40%] w-[40%] rounded-full bg-primary/5 blur-[120px]" />
          <div className="pointer-events-none absolute right-[-10%] bottom-[-10%] -z-10 h-[40%] w-[40%] rounded-full bg-accent/5 blur-[120px]" />
          <BrandDashboardHeader />
          <main className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-6">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </BrandSessionProvider>
  );
}
