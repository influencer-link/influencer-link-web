import { apiRequest } from "@/lib/api";
import type { DealMilestoneDto } from "@/lib/influencer-api";

export type BrandMemberRole = "OWNER" | "ADMIN" | "MEMBER";
export type BrandVerificationStatus =
  | "UNVERIFIED"
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "REJECTED";

export type DealMessageDto = {
  id: string;
  senderRole: string;
  body: string;
  isSystem: boolean;
  metadata?: Record<string, unknown> | null;
  attachmentUrl?: string | null;
  attachmentMimeType?: string | null;
  attachmentBytes?: number | null;
  createdAt: string;
  updatedAt: string;
  clientMessageId?: string;
};

export type BrandUserDto = {
  id: string;
  email: string;
  status: string;
  role: BrandMemberRole;
  brandId: string;
  createdAt: string;
  updatedAt: string;
  companyName?: string | null;
  industry?: string | null;
  website?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};

export type BrandOrganizationDto = {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  bio: string | null;
  avatarUrl: string | null;
  verificationStatus: BrandVerificationStatus;
  registrationNumber: string | null;
  verificationDocs: any[];
  createdAt: string;
  updatedAt: string;
};

export type BrandMemberDto = {
  id: string;
  email: string;
  role: BrandMemberRole;
  status: string;
  createdAt: string;
};

export type BrandCampaignStatus = "DRAFT" | "PUBLISHED" | "PAUSED" | "CLOSED";

export type BrandCampaignDto = {
  id: string;
  brandUserId: string;
  title: string;
  description: string;
  objective: string | null;
  status: BrandCampaignStatus;
  budgetMin: number | null;
  budgetMax: number | null;
  currency: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { invites: number; deals: number };
};

export type BrandDealDto = {
  id: string;
  brandId: string;
  influencerUserId: string;
  status: string;
  agreedAmount?: number | null;
  currency: string;
  platformFeePercent: number;
  createdAt: string;
  updatedAt: string;
  influencerUser?: {
    id: string;
    email: string;
    influencerProfile?: {
      id: string;
      displayName: string | null;
      username: string | null;
      avatarUrl: string | null;
      categories: string[];
      isVerified: boolean;
    } | null;
  };
  campaign?: {
    id: string;
    title: string;
  } | null;
  messages?: DealMessageDto[];
  milestones?: DealMilestoneDto[];
  disputes?: Array<{
    id: string;
    status: string;
    reason: string;
  }>;
};

export type BrandDiscoverPricingHint = {
  minBasePriceInr: number | null;
  maxBasePriceInr: number | null;
  rateCardCount: number;
};

export type BrandDiscoverItem = {
  id: string;
  userId: string;
  displayName: string | null;
  username: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  country: string | null;
  location: string | null;
  categories: string[];
  niches: string[];
  isVerified: boolean;
  avgEngagementRate: number | null;
  profileCompletionPercent: number;
  portfolioCompletionPercent: number;
  socialSummary: { totalFollowers: number; connectedCount: number };
  pricingHint: BrandDiscoverPricingHint;
  portfolio?: Array<{
    id: string;
    platform: string;
    url: string;
    thumbnailUrl?: string | null;
  }>;
};

export type BrandDiscoverResponse = {
  items: BrandDiscoverItem[];
  meta: {
    page: number;
    limit: number;
    sort?: string;
    total?: number;
    sortNote?: string;
    totalNote?: string;
  };
};

export type SocialDailyMetricPoint = {
  date: string;
  followersCount: number | null;
  followersGained: number | null;
  followersLost: number | null;
  views: number | null;
  reach: number | null;
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  watchMinutes: number | null;
};

export type SocialAccountDetail = {
  platform: string;
  followersCount: number | null;
  mediaCount?: number | null;
  lastSyncAt?: string | null;
  dailyMetrics?: SocialDailyMetricPoint[];
  metaDetail?: {
    instagramHandle?: string | null;
    instagramName?: string | null;
    pageName?: string | null;
    accountType?: string | null;
    isBusinessAccount?: boolean;
    isCreatorAccount?: boolean;
    latestMedia?: unknown[] | null;
    analytics?: {
      avgReach: number | null;
      reachLast30Days: number | null;
      reachLast28Days: number | null;
      viewsLast30Days: number | null;
      pageViewsLast28Days: number | null;
      accountsEngagedLast30Days: number | null;
      accountsEngagedLast28Days: number | null;
      reachEngagementRate: number | null;
      avgReelsReach: number | null;
      avgCarouselReach: number | null;
      avgImageReach: number | null;
      avgVideoPostReach: number | null;
      avgPhotoLinkPostReach: number | null;
    } | null;
  } | null;
  youtubeDetail?: {
    channelTitle?: string | null;
    channelCustomUrl?: string | null;
    channelDescription?: string | null;
    channelBannerUrl?: string | null;
    subscriberCount?: number | null;
    videoCount?: number | null;
    totalViewCount?: string | null;
    topicCategories?: string[];
    latestVideos?: unknown[] | null;
  } | null;
};

export type BrandDiscoverDetail = Omit<BrandDiscoverItem, "portfolio"> & {
  primaryLanguage?: string | null;
  additionalLanguages?: string[];
  followerBucket?: string | null;
  fakeFollowerScore?: number | null;
  onboardingCompleted?: boolean;
  connectedSocialAccounts?: SocialAccountDetail[];
  rates?: Array<{
    id: string;
    platforms: string[];
    serviceType: string;
    basePriceInr: number;
    deliveryDays?: number | null;
    revisionsIncluded?: number | null;
    serviceDescription?: string | null;
  }>;
  portfolio?: Array<{
    id: string;
    platform: string;
    url: string;
    title?: string | null;
    description?: string | null;
    thumbnailUrl?: string | null;
    isPinned?: boolean;
    publishedAt?: string | null;
  }>;
  topPerformingContent?: {
    instagram: BrandTopContentPlatform;
    facebook: BrandTopContentPlatform;
    youtube: BrandTopContentPlatform & {
      dateRange?: {
        startDate: string | null;
        endDate: string | null;
      };
    };
  };
};

export type BrandTopContentItem = {
  id: string;
  format?: "reel" | "carousel" | "image" | "video" | "photo_link" | null;
  title: string | null;
  caption: string | null;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  url: string | null;
  metrics: {
    reach: number | null;
    engagement: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    saves: number | null;
    viewsLast30Days: number | null;
    likesLast30Days: number | null;
    commentsLast30Days: number | null;
  };
};

export type BrandTopContentPlatform = {
  connected: boolean;
  items: BrandTopContentItem[];
  refreshedAt: string | null;
};

export type BrandNotificationsResponse = {
  notifications: Array<{
    id?: string;
    title?: string;
    message?: string;
    createdAt?: string;
    read?: boolean;
  }>;
  unreadCount: number;
};

export type BrandOutreachDto = {
  id: string;
  influencerUserId: string;
  initialMessage: string;
  createdAt: string;
  influencerUser?: {
    id: string;
    email: string;
  };
};

export type BrandPaymentMethodDemo = {
  id: string;
  type: string;
  label: string;
  last4?: string;
  demo?: boolean;
};

function qs(params: Record<string, string | number | undefined | null>) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    u.set(k, String(v));
  }
  const s = u.toString();
  return s ? `?${s}` : "";
}

export async function brandRegister(body: {
  email: string;
  password: string;
  companyName: string;
  industry?: string;
}) {
  return apiRequest<{ message?: string }>("/api/brands/auth/register", {
    method: "POST",
    body,
  });
}

export async function brandVerifyEmail(body: { email: string; otp: string }) {
  return apiRequest<{ token?: string; user?: { id: string; email: string } }>(
    "/api/brands/auth/verify-email",
    { method: "POST", body },
  );
}

export async function brandResendOtp(body: { email: string }) {
  return apiRequest("/api/brands/auth/resend-verification", {
    method: "POST",
    body,
  });
}

export async function brandLogin(body: { email: string; password: string }) {
  return apiRequest<{
    token: string;
    user: {
      id: string;
      email: string;
      brandId: string;
      brandRole: BrandMemberRole;
      status: string;
    };
  }>("/api/brands/auth/login", { method: "POST", body });
}

export async function getBrandAuthMe(token: string) {
  return apiRequest<{
    userId: string;
    email: string;
    brandId: string;
    brandRole: BrandMemberRole;
    brand: BrandOrganizationDto;
  }>("/api/brands/auth/me", { token });
}

export async function brandForgotPassword(body: { email: string }) {
  return apiRequest<{ message?: string; data?: { debugOtp?: string } }>(
    "/api/brands/auth/forgot-password",
    { method: "POST", body },
  );
}

export async function brandResetPassword(body: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  return apiRequest<{ message?: string }>("/api/brands/auth/reset-password", {
    method: "POST",
    body,
  });
}

export async function brandChangePassword(
  token: string,
  body: { currentPassword: string; newPassword: string },
) {
  return apiRequest("/api/brands/auth/change-password", {
    method: "POST",
    token,
    body,
  });
}

export async function getBrandUsersMe(token: string) {
  return apiRequest<{ user: BrandUserDto }>("/api/brands/users/me", { token });
}

export async function patchBrandUsersMe(
  token: string,
  body: Partial<{
    companyName: string;
    industry: string;
    website: string;
    bio: string;
    avatarUrl: string | "";
  }>,
) {
  return apiRequest<{ user: BrandUserDto }>("/api/brands/users/me", {
    method: "PATCH",
    token,
    body,
  });
}

export async function postBrandAvatar(
  token: string,
  body: { avatarUrl: string | "" },
) {
  return apiRequest<{ profile: BrandUserDto }>("/api/brands/users/me/avatar", {
    method: "POST",
    token,
    body,
  });
}

export async function getBrandProfileMe(token: string) {
  return apiRequest<{ profile: BrandUserDto }>("/api/brands/profile/me", {
    token,
  });
}

export async function patchBrandProfileMe(
  token: string,
  body: Partial<{
    companyName: string;
    industry: string;
    website: string;
    bio: string;
    avatarUrl: string | "";
  }>,
) {
  return apiRequest<{ profile: BrandUserDto }>("/api/brands/profile/me", {
    method: "PATCH",
    token,
    body,
  });
}

export async function getBrandPaymentMethods(token: string) {
  return apiRequest<{
    paymentMethods: BrandPaymentMethodDemo[];
    demo?: boolean;
  }>("/api/brands/payment-methods", { token });
}

export async function brandDiscoverInfluencers(
  token: string,
  query: Record<string, string | number | undefined>,
) {
  return apiRequest<BrandDiscoverResponse>(
    `/api/brands/discover/influencers${qs(query)}`,
    { token },
  );
}

export async function getBrandDiscoverInfluencerDetail(
  token: string,
  profileId: string,
) {
  return apiRequest<{ influencer: BrandDiscoverDetail }>(
    `/api/brands/discover/influencers/${encodeURIComponent(profileId)}`,
    { token },
  );
}

export async function getBrandShortlist(token: string) {
  return apiRequest<{ items: BrandDiscoverItem[] }>(
    "/api/brands/discover/shortlist",
    {
      token,
    },
  );
}

export async function addBrandShortlist(
  token: string,
  influencerUserId: string,
) {
  return apiRequest(
    `/api/brands/discover/shortlist/${encodeURIComponent(influencerUserId)}`,
    {
      method: "POST",
      token,
    },
  );
}

export async function removeBrandShortlist(
  token: string,
  influencerUserId: string,
) {
  return apiRequest(
    `/api/brands/discover/shortlist/${encodeURIComponent(influencerUserId)}`,
    {
      method: "DELETE",
      token,
    },
  );
}

export async function getBrandCampaigns(token: string) {
  return apiRequest<{ campaigns: BrandCampaignDto[] }>(
    "/api/brands/campaigns/me",
    {
      token,
    },
  );
}

export async function getBrandCampaign(token: string, campaignId: string) {
  return apiRequest<{ campaign: BrandCampaignDto }>(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}`,
    { token },
  );
}

export async function createBrandCampaign(
  token: string,
  body: {
    title: string;
    description: string;
    objective?: string;
    budgetMin?: number;
    budgetMax?: number;
    currency?: string;
    startDate?: string;
    endDate?: string;
  },
) {
  return apiRequest<{ campaign: BrandCampaignDto }>("/api/brands/campaigns", {
    method: "POST",
    token,
    body,
  });
}

export async function patchBrandCampaign(
  token: string,
  campaignId: string,
  body: Partial<{
    title: string;
    description: string;
    objective: string;
    budgetMin: number;
    budgetMax: number;
    currency: string;
    startDate: string;
    endDate: string;
  }>,
) {
  return apiRequest(`/api/brands/campaigns/${encodeURIComponent(campaignId)}`, {
    method: "PATCH",
    token,
    body,
  });
}

export async function publishBrandCampaign(token: string, campaignId: string) {
  return apiRequest(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/publish`,
    {
      method: "POST",
      token,
    },
  );
}

export async function pauseBrandCampaign(token: string, campaignId: string) {
  return apiRequest(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/pause`,
    {
      method: "POST",
      token,
    },
  );
}

export async function closeBrandCampaign(token: string, campaignId: string) {
  return apiRequest(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/close`,
    {
      method: "POST",
      token,
    },
  );
}

export async function getBrandCampaignCloseImpact(
  token: string,
  campaignId: string,
) {
  return apiRequest<{
    impact: {
      pendingInvites: number;
      negotiatingDeals: number;
      agreedDeals: number;
      activeDeals: number;
    };
  }>(`/api/brands/campaigns/${encodeURIComponent(campaignId)}/close-impact`, {
    token,
  });
}

export async function inviteToBrandCampaign(
  token: string,
  campaignId: string,
  body: { influencerUserId: string; message?: string },
) {
  return apiRequest(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/invite`,
    { method: "POST", token, body },
  );
}

export async function getBrandCampaignInvites(
  token: string,
  campaignId: string,
) {
  return apiRequest<{ invites: unknown[] }>(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/invites`,
    { token },
  );
}

export async function putBrandCampaignTargeting(
  token: string,
  campaignId: string,
  body: {
    platforms?: string[];
    categories?: string[];
    countries?: string[];
    minFollowers?: number | null;
    maxFollowers?: number | null;
    minEngagementRate?: number | null;
  },
) {
  return apiRequest(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/targeting`,
    {
      method: "PUT",
      token,
      body,
    },
  );
}

export async function getBrandCampaignTargeting(
  token: string,
  campaignId: string,
) {
  return apiRequest<{ targeting: unknown }>(
    `/api/brands/campaigns/${encodeURIComponent(campaignId)}/targeting`,
    { token },
  );
}

export async function getBrandCampaignDeliverables(token: string, campaignId: string) {
  return apiRequest<{ deliverables: Array<{
    id: string;
    platform: string;
    contentType: string;
    quantity: number;
    description?: string;
  }> }>(`/api/brands/campaigns/${encodeURIComponent(campaignId)}/deliverables`, { token });
}

export async function putBrandCampaignDeliverables(
  token: string,
  campaignId: string,
  deliverables: Array<{
    id?: string;
    platform: string;
    contentType: string;
    quantity: number;
    description?: string;
  }>,
) {
  return apiRequest<{ deliverables: Array<{
    id: string;
    platform: string;
    contentType: string;
    quantity: number;
    description?: string;
  }> }>(`/api/brands/campaigns/${encodeURIComponent(campaignId)}/deliverables`, {
    method: "PUT",
    token,
    body: { deliverables },
  });
}

export async function getBrandCampaignMatchingInfluencers(
  token: string,
  campaignId: string,
  query?: Record<string, string | number | undefined>,
) {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  const url = `/api/brands/campaigns/${encodeURIComponent(campaignId)}/matching-influencers${queryString ? `?${queryString}` : ""}`;
  return apiRequest<{ influencers: BrandDiscoverItem[]; totalCount: number }>(
    url,
    { token },
  );
}

export async function getBrandDeals(token: string) {
  return apiRequest<{ deals: BrandDealDto[] }>("/api/brands/deals/me", {
    token,
  });
}

export async function getBrandDeal(token: string, dealId: string) {
  return apiRequest<{ deal: BrandDealDto }>(
    `/api/brands/deals/${encodeURIComponent(dealId)}`,
    { token },
  );
}

export async function createBrandDealRequest(
  token: string,
  body: {
    influencerUserId: string;
    campaignId?: string;
    amountInr: number;
    terms?: string;
    message?: string;
  },
) {
  return apiRequest<{ deal: BrandDealDto }>("/api/brands/deals/requests", {
    method: "POST",
    token,
    body,
  });
}

export async function counterBrandDeal(
  token: string,
  dealId: string,
  body: { amountInr: number; message?: string; terms?: string },
) {
  return apiRequest(`/api/brands/deals/${encodeURIComponent(dealId)}/counter`, {
    method: "POST",
    token,
    body,
  });
}

export async function acceptBrandDeal(token: string, dealId: string) {
  return apiRequest(`/api/brands/deals/${encodeURIComponent(dealId)}/accept`, {
    method: "POST",
    token,
  });
}

export async function rejectBrandDeal(token: string, dealId: string) {
  return apiRequest(`/api/brands/deals/${encodeURIComponent(dealId)}/reject`, {
    method: "POST",
    token,
  });
}

export async function withdrawBrandDeal(token: string, dealId: string) {
  return apiRequest(
    `/api/brands/deals/${encodeURIComponent(dealId)}/withdraw`,
    {
      method: "POST",
      token,
    },
  );
}

export async function postBrandDealMessage(
  token: string,
  dealId: string,
  body: { body: string },
) {
  return apiRequest(
    `/api/brands/deals/${encodeURIComponent(dealId)}/messages`,
    {
      method: "POST",
      token,
      body,
    },
  );
}

export async function openBrandDealDispute(
  token: string,
  dealId: string,
  body: { reason: string; evidence?: Record<string, unknown> },
) {
  return apiRequest<{
    dispute: { id: string; status: string; reason: string };
  }>(`/api/brands/deals/${encodeURIComponent(dealId)}/dispute`, {
    method: "POST",
    token,
    body,
  });
}

export async function getBrandDisputeMessages(token: string, disputeId: string) {
  return apiRequest<{ messages: unknown[] }>(
    `/api/brands/disputes/${encodeURIComponent(disputeId)}/messages`,
    { token },
  );
}

export async function postBrandDisputeMessage(
  token: string,
  disputeId: string,
  body: {
    content: string;
    shareWithBoth: boolean;
    attachments: Array<{
      url: string;
      fileName?: string;
      mimeType?: string;
      bytes?: number;
    }>;
  },
) {
  return apiRequest<{ message: unknown }>(
    `/api/brands/disputes/${encodeURIComponent(disputeId)}/messages`,
    { method: "POST", token, body },
  );
}

export async function uploadBrandDealEvidence(
  token: string,
  dealId: string,
  file: File,
) {
  const form = new FormData();
  form.set("file", file);
  return apiRequest<{
    attachmentUrl: string;
    attachmentMimeType: string;
    attachmentBytes: number;
    fileName: string;
  }>(`/api/brands/deals/${encodeURIComponent(dealId)}/upload-attachment`, {
    method: "POST",
    token,
    body: form,
  });
}

export async function markBrandDealInProgress(token: string, dealId: string) {
  return apiRequest(
    `/api/brands/deals/${encodeURIComponent(dealId)}/mark-in-progress`,
    {
      method: "POST",
      token,
    },
  );
}

export async function completeBrandDeal(token: string, dealId: string) {
  return apiRequest(
    `/api/brands/deals/${encodeURIComponent(dealId)}/complete`,
    {
      method: "POST",
      token,
    },
  );
}

export async function approveBrandWork(token: string, dealId: string) {
  return apiRequest(
    `/api/brands/deals/${encodeURIComponent(dealId)}/approve-work`,
    {
      method: "POST",
      token,
    },
  );
}

export async function requestBrandWorkRevision(
  token: string,
  dealId: string,
  body?: { reason?: string },
) {
  return apiRequest(
    `/api/brands/deals/${encodeURIComponent(dealId)}/request-revision`,
    {
      method: "POST",
      token,
      body: body ?? {},
    },
  );
}

export async function postBrandDealReview(
  token: string,
  dealId: string,
  body: { rating: number; comment?: string },
) {
  return apiRequest(`/api/brands/deals/${encodeURIComponent(dealId)}/review`, {
    method: "POST",
    token,
    body,
  });
}

export async function getBrandNotifications(token: string) {
  return apiRequest<BrandNotificationsResponse>("/api/brands/notifications", {
    token,
  });
}

export async function markAllBrandNotificationsRead(token: string) {
  return apiRequest("/api/brands/notifications/read-all", {
    method: "POST",
    token,
  });
}

export async function markBrandNotificationRead(token: string, dealId: string) {
  return apiRequest(
    `/api/brands/notifications/${encodeURIComponent(dealId)}/read`,
    {
      method: "POST",
      token,
    },
  );
}

export async function postBrandDirectOutreach(
  token: string,
  body: { influencerUserId: string; initialMessage: string },
) {
  return apiRequest("/api/brands/outreach", { method: "POST", token, body });
}

export async function listBrandOutreach(token: string) {
  return apiRequest<{ outreaches: BrandOutreachDto[] }>(
    "/api/brands/outreach/me",
    { token },
  );
}

export async function getBrandReviewsFromCreators(token: string) {
  return apiRequest<{ reviews: unknown[] }>(
    "/api/brands/me/reviews-from-creators",
    { token },
  );
}

export async function getBrandInfluencerReviews(
  token: string,
  influencerUserId: string,
) {
  return apiRequest<{ reviews: unknown[] }>(
    `/api/brands/influencers/${encodeURIComponent(influencerUserId)}/reviews`,
    { token },
  );
}

/** TEAM MANAGEMENT */

export async function getBrandTeam(token: string) {
  return apiRequest<{ members: BrandMemberDto[] }>("/api/brands/team", {
    token,
  });
}

export async function inviteBrandMember(
  token: string,
  body: { email: string; role: "ADMIN" | "MEMBER" },
) {
  return apiRequest("/api/brands/team/invite", {
    method: "POST",
    token,
    body,
  });
}

export async function removeBrandMember(token: string, memberId: string) {
  return apiRequest(
    `/api/brands/team/members/${encodeURIComponent(memberId)}`,
    {
      method: "DELETE",
      token,
    },
  );
}

/** VERIFICATION */

export async function submitBrandVerification(
  token: string,
  body: { registrationNumber: string; documents: any[] },
) {
  return apiRequest("/api/brands/profile/verify", {
    method: "POST",
    token,
    body,
  });
}

export type InfluencerReviewDto = {
  id: string;
  influencerUserId: string;
  brandUserId: string;
  dealId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
};

export async function getInfluencerReviews(
  token: string,
  influencerUserId: string,
) {
  return apiRequest<{ reviews: InfluencerReviewDto[] }>(
    `/api/brands/influencers/${influencerUserId}/reviews`,
    {
      method: "GET",
      token,
    },
  );
}

export function mapCampaignStatusToUi(
  s: BrandCampaignStatus,
): "draft" | "active" | "paused" | "completed" {
  if (s === "PUBLISHED") return "active";
  if (s === "PAUSED") return "paused";
  if (s === "CLOSED") return "completed";
  return "draft";
}

export async function uploadBrandAvatar(token: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return apiRequest<{ avatarUrl: string }>(
    "/api/brands/users/me/upload-avatar",
    {
      method: "POST",
      token,
      body: form,
    },
  );
}
