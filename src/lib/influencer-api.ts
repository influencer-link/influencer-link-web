import { apiRequest } from "@/lib/api";

export type OnboardingState = {
  onboardingCompleted: boolean;
  onboardingWizardStep: number;
  suggestedWizardStep: number;
  canCompleteOnboarding: boolean;
  canAccessDashboard: boolean;
  profileCompletionPercent: number;
  steps: {
    emailVerified: boolean;
    profileBasicsFilled: boolean;
    categoriesSelected: boolean;
    socialConnected: boolean;
    ratesConfigured: boolean;
    portfolioAdded: boolean;
  };
};

export type InfluencerProfileDto = {
  id: string;
  userId: string;
  displayName: string | null;
  username: string | null;
  bio: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  location: string | null;
  country: string | null;
  primaryLanguage: string | null;
  additionalLanguages: string[];
  categories: string[];
  niches: string[];
  followerBucket: string | null;
  avgEngagementRate: number | null;
  isVerified: boolean;
  verificationLevel?: string;
  fakeFollowerScore: number | null;
  portfolioCompletionPercent: number;
  profileCompletionPercent: number;
  isDiscoverable: boolean;
  onboardingCompleted: boolean;
  onboardingWizardStep: number;
  createdAt: string;
  updatedAt: string;
};

export type InfluencerRateDto = {
  id: string;
  userId: string;
  platforms: string[];
  serviceType: string;
  basePriceInr: number;
  serviceDescription?: string | null;
  deliverablesSummary?: string | null;
  customQuoteAllowed: boolean;
  deliveryDays: number | null;
  revisionsIncluded: number | null;
  createdAt: string;
  updatedAt: string;
};

export type RateCardMediaType = "VIDEO" | "IMAGE" | "DOC" | "LINK";

export type RateCardSampleDto = {
  id: string;
  influencerRateId: string;
  mediaType: RateCardMediaType;
  mediaUrl: string;
  title: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PortfolioItemDto = {
  id: string;
  userId: string;
  platform: string;
  url: string;
  title: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SocialAccountSummaryDto = {
  platform: string;
  status: string;
  followersCount: number | null;
  mediaCount: number | null;
  connectedAt: string | null;
  lastSyncAt: string | null;
};

export type InfluencerDashboard = {
  user: { id: string; email: string; status: string };
  profile: InfluencerProfileDto;
  onboarding: OnboardingState;
  rates: InfluencerRateDto[];
  portfolio: PortfolioItemDto[];
  socialAccounts: SocialAccountSummaryDto[];
  socialSummary: { totalFollowers: number; connectedCount: number };
};

export type AuthMeResponse = {
  user: {
    id: string;
    email: string;
    status: string;
  };
  profile?: Pick<
    InfluencerProfileDto,
    | "displayName"
    | "username"
    | "avatarUrl"
    | "bio"
    | "location"
    | "country"
    | "primaryLanguage"
    | "additionalLanguages"
    | "categories"
    | "onboardingCompleted"
    | "onboardingWizardStep"
  >;
  onboarding: OnboardingState;
};

export type InfluencerPreferences = {
  showInSearch: boolean;
  smsAlerts: boolean;
  hideBasePriceFromNonVerifiedBrands: boolean;
};

export type WalletSummaryResponse = {
  summary: {
    availableBalanceInr: number;
    escrowBalanceInr: number;
    totalEarnedInr: number;
  };
  ledger: Array<{
    id?: string;
    type?: string;
    description?: string;
    amountInr?: number;
    createdAt?: string;
  }>;
  walletEnabled: boolean;
  reason?: string;
  readinessSignals?: {
    ratesCount?: number;
    portfolioCount?: number;
    connectedSocialAccounts?: number;
  };
};

export type NotificationsResponse = {
  notifications: Array<{
    id?: string;
    title?: string;
    message?: string;
    createdAt?: string;
    read?: boolean;
    href?: string;
    type?: string;
  }>;
  unreadCount: number;
  notificationsEnabled: boolean;
  reason?: string;
};

export type DealStatus =
  | "NEGOTIATING"
  | "AGREED"
  | "IN_PROGRESS"
  | "WORK_SUBMITTED"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED";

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

export type MilestoneSubmissionDto = {
  id: string;
  milestoneId: string;
  influencerUserId: string;
  submissionNo: number;
  contentUrl: string;
  notes: string | null;
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DealMilestoneDto = {
  id: string;
  title: string;
  description: string | null;
  amount: number;
  dueDate: string | null;
  status: string;
  sequenceNo: number;
  createdByRole: string;
  isChangeRequest: boolean;
  createdAt: string;
  updatedAt: string;
  submissions?: MilestoneSubmissionDto[];
};

export type InfluencerDealDto = {
  id: string;
  campaignId?: string | null;
  campaignInviteId?: string | null;
  directOutreachId?: string | null;
  brandId: string;
  influencerUserId: string;
  status: DealStatus;
  agreedAmount?: number | null;
  currency: string;
  platformFeePercent: number;
  agreedTerms?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  brand?: {
    id: string;
    name: string;
    avatarUrl?: string | null;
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

export type InfluencerOutreachDto = {
  id: string;
  influencerUserId: string;
  status: "OPEN";
  initialMessage: string;
  createdAt: string;
  updatedAt: string;
  brand: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

export type DiscoverInfluencerItem = {
  id: string;
  userId: string;
  displayName: string | null;
  username: string | null;
  avatarUrl: string | null;
  bio: string | null;
  country: string | null;
  categories: string[];
  isVerified: boolean;
  avgEngagementRate: number | null;
  socialSummary: {
    totalFollowers: number;
    connectedCount: number;
  };
};

export type DiscoverInfluencersResponse = {
  items: DiscoverInfluencerItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type PublicInfluencerProfileResponse = {
  profile: {
    displayName: string | null;
    username: string | null;
    bio: string | null;
    avatarUrl: string | null;
    location: string | null;
    country: string | null;
    categories: string[];
    niches: string[];
    isVerified: boolean;
    avgEngagementRate: number | null;
  };
  socialAccounts: SocialAccountSummaryDto[];
  socialSummary: {
    totalFollowers: number;
    connectedCount: number;
  };
  rates: InfluencerRateDto[];
  portfolio: PortfolioItemDto[];
};

export async function getInfluencerDashboard(token: string) {
  return apiRequest<InfluencerDashboard>("/api/influencers/profile", { token });
}

export async function getInfluencerMe(token: string) {
  return apiRequest<AuthMeResponse>("/api/influencers/profile", { token });
}

export async function influencerForgotPassword(body: { email: string }) {
  return apiRequest<{ message?: string; data?: { debugOtp?: string } }>(
    "/api/influencers/auth/forgot-password",
    { method: "POST", body },
  );
}

export async function influencerResetPassword(body: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  return apiRequest<{ message?: string }>("/api/influencers/auth/reset-password", {
    method: "POST",
    body,
  });
}

export async function changeInfluencerPassword(
  token: string,
  body: { currentPassword: string; newPassword: string },
) {
  return apiRequest<{ message?: string }>("/api/influencers/auth/change-password", {
    method: "POST",
    token,
    body,
  });
}

export async function deactivateInfluencerAccount(token: string) {
  return apiRequest<{ message?: string }>("/api/influencers/auth/deactivate", {
    method: "POST",
    token,
  });
}

export async function updateProfileBasics(
  token: string,
  body: {
    displayName: string;
    username?: string;
    bio?: string;
    location?: string;
    country?: string;
    avatarUrl?: string;
  },
) {
  return apiRequest<{ onboarding: OnboardingState }>("/api/influencers/onboarding/save", {
    method: "PATCH",
    token,
    body: { profileBasics: body },
  });
}

export async function updateCategories(
  token: string,
  body: {
    categories: string[];
    niches?: string[];
    primaryLanguage?: string;
    additionalLanguages?: string[];
  },
) {
  return apiRequest<{ onboarding: OnboardingState }>("/api/influencers/onboarding/save", {
    method: "PATCH",
    token,
    body: { categories: body },
  });
}

export async function saveOnboarding(
  token: string,
  body: {
    wizardStep?: number;
    profileBasics?: {
      displayName: string;
      username?: string;
      bio?: string;
      location?: string;
      country?: string;
      avatarUrl?: string;
    };
    categories?: {
      categories: string[];
      niches?: string[];
      primaryLanguage?: string;
      additionalLanguages?: string[];
    };
    rate?: {
      platforms: string[];
      serviceType: string;
      basePriceInr: number;
      deliveryDays?: number;
      revisionsIncluded?: number;
      serviceDescription?: string;
      deliverablesSummary?: string;
      customQuoteAllowed?: boolean;
    };
    portfolio?: {
      platform: string;
      url: string;
      title?: string;
      description?: string;
    };
  },
) {
  return apiRequest<{ onboarding: OnboardingState }>("/api/influencers/onboarding/save", {
    method: "PATCH",
    token,
    body,
  });
}

export async function updateInfluencerProfileDetails(
  token: string,
  body: {
    displayName: string;
    username: string;
    bio?: string;
    avatarUrl?: string;
    location?: string;
    country?: string;
    categories: string[];
    niches?: string[];
    primaryLanguage?: string;
    additionalLanguages?: string[];
  },
) {
  return apiRequest<{ profile: InfluencerProfileDto | null }>(
    "/api/influencers/me/profile-details",
    {
      method: "PUT",
      token,
      body,
    },
  );
}

export async function addInfluencerRate(
  token: string,
  body: {
    platforms: string[];
    serviceType: string;
    basePriceInr: number;
    currency?: string;
    deliveryDays?: number;
    revisionsIncluded?: number;
  },
) {
  return apiRequest<{ rates: InfluencerRateDto[] }>("/api/influencers/me/rates", {
    method: "POST",
    token,
    body,
  });
}

export async function deleteInfluencerRate(token: string, rateId: string) {
  return apiRequest<{ rates: InfluencerRateDto[] }>(
    `/api/influencers/me/rates/${encodeURIComponent(rateId)}`,
    { method: "DELETE", token },
  );
}

export async function updateInfluencerRate(
  token: string,
  rateId: string,
  body: Partial<{
    platforms: string[];
    serviceType: string;
    basePriceInr: number;
    currency: string;
    deliveryDays: number;
    revisionsIncluded: number;
  }>,
) {
  return apiRequest<{ rates: InfluencerRateDto[] }>(
    `/api/influencers/me/rates/${encodeURIComponent(rateId)}`,
    { method: "PATCH", token, body },
  );
}

export async function getInfluencerRates(token: string) {
  return apiRequest<{ rates: InfluencerRateDto[] }>("/api/influencers/me/rates", {
    token,
  });
}

export async function getInfluencerRateSamples(token: string, rateId: string) {
  return apiRequest<{ samples: RateCardSampleDto[] }>(
    `/api/influencers/me/rates/${encodeURIComponent(rateId)}/samples`,
    { token },
  );
}

export async function addInfluencerRateSample(
  token: string,
  rateId: string,
  body: FormData,
) {
  return apiRequest<{ sample: RateCardSampleDto }>(
    `/api/influencers/me/rates/${encodeURIComponent(rateId)}/samples`,
    {
      method: "POST",
      token,
      body,
    },
  );
}

export async function deleteInfluencerRateSample(
  token: string,
  rateId: string,
  sampleId: string,
) {
  return apiRequest<{ message?: string }>(
    `/api/influencers/me/rates/${encodeURIComponent(rateId)}/samples/${encodeURIComponent(sampleId)}`,
    {
      method: "DELETE",
      token,
    },
  );
}

export async function replaceInfluencerRates(
  token: string,
  body: {
    rates: Array<{
      platforms: string[];
      serviceType: string;
      basePriceInr: number;
      currency?: string;
      deliveryDays?: number;
      revisionsIncluded?: number;
    }>;
  },
) {
  return apiRequest<{ rates: InfluencerRateDto[] }>("/api/influencers/me/rates/bulk", {
    method: "PUT",
    token,
    body,
  });
}

export async function addPortfolioItem(
  token: string,
  body: { platform: string; url: string; title?: string; description?: string },
) {
  return apiRequest<{ portfolio: PortfolioItemDto[] }>("/api/influencers/me/portfolio", {
    method: "POST",
    token,
    body,
  });
}

export async function deletePortfolioItem(token: string, itemId: string) {
  return apiRequest<{ portfolio: PortfolioItemDto[] }>(
    `/api/influencers/me/portfolio/${encodeURIComponent(itemId)}`,
    { method: "DELETE", token },
  );
}

export async function updatePortfolioItem(
  token: string,
  itemId: string,
  body: Partial<{
    platform: string;
    url: string;
    title: string;
    description: string;
  }>,
) {
  return apiRequest<{ portfolio: PortfolioItemDto[] }>(
    `/api/influencers/me/portfolio/${encodeURIComponent(itemId)}`,
    { method: "PATCH", token, body },
  );
}

export async function getPortfolioItems(token: string) {
  return apiRequest<{ portfolio: PortfolioItemDto[] }>(
    "/api/influencers/me/portfolio",
    { token },
  );
}

export async function replacePortfolioItems(
  token: string,
  body: {
    portfolio: Array<{
      platform: string;
      url: string;
      title?: string;
      description?: string;
    }>;
  },
) {
  return apiRequest<{ portfolio: PortfolioItemDto[] }>(
    "/api/influencers/me/portfolio/bulk",
    {
      method: "PUT",
      token,
      body,
    },
  );
}

export async function getInfluencerPreferences(token: string) {
  return apiRequest<{ preferences: InfluencerPreferences }>(
    "/api/influencers/me/preferences",
    { token },
  );
}

export async function updateInfluencerPreferences(
  token: string,
  body: Partial<InfluencerPreferences>,
) {
  return apiRequest<{ preferences: InfluencerPreferences }>(
    "/api/influencers/me/preferences",
    {
      method: "PATCH",
      token,
      body,
    },
  );
}

export async function getInfluencerWallet(token: string) {
  return apiRequest<WalletSummaryResponse>("/api/influencers/me/wallet", { token });
}

export async function getInfluencerNotifications(token: string) {
  return apiRequest<NotificationsResponse>("/api/influencers/me/notifications", {
    token,
  });
}

export async function getInfluencerOpenOutreach(token: string) {
  return apiRequest<{
    outreaches: InfluencerOutreachDto[];
    unreadCount: number;
  }>("/api/influencers/me/outreach", { token });
}

export async function acceptInfluencerOutreach(token: string, outreachId: string) {
  return apiRequest<{
    deal: InfluencerDealDto;
    alreadyExists: boolean;
  }>(`/api/influencers/me/outreach/${encodeURIComponent(outreachId)}/accept`, {
    method: "POST",
    token,
  });
}

export async function declineInfluencerOutreach(token: string, outreachId: string) {
  return apiRequest(`/api/influencers/me/outreach/${encodeURIComponent(outreachId)}/decline`, {
    method: "POST",
    token,
  });
}

export async function getIncomingInfluencerDeals(token: string) {
  return apiRequest<{ deals: InfluencerDealDto[] }>("/api/influencers/deals/incoming", {
    token,
  });
}

export async function getMyInfluencerDeals(token: string) {
  return apiRequest<{ deals: InfluencerDealDto[] }>("/api/influencers/deals/me", {
    token,
  });
}

export async function getInfluencerDealById(token: string, dealId: string) {
  return apiRequest<{ deal: InfluencerDealDto }>(
    `/api/influencers/deals/${encodeURIComponent(dealId)}`,
    { token },
  );
}

export async function counterInfluencerDeal(
  token: string,
  dealId: string,
  body: { amountInr: number; message?: string; terms?: string },
) {
  return apiRequest<{ message?: string }>(
    `/api/influencers/deals/${encodeURIComponent(dealId)}/counter`,
    {
      method: "POST",
      token,
      body,
    },
  );
}

export async function acceptInfluencerDeal(token: string, dealId: string) {
  return apiRequest<{ message?: string }>(
    `/api/influencers/deals/${encodeURIComponent(dealId)}/accept`,
    {
      method: "POST",
      token,
    },
  );
}

export async function rejectInfluencerDeal(token: string, dealId: string) {
  return apiRequest<{ message?: string }>(
    `/api/influencers/deals/${encodeURIComponent(dealId)}/reject`,
    {
      method: "POST",
      token,
    },
  );
}

export async function withdrawInfluencerDeal(token: string, dealId: string) {
  return apiRequest<{ message?: string }>(
    `/api/influencers/deals/${encodeURIComponent(dealId)}/withdraw`,
    {
      method: "POST",
      token,
    },
  );
}

export async function markInfluencerNotificationRead(token: string, dealId: string) {
  return apiRequest(
    `/api/influencers/me/notifications/${encodeURIComponent(dealId)}/read`,
    { method: "POST", token },
  );
}

export async function markAllInfluencerNotificationsRead(token: string) {
  return apiRequest("/api/influencers/me/notifications/read-all", {
    method: "POST",
    token,
  });
}

export async function postInfluencerDealMessage(
  token: string,
  dealId: string,
  body: { body: string },
) {
  return apiRequest(`/api/influencers/deals/${encodeURIComponent(dealId)}/messages`, {
    method: "POST",
    token,
    body,
  });
}

export async function openInfluencerDealDispute(
  token: string,
  dealId: string,
  body: { reason: string; evidence?: Record<string, unknown> },
) {
  return apiRequest<{
    dispute: { id: string; status: string; reason: string };
  }>(`/api/influencers/deals/${encodeURIComponent(dealId)}/dispute`, {
    method: "POST",
    token,
    body,
  });
}

export async function getInfluencerDisputeMessages(
  token: string,
  disputeId: string,
) {
  return apiRequest<{ messages: unknown[] }>(
    `/api/influencers/disputes/${encodeURIComponent(disputeId)}/messages`,
    { token },
  );
}

export async function postInfluencerDisputeMessage(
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
    `/api/influencers/disputes/${encodeURIComponent(disputeId)}/messages`,
    { method: "POST", token, body },
  );
}

export async function uploadInfluencerDealEvidence(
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
  }>(`/api/influencers/deals/${encodeURIComponent(dealId)}/upload-attachment`, {
    method: "POST",
    token,
    body: form,
  });
}

export async function getInfluencerDealDeliverables(token: string, dealId: string) {
  return apiRequest<{ deal: InfluencerDealDto }>(
    `/api/influencers/deals/${encodeURIComponent(dealId)}/deliverables`,
    { token },
  );
}

export async function markInfluencerDealInProgress(token: string, dealId: string) {
  return apiRequest(`/api/influencers/deals/${encodeURIComponent(dealId)}/mark-in-progress`, {
    method: "POST",
    token,
  });
}

export async function completeInfluencerDeal(token: string, dealId: string) {
  return apiRequest(`/api/influencers/deals/${encodeURIComponent(dealId)}/complete`, {
    method: "POST",
    token,
  });
}

export async function markInfluencerWorkDone(token: string, dealId: string) {
  return apiRequest(`/api/influencers/deals/${encodeURIComponent(dealId)}/mark-work-done`, {
    method: "POST",
    token,
  });
}

export async function postInfluencerDealReviewBrand(
  token: string,
  dealId: string,
  body: { rating: number; comment?: string },
) {
  return apiRequest(`/api/influencers/deals/${encodeURIComponent(dealId)}/review-brand`, {
    method: "POST",
    token,
    body,
  });
}

export async function postMilestoneSubmission(
  token: string,
  dealId: string,
  milestoneId: string,
  body: { contentUrl: string; notes?: string },
) {
  return apiRequest(
    `/api/influencers/deals/${encodeURIComponent(dealId)}/milestones/${encodeURIComponent(milestoneId)}/submit`,
    {
      method: "POST",
      token,
      body,
    },
  );
}

export async function discoverInfluencers(query?: {
  q?: string;
  category?: string;
  country?: string;
  minFollowers?: number;
  platform?: "META" | "YOUTUBE";
  page?: number;
  pageSize?: number;
}) {
  const qs = new URLSearchParams();
  if (query?.q) qs.set("q", query.q);
  if (query?.category) qs.set("category", query.category);
  if (query?.country) qs.set("country", query.country);
  if (query?.minFollowers !== undefined) {
    qs.set("minFollowers", String(query.minFollowers));
  }
  if (query?.platform) qs.set("platform", query.platform);
  if (query?.page !== undefined) qs.set("page", String(query.page));
  if (query?.pageSize !== undefined) qs.set("pageSize", String(query.pageSize));

  const path = qs.toString()
    ? `/api/influencers/discover?${qs.toString()}`
    : "/api/influencers/discover";
  return apiRequest<DiscoverInfluencersResponse>(path);
}

export async function getPublicInfluencerProfile(username: string) {
  const clean = username.replace(/^@/, "");
  return apiRequest<PublicInfluencerProfileResponse>(
    `/api/influencers/profile/${encodeURIComponent(clean)}`,
  );
}

export function formatFollowerCount(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}K`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function mapVerificationBadgeLevel(
  level: string | boolean | undefined | null,
): "L1" | "L2" | "L3" | "unverified" {
  if (level === true) return "L1";
  if (level === "L1" || level === "L2" || level === "L3") return level;
  return "unverified";
}

export async function uploadInfluencerAvatar(token: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return apiRequest<{ avatarUrl: string }>("/api/influencers/me/upload-avatar", {
    method: "POST",
    token,
    body: form,
  });
}

export async function uploadInfluencerCover(token: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return apiRequest<{ coverUrl: string }>("/api/influencers/me/upload-cover", {
    method: "POST",
    token,
    body: form,
  });
}

export async function getMyCampaignInvites(token: string) {
  return apiRequest<{ invites: unknown[] }>("/api/influencers/me/campaign-invites", { token });
}

export async function acceptCampaignInvite(token: string, inviteId: string) {
  return apiRequest(`/api/influencers/me/campaign-invites/${encodeURIComponent(inviteId)}/accept`, {
    method: "POST",
    token,
  });
}

export async function declineCampaignInvite(token: string, inviteId: string) {
  return apiRequest(`/api/influencers/me/campaign-invites/${encodeURIComponent(inviteId)}/decline`, {
    method: "POST",
    token,
  });
}

export async function getInfluencerMetrics(token: string) {
  return apiRequest("/api/influencers/me/metrics", { token });
}
