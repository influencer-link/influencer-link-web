"use client";

import {
  Suspense,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation"; // <-- Import usePathname
import { InfluencerSessionProvider } from "@/contexts/influencer-session";
import InfluencerSidebar from "@/components/layout/InfluencerSidebar";
import DashboardHeader from "@/components/layout/DashboardHeader";
import OnboardingGateModal from "@/components/influencer/OnboardingGateModal";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function InfluencerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname(); // <-- Track the current route
  const mainRef = useRef<HTMLElement>(null); // <-- Create a ref for the scrollable container

  // Scroll to top whenever the pathname changes
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo(0, 0);
    }
  }, [pathname]);

  return (
    <InfluencerSessionProvider>
      <SidebarProvider
        className="min-h-svh bg-background text-foreground"
        style={
          {
            "--sidebar-width-icon": "5rem",
          } as CSSProperties
        }
      >
        <InfluencerSidebar />
        <SidebarInset className="relative flex h-svh min-w-0 flex-1 flex-col overflow-hidden bg-transparent">
          {/* blurs */}
          <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10" />
          <div className="absolute right-[-10%] bottom-[-10%] h-[40%] w-[40%] rounded-full bg-accent/5 blur-[120px] pointer-events-none -z-10" />

          {/* sits at top, never scrolls */}
          <DashboardHeader />

          <Suspense fallback={null}>
            <OnboardingGateModal />
          </Suspense>

          {/* only this scrolls */}
          <main
            ref={mainRef}
            className="flex-1 overflow-y-auto px-3 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-6"
          >
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </InfluencerSessionProvider>
  );
}
