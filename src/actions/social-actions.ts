"use client";

import { getAuthToken } from "@/lib/auth";
import {
  completeMetaCallback,
  completeYouTubeCallback,
  disconnectSocialAccount,
  downloadYouTubeAnalyticsExport,
  getMetaAnalytics,
  getSocialOverview,
  getYouTubeDetailedAnalytics,
  refreshSocialOverview,
  startMetaConnect,
  startYouTubeConnect,
  type YouTubeDetailedAnalyticsParams,
} from "@/lib/social";

export type {
  SocialOverviewProvider,
  SocialOverviewResponse,
  SocialOverviewYouTubeDetail,
  MetaAnalyticsResponse,
  YouTubeDetailedAnalyticsResponse,
  YouTubeDetailedAnalyticsParams,
} from "@/lib/social";

function requireToken() {
  const token = getAuthToken("influencer");
  if (!token) {
    throw new Error("Not signed in.");
  }
  return token;
}

export async function getSocialOverviewAction() {
  return getSocialOverview(requireToken());
}

export async function getMetaAnalyticsAction(since: string, until: string) {
  return getMetaAnalytics(requireToken(), since, until);
}

export async function getYouTubeDetailedAnalyticsAction(
  params: YouTubeDetailedAnalyticsParams = {},
) {
  return getYouTubeDetailedAnalytics(requireToken(), params);
}

export async function downloadYouTubeAnalyticsExportAction(
  params: YouTubeDetailedAnalyticsParams & { format?: "csv" | "json" } = {},
) {
  return downloadYouTubeAnalyticsExport(requireToken(), params);
}

export async function refreshSocialOverviewAction() {
  return refreshSocialOverview(requireToken());
}

export async function startMetaConnectAction(
  device: "web" | "app" = "web",
  redirectAfter?: string,
) {
  return startMetaConnect(requireToken(), device, redirectAfter);
}

export async function startYouTubeConnectAction(
  device: "web" | "app" = "web",
  redirectAfter?: string,
) {
  return startYouTubeConnect(requireToken(), device, redirectAfter);
}

export async function disconnectSocialAccountAction(
  platform: "FACEBOOK" | "YOUTUBE" | "INSTAGRAM" | "META",
) {
  return disconnectSocialAccount(requireToken(), platform);
}

export async function completeMetaCallbackAction(params: {
  state: string;
  code?: string | null;
  errorReason?: string | null;
}) {
  return completeMetaCallback(params);
}

export async function completeYouTubeCallbackAction(params: {
  state: string;
  code?: string | null;
  errorDescription?: string | null;
}) {
  return completeYouTubeCallback(params);
}
