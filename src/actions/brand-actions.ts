"use client";

import { getAuthToken } from "@/lib/auth";
import * as brandApi from "@/lib/brand-api";

function requireToken() {
  const token = getAuthToken("brand");
  if (!token) throw new Error("Not signed in.");
  return token;
}

export async function registerBrandAction(body: {
  email: string;
  password: string;
  companyName: string;
  industry?: string;
}) {
  return brandApi.brandRegister(body);
}

export async function verifyBrandEmailAction(body: {
  email: string;
  otp: string;
}) {
  return brandApi.brandVerifyEmail(body);
}

export async function resendBrandOtpAction(body: { email: string }) {
  return brandApi.brandResendOtp(body);
}

export async function loginBrandAction(body: {
  email: string;
  password: string;
}) {
  return brandApi.brandLogin(body);
}

export async function brandForgotPasswordAction(body: { email: string }) {
  return brandApi.brandForgotPassword(body);
}

export async function brandResetPasswordAction(body: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  return brandApi.brandResetPassword(body);
}

export async function getBrandSessionAction() {
  return brandApi.getBrandAuthMe(requireToken());
}

export async function changeBrandPasswordAction(body: {
  currentPassword: string;
  newPassword: string;
}) {
  return brandApi.brandChangePassword(requireToken(), body);
}

export async function patchBrandProfileAction(
  body: Parameters<typeof brandApi.patchBrandUsersMe>[1],
) {
  return brandApi.patchBrandUsersMe(requireToken(), body);
}

export async function getBrandPaymentMethodsAction() {
  return brandApi.getBrandPaymentMethods(requireToken());
}

export async function brandDiscoverAction(
  query: Record<string, string | number | undefined>,
) {
  return brandApi.brandDiscoverInfluencers(requireToken(), query);
}

export async function getBrandDiscoverDetailAction(profileId: string) {
  return brandApi.getBrandDiscoverInfluencerDetail(requireToken(), profileId);
}

export async function getBrandShortlistAction() {
  return brandApi.getBrandShortlist(requireToken());
}

export async function addBrandShortlistAction(influencerUserId: string) {
  return brandApi.addBrandShortlist(requireToken(), influencerUserId);
}

export async function removeBrandShortlistAction(influencerUserId: string) {
  return brandApi.removeBrandShortlist(requireToken(), influencerUserId);
}

export async function getBrandCampaignsAction() {
  return brandApi.getBrandCampaigns(requireToken());
}

export async function getBrandCampaignAction(campaignId: string) {
  return brandApi.getBrandCampaign(requireToken(), campaignId);
}

export async function createBrandCampaignAction(
  body: Parameters<typeof brandApi.createBrandCampaign>[1],
) {
  return brandApi.createBrandCampaign(requireToken(), body);
}

export async function patchBrandCampaignAction(
  campaignId: string,
  body: Parameters<typeof brandApi.patchBrandCampaign>[2],
) {
  return brandApi.patchBrandCampaign(requireToken(), campaignId, body);
}

export async function publishBrandCampaignAction(campaignId: string) {
  return brandApi.publishBrandCampaign(requireToken(), campaignId);
}

export async function pauseBrandCampaignAction(campaignId: string) {
  return brandApi.pauseBrandCampaign(requireToken(), campaignId);
}

export async function closeBrandCampaignAction(campaignId: string) {
  return brandApi.closeBrandCampaign(requireToken(), campaignId);
}

export async function getBrandCampaignCloseImpactAction(campaignId: string) {
  return brandApi.getBrandCampaignCloseImpact(requireToken(), campaignId);
}

export async function inviteBrandCampaignAction(
  campaignId: string,
  body: { influencerUserId: string; message?: string },
) {
  return brandApi.inviteToBrandCampaign(requireToken(), campaignId, body);
}

export async function getBrandCampaignInvitesAction(campaignId: string) {
  return brandApi.getBrandCampaignInvites(requireToken(), campaignId);
}

export async function putBrandCampaignTargetingAction(
  campaignId: string,
  body: Parameters<typeof brandApi.putBrandCampaignTargeting>[2],
) {
  return brandApi.putBrandCampaignTargeting(requireToken(), campaignId, body);
}

export async function getBrandCampaignTargetingAction(campaignId: string) {
  return brandApi.getBrandCampaignTargeting(requireToken(), campaignId);
}

export async function getBrandCampaignDeliverablesAction(campaignId: string) {
  return brandApi.getBrandCampaignDeliverables(requireToken(), campaignId);
}

export async function putBrandCampaignDeliverablesAction(
  campaignId: string,
  deliverables: Parameters<typeof brandApi.putBrandCampaignDeliverables>[2],
) {
  return brandApi.putBrandCampaignDeliverables(requireToken(), campaignId, deliverables);
}

export async function getBrandCampaignMatchingInfluencersAction(
  campaignId: string,
  query?: Record<string, string | number | undefined>,
) {
  return brandApi.getBrandCampaignMatchingInfluencers(requireToken(), campaignId, query);
}

export async function getBrandDealsAction() {
  return brandApi.getBrandDeals(requireToken());
}

export async function getBrandDealAction(dealId: string) {
  return brandApi.getBrandDeal(requireToken(), dealId);
}

export async function createBrandDealRequestAction(
  body: Parameters<typeof brandApi.createBrandDealRequest>[1],
) {
  return brandApi.createBrandDealRequest(requireToken(), body);
}

export async function counterBrandDealAction(
  dealId: string,
  body: { amountInr: number; message?: string; terms?: string },
) {
  return brandApi.counterBrandDeal(requireToken(), dealId, body);
}

export async function acceptBrandDealAction(dealId: string) {
  return brandApi.acceptBrandDeal(requireToken(), dealId);
}

export async function rejectBrandDealAction(dealId: string) {
  return brandApi.rejectBrandDeal(requireToken(), dealId);
}

export async function withdrawBrandDealAction(dealId: string) {
  return brandApi.withdrawBrandDeal(requireToken(), dealId);
}

export async function postBrandDealMessageAction(
  dealId: string,
  body: { body: string },
) {
  return brandApi.postBrandDealMessage(requireToken(), dealId, body);
}

export async function openBrandDealDisputeAction(
  dealId: string,
  body: { reason: string; evidence?: Record<string, unknown> },
) {
  return brandApi.openBrandDealDispute(requireToken(), dealId, body);
}

export async function uploadBrandDealEvidenceAction(
  dealId: string,
  file: File,
) {
  return brandApi.uploadBrandDealEvidence(requireToken(), dealId, file);
}

export async function getBrandDisputeMessagesAction(disputeId: string) {
  return brandApi.getBrandDisputeMessages(requireToken(), disputeId);
}

export async function postBrandDisputeMessageAction(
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
  return brandApi.postBrandDisputeMessage(requireToken(), disputeId, body);
}

export async function markBrandDealInProgressAction(dealId: string) {
  return brandApi.markBrandDealInProgress(requireToken(), dealId);
}

export async function completeBrandDealAction(dealId: string) {
  return brandApi.completeBrandDeal(requireToken(), dealId);
}

export async function approveBrandWorkAction(dealId: string) {
  return brandApi.approveBrandWork(requireToken(), dealId);
}

export async function requestBrandWorkRevisionAction(dealId: string, reason?: string) {
  return brandApi.requestBrandWorkRevision(requireToken(), dealId, reason ? { reason } : undefined);
}

export async function postBrandDealReviewAction(
  dealId: string,
  body: { rating: number; comment?: string },
) {
  return brandApi.postBrandDealReview(requireToken(), dealId, body);
}

export async function getBrandNotificationsAction() {
  return brandApi.getBrandNotifications(requireToken());
}

export async function markAllBrandNotificationsReadAction() {
  return brandApi.markAllBrandNotificationsRead(requireToken());
}

export async function markBrandNotificationReadAction(dealId: string) {
  return brandApi.markBrandNotificationRead(requireToken(), dealId);
}

export async function postBrandOutreachAction(body: {
  influencerUserId: string;
  initialMessage: string;
}) {
  return brandApi.postBrandDirectOutreach(requireToken(), body);
}

/** TEAM MANAGEMENT */

export async function getBrandTeamAction() {
  return brandApi.getBrandTeam(requireToken());
}

export async function inviteBrandMemberAction(body: {
  email: string;
  role: "ADMIN" | "MEMBER";
}) {
  return brandApi.inviteBrandMember(requireToken(), body);
}

export async function removeBrandMemberAction(memberId: string) {
  return brandApi.removeBrandMember(requireToken(), memberId);
}

/** VERIFICATION */

export async function submitBrandVerificationAction(body: {
  registrationNumber: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  documents: any[];
}) {
  return brandApi.submitBrandVerification(requireToken(), body);
}

export async function listBrandOutreachAction() {
  return brandApi.listBrandOutreach(requireToken());
}

export async function uploadBrandAvatarAction(file: File) {
  return brandApi.uploadBrandAvatar(requireToken(), file);
}

export async function getInfluencerReviewsAction(influencerUserId: string) {
  return brandApi.getInfluencerReviews(requireToken(), influencerUserId);
}

export type {
  BrandUserDto,
  BrandCampaignDto,
  BrandDealDto,
  BrandDiscoverItem,
  BrandDiscoverDetail,
  BrandDiscoverResponse,
  BrandOutreachDto,
  SocialAccountDetail,
  InfluencerReviewDto,
} from "@/lib/brand-api";

export { mapCampaignStatusToUi } from "@/lib/brand-api";
