"use client";

import { getAuthToken } from "@/lib/auth";
import { apiRequest } from "@/lib/api";
import {
  addInfluencerRate,
  addInfluencerRateSample,
  acceptInfluencerDeal,
  changeInfluencerPassword,
  counterInfluencerDeal,
  deleteInfluencerRateSample,
  deactivateInfluencerAccount,
  discoverInfluencers,
  getInfluencerDealById,
  getInfluencerDashboard,
  getInfluencerMe,
  influencerForgotPassword,
  influencerResetPassword,
  getInfluencerNotifications,
  getInfluencerOpenOutreach,
  acceptInfluencerOutreach,
  declineInfluencerOutreach,
  getInfluencerPreferences,
  getInfluencerRateSamples,
  getInfluencerWallet,
  getInfluencerMetrics,
  getIncomingInfluencerDeals,
  getMyInfluencerDeals,
  getPublicInfluencerProfile,
  updateInfluencerRate,
  deleteInfluencerRate,
  rejectInfluencerDeal,
  replacePortfolioItems,
  replaceInfluencerRates,
  saveOnboarding,
  updateInfluencerPreferences,
  updateInfluencerProfileDetails,
  uploadInfluencerAvatar,
  uploadInfluencerCover,
  withdrawInfluencerDeal,
  addPortfolioItem,
  deletePortfolioItem,
  updatePortfolioItem,
  markInfluencerNotificationRead,
  markAllInfluencerNotificationsRead,
  postInfluencerDealMessage,
  openInfluencerDealDispute,
  getInfluencerDisputeMessages,
  postInfluencerDisputeMessage,
  uploadInfluencerDealEvidence,
  getInfluencerDealDeliverables,
  markInfluencerDealInProgress,
  completeInfluencerDeal,
  postInfluencerDealReviewBrand,
  postMilestoneSubmission,
  type DiscoverInfluencersResponse,
  type InfluencerDealDto,
  type InfluencerOutreachDto,
  type DealMilestoneDto,
  type MilestoneSubmissionDto,
  type InfluencerDashboard,
  type InfluencerPreferences,
  type RateCardMediaType,
  type RateCardSampleDto,
  type NotificationsResponse,
  type InfluencerRateDto,
  type PublicInfluencerProfileResponse,
  type WalletSummaryResponse,
} from "@/lib/influencer-api";

export type {
  DiscoverInfluencersResponse,
  InfluencerDashboard,
  InfluencerDealDto,
  InfluencerOutreachDto,
  DealMilestoneDto,
  MilestoneSubmissionDto,
  InfluencerPreferences,
  InfluencerRateDto,
  RateCardMediaType,
  RateCardSampleDto,
  NotificationsResponse,
  OnboardingState,
  PortfolioItemDto,
  PublicInfluencerProfileResponse,
  WalletSummaryResponse,
} from "@/lib/influencer-api";

import {
  getMyCampaignInvites,
  acceptCampaignInvite,
  declineCampaignInvite,
} from "@/lib/influencer-api";

function requireToken() {
  const token = getAuthToken("influencer");
  if (!token) {
    throw new Error("Not signed in.");
  }
  return token;
}

export async function registerInfluencerAction(body: {
  email: string;
  password: string;
  displayName?: string;
  username?: string;
  termsAccepted: boolean;
}) {
  return apiRequest("/api/influencers/auth/register", {
    method: "POST",
    body,
  });
}

export async function verifyInfluencerOtpAction(body: {
  email: string;
  otp: string;
}) {
  return apiRequest<{
    token?: string;
    onboarding?: {
      canAccessDashboard?: boolean;
    };
  }>("/api/influencers/auth/verify-email", {
    method: "POST",
    body,
  });
}

export async function loginInfluencerAction(body: {
  email: string;
  password: string;
}) {
  return apiRequest<{
    token: string;
    onboarding?: {
      canAccessDashboard?: boolean;
    };
  }>("/api/influencers/auth/login", {
    method: "POST",
    body,
  });
}

export async function resendInfluencerOtpAction(body: { email: string }) {
  return apiRequest("/api/influencers/auth/resend-verification", {
    method: "POST",
    body,
  });
}

export async function influencerForgotPasswordAction(body: { email: string }) {
  return influencerForgotPassword(body);
}

export async function influencerResetPasswordAction(body: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  return influencerResetPassword(body);
}

export async function getInfluencerDashboardAction(): Promise<InfluencerDashboard> {
  return getInfluencerDashboard(requireToken());
}

export async function getInfluencerMeAction() {
  return getInfluencerMe(requireToken());
}

export async function saveOnboardingAction(
  body: Parameters<typeof saveOnboarding>[1],
) {
  return saveOnboarding(requireToken(), body);
}

export async function completeOnboardingAction() {
  return apiRequest<{ onboarding: { onboardingCompleted: boolean } }>(
    "/api/influencers/onboarding/complete",
    {
      method: "POST",
      token: requireToken(),
    },
  );
}

export async function updateProfileDetailsAction(
  body: Parameters<typeof updateInfluencerProfileDetails>[1],
) {
  return updateInfluencerProfileDetails(requireToken(), body);
}

export async function replacePortfolioItemsAction(body: {
  portfolio: Array<{
    platform: string;
    url: string;
    title?: string;
    description?: string;
  }>;
}) {
  return replacePortfolioItems(requireToken(), body);
}

export async function addPortfolioItemAction(body: {
  platform: string;
  url: string;
  title?: string;
  description?: string;
}) {
  return addPortfolioItem(requireToken(), body);
}

export async function deletePortfolioItemAction(itemId: string) {
  return deletePortfolioItem(requireToken(), itemId);
}

export async function updatePortfolioItemAction(
  itemId: string,
  body: Partial<{
    platform: string;
    url: string;
    title: string;
    description: string;
  }>,
) {
  return updatePortfolioItem(requireToken(), itemId, body);
}

export async function replaceInfluencerRatesAction(body: {
    rates: Array<{
      platforms: string[];
      serviceType: string;
      basePriceInr: number;
      currency?: string;
      deliveryDays?: number;
      revisionsIncluded?: number;
    }>;
}): Promise<{ rates: InfluencerRateDto[] }> {
  return replaceInfluencerRates(requireToken(), body);
}

export async function addInfluencerRateAction(body: {
  platforms: string[];
  serviceType: string;
  basePriceInr: number;
  currency?: string;
  deliveryDays?: number;
  revisionsIncluded?: number;
}): Promise<{ rates: InfluencerRateDto[] }> {
  return addInfluencerRate(requireToken(), body);
}

export async function updateInfluencerRateAction(
  rateId: string,
  body: Partial<{
    platforms: string[];
    serviceType: string;
    basePriceInr: number;
    currency: string;
    deliveryDays: number;
    revisionsIncluded: number;
  }>,
): Promise<{ rates: InfluencerRateDto[] }> {
  return updateInfluencerRate(requireToken(), rateId, body);
}

export async function deleteInfluencerRateAction(
  rateId: string,
): Promise<{ rates: InfluencerRateDto[] }> {
  return deleteInfluencerRate(requireToken(), rateId);
}

export async function getInfluencerRateSamplesAction(
  rateId: string,
): Promise<{ samples: RateCardSampleDto[] }> {
  return getInfluencerRateSamples(requireToken(), rateId);
}

export async function addInfluencerRateSampleAction(
  rateId: string,
  body: FormData,
): Promise<{ sample: RateCardSampleDto }> {
  return addInfluencerRateSample(requireToken(), rateId, body);
}

export async function deleteInfluencerRateSampleAction(
  rateId: string,
  sampleId: string,
) {
  return deleteInfluencerRateSample(requireToken(), rateId, sampleId);
}

export async function getInfluencerPreferencesAction(): Promise<{
  preferences: InfluencerPreferences;
}> {
  return getInfluencerPreferences(requireToken());
}

export async function updateInfluencerPreferencesAction(
  body: Partial<InfluencerPreferences>,
) {
  return updateInfluencerPreferences(requireToken(), body);
}

export async function changeInfluencerPasswordAction(body: {
  currentPassword: string;
  newPassword: string;
}) {
  return changeInfluencerPassword(requireToken(), body);
}

export async function deactivateInfluencerAccountAction() {
  return deactivateInfluencerAccount(requireToken());
}

export async function getInfluencerWalletAction(): Promise<WalletSummaryResponse> {
  return getInfluencerWallet(requireToken());
}

export async function getInfluencerNotificationsAction(): Promise<NotificationsResponse> {
  return getInfluencerNotifications(requireToken());
}

export async function getInfluencerOpenOutreachAction() {
  return getInfluencerOpenOutreach(requireToken());
}

export async function acceptInfluencerOutreachAction(outreachId: string) {
  return acceptInfluencerOutreach(requireToken(), outreachId);
}

export async function declineInfluencerOutreachAction(outreachId: string) {
  return declineInfluencerOutreach(requireToken(), outreachId);
}

export async function getIncomingInfluencerDealsAction(): Promise<{
  deals: InfluencerDealDto[];
}> {
  return getIncomingInfluencerDeals(requireToken());
}

export async function getMyInfluencerDealsAction(): Promise<{
  deals: InfluencerDealDto[];
}> {
  return getMyInfluencerDeals(requireToken());
}

export async function getInfluencerDealByIdAction(
  dealId: string,
): Promise<{ deal: InfluencerDealDto }> {
  return getInfluencerDealById(requireToken(), dealId);
}

export async function counterInfluencerDealAction(
  dealId: string,
  body: { amountInr: number; message?: string; terms?: string },
) {
  return counterInfluencerDeal(requireToken(), dealId, body);
}

export async function acceptInfluencerDealAction(dealId: string) {
  return acceptInfluencerDeal(requireToken(), dealId);
}

export async function rejectInfluencerDealAction(dealId: string) {
  return rejectInfluencerDeal(requireToken(), dealId);
}

export async function withdrawInfluencerDealAction(dealId: string) {
  return withdrawInfluencerDeal(requireToken(), dealId);
}

export async function markInfluencerNotificationReadAction(dealId: string) {
  return markInfluencerNotificationRead(requireToken(), dealId);
}

export async function markAllInfluencerNotificationsReadAction() {
  return markAllInfluencerNotificationsRead(requireToken());
}

export async function postInfluencerDealMessageAction(dealId: string, body: { body: string }) {
  return postInfluencerDealMessage(requireToken(), dealId, body);
}

export async function openInfluencerDealDisputeAction(
  dealId: string,
  body: { reason: string; evidence?: Record<string, unknown> },
) {
  return openInfluencerDealDispute(requireToken(), dealId, body);
}

export async function uploadInfluencerDealEvidenceAction(
  dealId: string,
  file: File,
) {
  return uploadInfluencerDealEvidence(requireToken(), dealId, file);
}

export async function getInfluencerDisputeMessagesAction(disputeId: string) {
  return getInfluencerDisputeMessages(requireToken(), disputeId);
}

export async function postInfluencerDisputeMessageAction(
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
  return postInfluencerDisputeMessage(requireToken(), disputeId, body);
}

export async function getInfluencerDealDeliverablesAction(dealId: string) {
  return getInfluencerDealDeliverables(requireToken(), dealId);
}

export async function markInfluencerDealInProgressAction(dealId: string) {
  return markInfluencerDealInProgress(requireToken(), dealId);
}

export async function completeInfluencerDealAction(dealId: string) {
  return completeInfluencerDeal(requireToken(), dealId);
}

export async function markInfluencerWorkDoneAction(dealId: string) {
  const { markInfluencerWorkDone } = await import("@/lib/influencer-api");
  return markInfluencerWorkDone(requireToken(), dealId);
}

export async function postInfluencerDealReviewBrandAction(
  dealId: string,
  body: { rating: number; comment?: string },
) {
  return postInfluencerDealReviewBrand(requireToken(), dealId, body);
}

export async function postMilestoneSubmissionAction(
  dealId: string,
  milestoneId: string,
  body: { contentUrl: string; notes?: string },
) {
  return postMilestoneSubmission(requireToken(), dealId, milestoneId, body);
}

export async function discoverInfluencersAction(query?: {
  q?: string;
  category?: string;
  country?: string;
  minFollowers?: number;
  platform?: "META" | "YOUTUBE";
  page?: number;
  pageSize?: number;
}): Promise<DiscoverInfluencersResponse> {
  return discoverInfluencers(query);
}

export async function getPublicInfluencerProfileAction(
  username: string,
): Promise<PublicInfluencerProfileResponse> {
  return getPublicInfluencerProfile(username);
}

export async function uploadInfluencerAvatarAction(file: File) {
  return uploadInfluencerAvatar(requireToken(), file);
}

export async function uploadInfluencerCoverAction(file: File) {
  return uploadInfluencerCover(requireToken(), file);
}

export async function getMyCampaignInvitesAction() {
  return getMyCampaignInvites(requireToken());
}

export async function acceptCampaignInviteAction(inviteId: string) {
  return acceptCampaignInvite(requireToken(), inviteId);
}

export async function declineCampaignInviteAction(inviteId: string) {
  return declineCampaignInvite(requireToken(), inviteId);
}

export async function getInfluencerMetricsAction() {
  return getInfluencerMetrics(requireToken());
}
