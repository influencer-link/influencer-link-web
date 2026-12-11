"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { type InfluencerDashboard } from "@/lib/influencer-api";
import {
  getInfluencerDashboardAction,
} from "@/actions/influencer-actions";
import {
  getSocialOverviewAction,
} from "@/actions/social-actions";
import type { SocialOverviewResponse } from "@/lib/social";

type InfluencerSessionValue = {
  dashboard: InfluencerDashboard | null;
  social: SocialOverviewResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const InfluencerSessionContext = createContext<InfluencerSessionValue | null>(
  null,
);

export function InfluencerSessionProvider({ children }: { children: ReactNode }) {
  const [dashboard, setDashboard] = useState<InfluencerDashboard | null>(null);
  const [social, setSocial] = useState<SocialOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const doFetch = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) setLoading(true);
    setError(null);

    try {
      const [dash, overview] = await Promise.all([
        getInfluencerDashboardAction(),
        getSocialOverviewAction(),
      ]);
      setDashboard(dash);
      setSocial(overview);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load profile.");
      setDashboard(null);
      setSocial(null);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  // Silent refresh — updates data in background without showing full-page spinner
  const refresh = useCallback(() => doFetch(false), [doFetch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void doFetch(true); // Initial load — show spinner
    }, 0);
    return () => window.clearTimeout(timer);
  }, [doFetch]);

  const value = useMemo(
    () => ({
      dashboard,
      social,
      loading,
      error,
      refresh,
    }),
    [dashboard, social, loading, error, refresh],
  );

  return (
    <InfluencerSessionContext.Provider value={value}>
      {children}
    </InfluencerSessionContext.Provider>
  );
}

export function useInfluencerSession() {
  const ctx = useContext(InfluencerSessionContext);
  if (!ctx) {
    throw new Error("useInfluencerSession must be used within InfluencerSessionProvider");
  }
  return ctx;
}
