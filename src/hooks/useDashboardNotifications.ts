"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getBrandNotificationsAction,
  markAllBrandNotificationsReadAction,
  markBrandNotificationReadAction,
} from "@/actions/brand-actions";
import {
  getInfluencerNotificationsAction,
  markAllInfluencerNotificationsReadAction,
  markInfluencerNotificationReadAction,
} from "@/actions/influencer-actions";

export type DashboardRole = "brand" | "influencer";

export interface DashboardNotification {
  id?: string;
  title?: string;
  message?: string;
  createdAt?: string;
  read?: boolean;
  href?: string;
  type?: string;
}

interface DashboardNotificationsPayload {
  notifications: DashboardNotification[];
  unreadCount: number;
  notificationsEnabled?: boolean;
  reason?: string;
}

export function useDashboardNotifications(role: DashboardRole) {
  const pathname = usePathname();
  const [payload, setPayload] = useState<DashboardNotificationsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyNotificationId, setBusyNotificationId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const response =
        role === "brand"
          ? await getBrandNotificationsAction()
          : await getInfluencerNotificationsAction();
      const data = response as DashboardNotificationsPayload;
      if (
        !data ||
        !Array.isArray(data.notifications) ||
        typeof data.unreadCount !== "number"
      ) {
        throw new Error("Received an invalid notifications response.");
      }
      setPayload(data);
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Failed to load notifications.",
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    void load(true);
    const intervalId = window.setInterval(() => {
      void load();
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [load, pathname]);

  const markAsRead = useCallback(async (id: string) => {
    setBusyNotificationId(id);
    setError(null);
    try {
      if (role === "brand") {
        await markBrandNotificationReadAction(id);
      } else {
        await markInfluencerNotificationReadAction(id);
      }
      await load();
      return true;
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not mark notification as read.",
      );
      return false;
    } finally {
      setBusyNotificationId(null);
    }
  }, [load, role]);

  const markAllAsRead = useCallback(async () => {
    setMarkingAll(true);
    setError(null);
    try {
      if (role === "brand") {
        await markAllBrandNotificationsReadAction();
      } else {
        await markAllInfluencerNotificationsReadAction();
      }
      await load();
      return true;
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not mark notifications as read.",
      );
      return false;
    } finally {
      setMarkingAll(false);
    }
  }, [load, role]);

  return {
    payload,
    loading,
    error,
    busyNotificationId,
    markingAll,
    load,
    markAsRead,
    markAllAsRead,
  };
}
