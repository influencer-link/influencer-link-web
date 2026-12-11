import { apiRequest } from "@/lib/api";

export type SocialPlatform =
  | "FACEBOOK"
  | "INSTAGRAM"
  | "YOUTUBE";

export type SocialOverviewMetaDetail = {
  pageName?: string | null;
  instagramHandle?: string | null;
  instagramName?: string | null;
  latestMedia?: unknown[];
};

export type SocialOverviewYouTubeDetail = {
  channelId?: string | null;
  channelTitle?: string | null;
  channelCustomUrl?: string | null;
  channelDescription?: string | null;
  channelBannerUrl?: string | null;
  channelCountry?: string | null;
  subscriberCount?: number | null;
  videoCount?: number | null;
  totalViewCount?: string | null;
  topicCategories?: string[];
  latestVideos?: unknown[];
  performance?: {
    totalVideosAnalyzed?: number;
    totalViewsAnalyzed?: number;
    totalLikesAnalyzed?: number;
    totalCommentsAnalyzed?: number;
    avgViews?: number;
    avgLikes?: number;
    avgComments?: number;
    avgEngagementCount?: number;
    engagementRateByViews?: number;
    engagementRateBySubscribers?: number;
    latestPublishedAt?: string | null;
    topVideoByViews?: {
      id?: string;
      title?: string | null;
      viewCount?: string | null;
      likeCount?: string | null;
      commentCount?: string | null;
      videoUrl?: string;
    } | null;
  } | null;
  channelInfo?: {
    keywords?: string | null;
    topicIds?: string[];
    defaultLanguage?: string | null;
    hiddenSubscriberCount?: boolean;
  } | null;
  contentBreakdown?: {
    totalVideosAnalyzed?: number;
    shortsCount?: number;
    longFormCount?: number;
    shortsPercentage?: number;
    avgShortsViews?: number | null;
    avgLongFormViews?: number | null;
    topCategories?: Array<{
      categoryId?: string;
      categoryName?: string;
      count?: number;
    }>;
    topTags?: Array<{
      tag?: string;
      count?: number;
    }>;
    languages?: Array<{
      language?: string;
      count?: number;
    }>;
    lastUpdatedAt?: string | null;
  } | null;
  channelAnalytics?: {
    views?: number;
    estimatedMinutesWatched?: number;
    averageViewDuration?: number;
    averageViewPercentage?: number;
    impressions?: number;
    impressionClickThroughRate?: number;
    subscribersGained?: number;
    subscribersLost?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    dateRange?: {
      startDate?: string;
      endDate?: string;
    };
    lastUpdatedAt?: string | null;
  } | null;
  topVideosLast30Days?: {
    items?: Array<{
      id?: string;
      title?: string | null;
      url?: string;
      publishedAt?: string | null;
      thumbnailUrl?: string | null;
      metrics?: {
        viewsLast30Days?: number;
        likesLast30Days?: number | null;
        commentsLast30Days?: number | null;
      };
    }>;
    dateRange?: {
      startDate?: string;
      endDate?: string;
    };
    refreshedAt?: string | null;
  } | null;
  demographics?: {
    ageGenderBreakdown?: Array<{
      ageGroup?: string;
      gender?: string;
      viewerPercentage?: number;
    }>;
    topCountries?: Array<{
      country?: string;
      views?: number;
      estimatedMinutesWatched?: number;
    }>;
    topStatesInTopCountry?: Array<{
      country?: string;
      province?: string;
      views?: number;
      estimatedMinutesWatched?: number;
    }>;
    deviceBreakdown?: Array<{
      deviceType?: string;
      views?: number;
      estimatedMinutesWatched?: number;
    }>;
    operatingSystemBreakdown?: Array<{
      operatingSystem?: string;
      views?: number;
      estimatedMinutesWatched?: number;
    }>;
    subscribedStatusBreakdown?: Array<{
      subscribedStatus?: string;
      views?: number;
      estimatedMinutesWatched?: number;
    }>;
    trafficSources?: Array<{
      sourceType?: string;
      views?: number;
      estimatedMinutesWatched?: number;
    }>;
    sharingServices?: Array<{
      service?: string;
      shares?: number;
    }>;
    creatorContentTypeBreakdown?: Array<{
      contentType?: string;
      views?: number;
      estimatedMinutesWatched?: number;
      likes?: number;
      comments?: number;
      shares?: number;
    }>;
    dailyTrend?: Array<{
      day?: string;
      views?: number;
      likes?: number;
      comments?: number;
      subscribersGained?: number;
    }>;
    dateRange?: {
      startDate?: string;
      endDate?: string;
    };
    lastUpdatedAt?: string | null;
  } | null;
};

export type SocialOverviewProvider = {
  platform: string;
  status: string;
  providerAccountId?: string | null;
  followersCount?: number | null;
  mediaCount?: number | null;
  connectedAt?: string | null;
  lastSyncAt?: string | null;
  detail?: SocialOverviewMetaDetail | SocialOverviewYouTubeDetail | null;
};

export type SocialOverviewResponse = {
  providers: SocialOverviewProvider[];
};

export type SocialStartResponse = {
  authUrl?: string;
  redirectUri?: string;
};

export type SocialRefreshResponse = {
  refreshed: Array<{ platform: string; summary: unknown }>;
  failed: Array<{ platform: string; error: string }>;
};

export type MetaAnalyticsBreakdown = {
  label: string;
  group: string | null;
  value: number;
};

export type MetaAnalyticsPost = {
  id: string | null;
  caption: string | null;
  mediaType: string | null;
  mediaUrl: string | null;
  thumbnailUrl: string | null;
  permalink: string | null;
  publishedAt: string | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  reactions: number | null;
  insightsAvailable?: boolean;
  commentsAvailable?: boolean;
  insights?: Record<string, unknown>;
  commentsList?: Array<Record<string, unknown>>;
};

export type MetaPlatformAnalytics = {
  platform: "FACEBOOK" | "INSTAGRAM";
  accountAvailable: boolean;
  error?: string;
  profile?: Record<string, unknown> | null;
  dateRange?: { since: string; until: string };
  kpis?: {
    followers: number | null;
    following: number | null;
    reach: number | null;
    views?: number | null;
    uniqueMediaViews?: number | null;
    profileViews: number | null;
    websiteClicks: number | null;
    engagement: number | null;
    interactions: number | null;
    follows: number | null;
    unfollows: number | null;
    onlineFollowers: number | null;
  };
  trends?: Array<Record<string, string | number | null>>;
  audience?: {
    ageGender: MetaAnalyticsBreakdown[];
    countries: MetaAnalyticsBreakdown[];
    cities: MetaAnalyticsBreakdown[];
    reachedAgeGender: MetaAnalyticsBreakdown[];
    engagedAgeGender: MetaAnalyticsBreakdown[];
  };
  posts?: MetaAnalyticsPost[];
  media?: {
    photos: MetaAnalyticsPost[];
    videos: MetaAnalyticsPost[];
    feed: MetaAnalyticsPost[];
  };
  availability?: Record<string, {
    available: boolean;
    error?: string;
    errorCode?: string;
    retryAfterSeconds?: number;
  }>;
  raw?: Record<string, unknown>;
};

export type MetaAnalyticsResponse = {
  fetchedAt: string;
  apiVersion: string;
  dateRange: { since: string; until: string };
  accounts: {
    instagram: MetaPlatformAnalytics;
    facebook: MetaPlatformAnalytics;
  };
};

export type YouTubeDetailedAnalyticsParams = {
  startDate?: string;
  endDate?: string;
  country?: string;
  trafficSource?: string;
  videoId?: string;
};

export type YouTubeDetailedAnalyticsResponse = {
  channelId: string | null;
  channelTitle: string | null;
  dateRange: { startDate: string; endDate: string };
  filters: {
    country: string | null;
    trafficSource: string | null;
    videoId: string | null;
  };
  summary: {
    views: number;
    estimatedMinutesWatched: number;
    averageViewDuration: number;
    averageViewPercentage: number;
    subscribersGained: number;
    subscribersLost: number;
    likes: number;
    comments: number;
    shares: number;
    impressions: number;
    impressionClickThroughRate: number;
  };
  dailyTrend: Array<{
    day: string;
    views: number;
    estimatedMinutesWatched: number;
    likes: number;
    comments: number;
    subscribersGained: number;
  }>;
  ageGenderBreakdown: Array<{
    ageGroup: string;
    gender: string;
    viewerPercentage: number;
  }>;
  countries: Array<{
    country: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  states: Array<{
    country: string;
    province: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  cities: Array<{
    country: string;
    city: string;
    views: number;
  }>;
  trafficSources: Array<{
    sourceType: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  trafficSourceDetails: Array<{
    sourceType: string;
    detail: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  deviceBreakdown: Array<{
    deviceType: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  operatingSystemBreakdown: Array<{
    operatingSystem: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  playbackLocations: Array<{
    locationType: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  subscribedStatusBreakdown: Array<{
    subscribedStatus: string;
    views: number;
    estimatedMinutesWatched: number;
  }>;
  sharingServices: Array<{
    service: string;
    shares: number;
  }>;
  creatorContentTypeBreakdown: Array<{
    contentType: string;
    views: number;
    estimatedMinutesWatched: number;
    likes: number;
    comments: number;
    shares: number;
  }>;
  perVideoBreakdown: Array<{
    id: string;
    title: string;
    url: string;
    views: number;
    estimatedMinutesWatched: number;
    averageViewDuration: number;
    likes: number;
    comments: number;
    shares: number;
  }>;
};

export async function getYouTubeDetailedAnalytics(
  token: string,
  params: YouTubeDetailedAnalyticsParams = {},
) {
  const query = new URLSearchParams();
  if (params.startDate) query.set("startDate", params.startDate);
  if (params.endDate) query.set("endDate", params.endDate);
  if (params.country) query.set("country", params.country);
  if (params.trafficSource) query.set("trafficSource", params.trafficSource);
  if (params.videoId) query.set("videoId", params.videoId);
  const qs = query.toString();
  return apiRequest<YouTubeDetailedAnalyticsResponse>(
    `/api/social/youtube/me/analytics${qs ? `?${qs}` : ""}`,
    { token },
  );
}

export async function downloadYouTubeAnalyticsExport(
  token: string,
  params: YouTubeDetailedAnalyticsParams & { format?: "csv" | "json" } = {},
) {
  const format = params.format ?? "csv";
  const query = new URLSearchParams({ format });
  if (params.startDate) query.set("startDate", params.startDate);
  if (params.endDate) query.set("endDate", params.endDate);
  if (params.country) query.set("country", params.country);
  if (params.trafficSource) query.set("trafficSource", params.trafficSource);
  if (params.videoId) query.set("videoId", params.videoId);

  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
  const res = await fetch(
    `${baseUrl}/api/social/youtube/me/analytics/export?${query.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (!res.ok) {
    throw new Error("Failed to export YouTube analytics.");
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `youtube-analytics-${params.startDate ?? "recent"}-to-${params.endDate ?? "today"}.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function getSocialOverview(token: string) {
  return apiRequest<SocialOverviewResponse>("/api/social/me/overview", { token });
}

export async function getMetaAnalytics(
  token: string,
  since: string,
  until: string,
) {
  const query = new URLSearchParams({ since, until });
  return apiRequest<MetaAnalyticsResponse>(
    `/api/social/meta/analytics?${query.toString()}`,
    { token },
  );
}

export async function refreshSocialOverview(token: string) {
  return apiRequest<SocialRefreshResponse>("/api/social/me/refresh", {
    method: "POST",
    token,
  });
}

export async function getSocialAccountByPlatform(
  token: string,
  platform: "FACEBOOK" | "YOUTUBE" | "INSTAGRAM",
) {
  return apiRequest<{ account: unknown }>(
    `/api/social/me/${encodeURIComponent(platform)}`,
    { token },
  );
}

export async function disconnectSocialAccount(
  token: string,
  platform: "FACEBOOK" | "INSTAGRAM" | "YOUTUBE" | "META",
) {
  return apiRequest<{ message?: string }>(
    `/api/social/me/${encodeURIComponent(platform)}`,
    { method: "DELETE", token },
  );
}

export async function startMetaConnect(
  token: string,
  device: "web" | "app" = "web",
  redirectAfter?: string,
) {
  const query = new URLSearchParams({
    device,
    ...(redirectAfter ? { redirectAfter } : {}),
  });
  return apiRequest<SocialStartResponse>(
    `/api/social/meta/start?${query.toString()}`,
    { token },
  );
}

export async function startYouTubeConnect(
  token: string,
  device: "web" | "app" = "web",
  redirectAfter?: string,
) {
  const query = new URLSearchParams({
    device,
    ...(redirectAfter ? { redirectAfter } : {}),
  });
  return apiRequest<SocialStartResponse>(
    `/api/social/youtube/start?${query.toString()}`,
    { token },
  );
}

export async function completeMetaCallback(params: {
  state: string;
  code?: string | null;
  errorReason?: string | null;
}) {
  const query = new URLSearchParams({
    state: params.state,
    code: params.code ?? "",
    error_reason: params.errorReason ?? "",
  });
  return apiRequest(`/api/social/meta/callback?${query.toString()}`);
}

export async function completeYouTubeCallback(params: {
  state: string;
  code?: string | null;
  errorDescription?: string | null;
}) {
  const query = new URLSearchParams({
    state: params.state,
    code: params.code ?? "",
    error_description: params.errorDescription ?? "",
  });
  return apiRequest(`/api/social/youtube/callback?${query.toString()}`);
}
