"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BrandUserDto, BrandOrganizationDto, BrandMemberRole } from "@/lib/brand-api";
import { getBrandSessionAction } from "@/actions/brand-actions";
import { getAuthToken } from "@/lib/auth";


type BrandSessionValue = {
  user: {
    userId: string;
    email: string;
    brandId: string;
    brandRole: BrandMemberRole;
  } | null;
  brand: BrandOrganizationDto | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};


const BrandSessionContext = createContext<BrandSessionValue | null>(null);

export function BrandSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<BrandSessionValue["user"]>(null);
  const [brand, setBrand] = useState<BrandOrganizationDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getBrandSessionAction();
      setUser({
        userId: res.userId,
        email: res.email,
        brandId: res.brandId,
        brandRole: res.brandRole,
      });
      setBrand(res.brand);
    } catch (e) {

      setError(e instanceof Error ? e.message : "Failed to load brand account.");
      setUser(null);
      setBrand(null);

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const token = getAuthToken("brand");

  const value = useMemo(
    () => ({ user, brand, token, loading, error, refresh }),
    [user, brand, token, loading, error, refresh],
  );


  return (
    <BrandSessionContext.Provider value={value}>{children}</BrandSessionContext.Provider>
  );
}

export function useBrandSession() {
  const ctx = useContext(BrandSessionContext);
  if (!ctx) {
    throw new Error("useBrandSession must be used within BrandSessionProvider");
  }
  return ctx;
}
