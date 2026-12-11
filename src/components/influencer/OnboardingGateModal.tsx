"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInfluencerSession } from "@/contexts/influencer-session";
import {
  addInfluencerRateSampleAction,
  completeOnboardingAction,
  getInfluencerDashboardAction,
  saveOnboardingAction,
} from "@/actions/influencer-actions";
import {
  disconnectSocialAccountAction,
  refreshSocialOverviewAction,
  startMetaConnectAction,
  startYouTubeConnectAction,
} from "@/actions/social-actions";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  SparklesIcon,
  UserIcon,
  TagIcon,
  ShareIcon,
  CreditCardIcon,
  ImageIcon,
  CircleDotIcon,
  ZapIcon,
  PartyPopperIcon,
} from "lucide-react";
import {
  FacebookBrandIcon,
  YouTubeBrandIcon,
} from "@/components/icons/social-brand-icons";

type StepDef = {
  key: string;
  label: string;
  shortTitle: string;
  description: string;
  icon: typeof UserIcon;
  required: boolean;
};

const STEPS: StepDef[] = [
  {
    key: "basics",
    label: "Basics",
    shortTitle: "Profile basics",
    description:
      "Tell brands who you are. We'll show this on your public profile.",
    icon: UserIcon,
    required: true,
  },
  {
    key: "categories",
    label: "Categories",
    shortTitle: "Your niche",
    description: "Pick the topics you create about so brands can discover you.",
    icon: TagIcon,
    required: true,
  },
  {
    key: "social",
    label: "Social",
    shortTitle: "Connect socials",
    description: "Connect at least one social account to verify your presence.",
    icon: ShareIcon,
    required: true,
  },
  {
    key: "rate",
    label: "Rate card",
    shortTitle: "Your rate card",
    description: "Set a base rate so brands know what to expect. Optional.",
    icon: CreditCardIcon,
    required: false,
  },
  {
    key: "portfolio",
    label: "Portfolio",
    shortTitle: "Sample work",
    description: "Showcase one of your best pieces. Optional — add more later.",
    icon: ImageIcon,
    required: false,
  },
  {
    key: "finish",
    label: "Finish",
    shortTitle: "You're ready!",
    description: "Review your progress and unlock the full creator dashboard.",
    icon: SparklesIcon,
    required: false,
  },
];

const CATEGORY_OPTIONS = [
  { label: "Lifestyle", emoji: "✨" },
  { label: "Fashion", emoji: "👗" },
  { label: "Beauty", emoji: "💄" },
  { label: "Tech", emoji: "💻" },
  { label: "Food", emoji: "🍜" },
  { label: "Travel", emoji: "✈️" },
  { label: "Fitness", emoji: "💪" },
  { label: "Gaming", emoji: "🎮" },
  { label: "Finance", emoji: "💰" },
  { label: "Education", emoji: "📚" },
];

export default function OnboardingGateModal() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { dashboard, social, refresh } = useInfluencerSession();
  const [wizardStep, setWizardStep] = useState(0);
  const stepInitializedRef = useRef(false);
  const [wizardSaving, setWizardSaving] = useState(false);
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [primaryLanguage, setPrimaryLanguage] = useState("");
  const [additionalLanguages, setAdditionalLanguages] = useState("");
  const [ratePlatforms, setRatePlatforms] = useState<string[]>(["INSTAGRAM"]);
  const [rateServiceType, setRateServiceType] = useState("SHORT_VIDEO");

  const SERVICE_COMPATIBILITY: Record<string, string[]> = {
    SHORT_VIDEO: ["INSTAGRAM", "YOUTUBE", "FACEBOOK"],
    LONG_VIDEO: ["YOUTUBE", "FACEBOOK"],
    IMAGE_POST: ["INSTAGRAM", "FACEBOOK"],
    STORY_STATUS: ["INSTAGRAM", "FACEBOOK"],
    CAROUSEL: ["INSTAGRAM", "FACEBOOK"],
    LIVE_STREAM: ["INSTAGRAM", "YOUTUBE", "FACEBOOK"],
  };
  const [ratePrice, setRatePrice] = useState("");
  const [rateDeliveryDays, setRateDeliveryDays] = useState("");
  const [rateRevisionsIncluded, setRateRevisionsIncluded] = useState("");
  const [rateServiceDescription, setRateServiceDescription] = useState("");
  const [rateDeliverablesSummary, setRateDeliverablesSummary] = useState("");
  const [rateCustomQuoteAllowed, setRateCustomQuoteAllowed] = useState(true);
  const [rateSampleTitle, setRateSampleTitle] = useState("");
  const [rateSampleDescription, setRateSampleDescription] = useState("");
  const [rateSampleFile, setRateSampleFile] = useState<File | null>(null);
  const [portfolioPlatform, setPortfolioPlatform] = useState("Instagram");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [portfolioTitle, setPortfolioTitle] = useState("");
  const [portfolioDescription, setPortfolioDescription] = useState("");
  const [socialBusy, setSocialBusy] = useState<null | "META" | "YOUTUBE">(null);
  const [socialRefreshing, setSocialRefreshing] = useState(false);
  const [socialActionHint, setSocialActionHint] = useState<string | null>(null);

  const profile = dashboard?.profile;
  const onboarding = dashboard?.onboarding;
  const connectedProviders = (social?.providers ?? []).filter(
    (p) => p.status === "CONNECTED",
  );
  const onboardingCompleted = onboarding?.onboardingCompleted ?? false;
  const hasConnectedSocial = connectedProviders.length > 0;
  const canFinishOnboarding = Boolean(onboarding?.canCompleteOnboarding);
  const totalSteps = STEPS.length;
  const progressPercent = Math.min(
    100,
    Math.round((wizardStep / (totalSteps - 1)) * 100),
  );
  const currentStepDef = STEPS[wizardStep] ?? STEPS[0];

  useEffect(() => {
    if (!dashboard?.profile || stepInitializedRef.current) return;

    // First-time initialization of form state from profile data
    setDisplayName(dashboard.profile.displayName ?? "");
    setUsername(dashboard.profile.username ?? "");
    setBio(dashboard.profile.bio ?? "");
    setLocation(dashboard.profile.location ?? "");
    setCountry(dashboard.profile.country ?? "");
    setCategories(dashboard.profile.categories ?? []);
    setPrimaryLanguage(dashboard.profile.primaryLanguage ?? "");
    setAdditionalLanguages(
      (dashboard.profile.additionalLanguages ?? []).join(", "),
    );

    // Initialize the wizard step
    const persistedStep = dashboard.profile.onboardingWizardStep;

    setWizardStep(
      typeof persistedStep === "number"
        ? persistedStep
        : (onboarding?.suggestedWizardStep ?? 0),
    );

    const firstRate = dashboard.rates[0];
    setRatePlatforms(firstRate?.platforms ?? ["INSTAGRAM"]);
    setRateServiceType(firstRate?.serviceType ?? "SHORT_VIDEO");
    setRatePrice(firstRate ? String(firstRate.basePriceInr ?? "") : "");
    setRateDeliveryDays(firstRate?.deliveryDays ? String(firstRate.deliveryDays) : "");
    setRateRevisionsIncluded(firstRate?.revisionsIncluded ? String(firstRate.revisionsIncluded) : "");
    setRateServiceDescription(firstRate?.serviceDescription ?? "");
    setRateDeliverablesSummary(firstRate?.deliverablesSummary ?? "");
    setRateCustomQuoteAllowed(firstRate?.customQuoteAllowed ?? true);

    const firstPortfolio = dashboard.portfolio[0];
    setPortfolioPlatform(firstPortfolio?.platform ?? "Instagram");
    setPortfolioUrl(firstPortfolio?.url ?? "");
    setPortfolioTitle(firstPortfolio?.title ?? "");
    setPortfolioDescription(firstPortfolio?.description ?? "");

    stepInitializedRef.current = true;
  }, [dashboard?.profile, dashboard?.rates, dashboard?.portfolio, onboarding?.suggestedWizardStep]);

  const connectedSummary = useMemo(() => {
    return connectedProviders.map((p) => {
      const platform = String(p.platform).toUpperCase();
      const name =
        platform === "INSTAGRAM"
          ? "Instagram"
          : platform === "FACEBOOK"
            ? "Facebook"
            : platform === "YOUTUBE"
              ? "YouTube"
              : p.platform;
      return {
        key: `${platform}-${p.providerAccountId ?? p.connectedAt ?? name}`,
        platform,
        name,
        followers: p.followersCount ?? 0,
      };
    });
  }, [connectedProviders]);

  const urlSocialHint = useMemo(() => {
    const status = searchParams.get("status");
    const provider = searchParams.get("provider");
    if (status === "connected") {
      return provider === "meta"
        ? "Meta connected successfully."
        : "YouTube connected successfully.";
    }
    if (status === "failed") {
      return provider === "meta"
        ? "Meta connection failed. Please retry."
        : "YouTube connection failed. Please retry.";
    }
    return null;
  }, [searchParams]);

  const socialHint = urlSocialHint ?? socialActionHint;

  useEffect(() => {
    if (searchParams.get("status") !== "connected") return;
    void refresh();
  }, [searchParams, refresh]);

  const handleMetaConnect = async () => {
    setWizardError(null);
    setSocialActionHint(null);
    setSocialBusy("META");
    try {
      const redirectAfter = `${window.location.origin}/influencer/dashboard`;
      const payload = await startMetaConnectAction("web", redirectAfter);
      if (!payload.authUrl) throw new Error("Meta auth URL was not returned.");
      window.location.assign(payload.authUrl);
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not start Meta connection.",
      );
      setSocialBusy(null);
    }
  };

  const handleYouTubeConnect = async () => {
    setWizardError(null);
    setSocialActionHint(null);
    setSocialBusy("YOUTUBE");
    try {
      const redirectAfter = `${window.location.origin}/influencer/dashboard`;
      const payload = await startYouTubeConnectAction("web", redirectAfter);
      if (!payload.authUrl)
        throw new Error("YouTube auth URL was not returned.");
      window.location.assign(payload.authUrl);
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not start YouTube connection.",
      );
      setSocialBusy(null);
    }
  };

  const handleDisconnect = async (platform: "META" | "YOUTUBE") => {
    setWizardError(null);
    setSocialActionHint(null);
    setSocialBusy(platform);
    try {
      await disconnectSocialAccountAction(platform);
      await refresh();
      setSocialActionHint(
        platform === "META" ? "Meta disconnected." : "YouTube disconnected.",
      );
    } catch (e) {
      setWizardError(
        e instanceof Error
          ? e.message
          : `Could not disconnect ${platform === "META" ? "Meta" : "YouTube"}.`,
      );
    } finally {
      setSocialBusy(null);
    }
  };

  const handleRefreshSocial = async () => {
    setWizardError(null);
    setSocialActionHint(null);
    setSocialRefreshing(true);
    try {
      await refreshSocialOverviewAction();
      await refresh();
      setSocialActionHint("Social status refreshed.");
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not refresh social status.",
      );
    } finally {
      setSocialRefreshing(false);
    }
  };

  const toggleCategory = (value: string) => {
    setCategories((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  };

  const goBack = () => {
    if (wizardSaving) return;
    setWizardError(null);
    setWizardStep((s) => Math.max(0, s - 1));
  };

  const saveStepBasics = async () => {
    const cleanDisplayName = displayName.trim();
    const cleanUsername = username.trim().replace(/^@/, "");
    const cleanBio = bio.trim();
    const cleanLocation = location.trim();
    const cleanCountry = country.trim();
    if (cleanDisplayName.length < 2 || cleanUsername.length < 3) {
      setWizardError("Display name and username are required.");
      return;
    }
    if (!cleanBio && !(cleanLocation && cleanCountry)) {
      setWizardError(
        "Add a short bio, or provide both location and country to continue.",
      );
      return;
    }
    setWizardSaving(true);
    setWizardError(null);
    try {
      await saveOnboardingAction({
        wizardStep: 0,
        profileBasics: {
          displayName: cleanDisplayName,
          username: cleanUsername,
          ...(cleanBio ? { bio: cleanBio } : {}),
          ...(cleanLocation ? { location: cleanLocation } : {}),
          ...(cleanCountry ? { country: cleanCountry } : {}),
        },
      });
      await refresh();
      setWizardStep(1);
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not save profile basics.",
      );
    } finally {
      setWizardSaving(false);
    }
  };

  const saveStepCategories = async () => {
    if (categories.length === 0) {
      setWizardError("Select at least one category.");
      return;
    }
    setWizardSaving(true);
    setWizardError(null);
    try {
      await saveOnboardingAction({
        wizardStep: 1,
        categories: {
          categories,
          ...(primaryLanguage.trim()
            ? { primaryLanguage: primaryLanguage.trim() }
            : {}),
          additionalLanguages: additionalLanguages
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean),
        },
      });
      await refresh();
      setWizardStep(2);
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not save categories.",
      );
    } finally {
      setWizardSaving(false);
    }
  };

  const saveOptionalRate = async () => {
    setWizardSaving(true);
    setWizardError(null);
    try {
      const parsedPrice = Number.parseInt(ratePrice.trim(), 10);
      const parsedDelivery = Number.parseInt(rateDeliveryDays.trim(), 10);
      const parsedRevisions = Number.parseInt(rateRevisionsIncluded.trim(), 10);
      if (
        ratePrice.trim() &&
        (!Number.isInteger(parsedPrice) || parsedPrice <= 0)
      ) {
        throw new Error("Rate price must be a positive number.");
      }
      if (ratePrice.trim()) {
        await saveOnboardingAction({
          wizardStep: 3,
          rate: {
            platforms: ratePlatforms,
            serviceType: rateServiceType,
            basePriceInr: parsedPrice,
            ...(Number.isInteger(parsedDelivery) && parsedDelivery > 0
              ? { deliveryDays: parsedDelivery }
              : {}),
            ...(Number.isInteger(parsedRevisions) && parsedRevisions >= 0
              ? { revisionsIncluded: parsedRevisions }
              : {}),
            ...(rateServiceDescription.trim()
              ? { serviceDescription: rateServiceDescription.trim() }
              : {}),
            ...(rateDeliverablesSummary.trim()
              ? { deliverablesSummary: rateDeliverablesSummary.trim() }
              : {}),
            ...(rateCustomQuoteAllowed !== true
              ? { customQuoteAllowed: rateCustomQuoteAllowed }
              : {}),
          },
        });

        const hasSampleFile = Boolean(rateSampleFile);
        if (hasSampleFile) {
          const latestDashboard = await getInfluencerDashboardAction();
          const latestRate = latestDashboard.rates?.[0];
          if (latestRate?.id) {
            if (rateSampleFile) {
              const formData = new FormData();
              formData.set("file", rateSampleFile);
              if (rateSampleTitle.trim()) {
                formData.set("title", rateSampleTitle.trim());
              }
              if (rateSampleDescription.trim()) {
                formData.set("description", rateSampleDescription.trim());
              }
              await addInfluencerRateSampleAction(latestRate.id, formData);
            }
          }
        }
      } else {
        await saveOnboardingAction({ wizardStep: 4 });
      }
      await refresh();
      setWizardStep(4);
    } catch (e) {
      setWizardError(e instanceof Error ? e.message : "Could not save rate.");
    } finally {
      setWizardSaving(false);
    }
  };

  const saveOptionalPortfolio = async () => {
    setWizardSaving(true);
    setWizardError(null);
    try {
      const trimmedUrl = portfolioUrl.trim();
      if (trimmedUrl) {
        await saveOnboardingAction({
          wizardStep: 4,
          portfolio: {
            platform: portfolioPlatform.trim(),
            url: trimmedUrl,
            ...(portfolioTitle.trim() ? { title: portfolioTitle.trim() } : {}),
            ...(portfolioDescription.trim()
              ? { description: portfolioDescription.trim() }
              : {}),
          },
        });
      } else {
        await saveOnboardingAction({ wizardStep: 5 });
      }
      await refresh();
      setWizardStep(5);
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not save portfolio.",
      );
    } finally {
      setWizardSaving(false);
    }
  };

  const finishOnboarding = async () => {
    setWizardSaving(true);
    setWizardError(null);
    try {
      await completeOnboardingAction();
      await refresh();
    } catch (e) {
      setWizardError(
        e instanceof Error ? e.message : "Could not complete onboarding.",
      );
    } finally {
      setWizardSaving(false);
    }
  };

  if (!dashboard || !profile) return null;
  if (pathname.startsWith("/influencer/social")) return null;

  return (
    <Dialog open={!onboardingCompleted}>
      <DialogContent
        className="max-w-5xl! max-h-[92vh] overflow-hidden flex flex-col p-0 border-0 shadow-2xl"
        showCloseButton={false}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <div className="flex flex-1 min-h-0">
          {/* Left: premium gradient rail with steps */}
          <aside className="hidden md:flex relative flex-col w-72 shrink-0 overflow-hidden text-white gradient-brand-dark">
            <div className="absolute inset-0 pointer-events-none opacity-60">
              <div className="absolute -top-20 -left-10 h-60 w-60 rounded-full bg-white/15 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-black/20 blur-3xl" />
            </div>

            <div className="relative flex items-center gap-2 px-6 pt-7">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <ZapIcon className="h-5 w-5" />
              </div>
              <span className="font-bold tracking-tight">InfluenceHub</span>
            </div>

            <div className="relative px-6 pt-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                Creator onboarding
              </p>
              <h3 className="mt-1 text-2xl font-bold leading-snug">
                Let&apos;s get your profile campaign-ready
              </h3>
              <p className="mt-2 text-sm text-white/75">
                A few quick steps unlocks brand discovery, deals, and payouts.
              </p>
            </div>

            <div className="relative px-3 pt-6 pb-2 flex-1 overflow-y-auto">
              <ul className="space-y-1">
                {STEPS.map((step, idx) => {
                  const isCompleted = wizardStep > idx;
                  const isCurrent = wizardStep === idx;
                  const Icon = step.icon;
                  return (
                    <li key={step.key}>
                      <div
                        className={`relative flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all
                          ${isCurrent ? "bg-white/20 backdrop-blur-sm shadow-sm" : ""}
                          ${!isCurrent ? "hover:bg-white/10" : ""}
                        `}
                      >
                        <span
                          className={`flex items-center justify-center w-7 h-7 rounded-lg shrink-0 text-xs font-semibold
                            ${isCompleted ? "bg-white/25 text-white" : ""}
                            ${isCurrent ? "bg-white text-primary" : ""}
                            ${!isCurrent && !isCompleted ? "bg-white/10 text-white/70 border border-white/15" : ""}
                          `}
                        >
                          {isCompleted ? (
                            <CheckIcon className="w-3.5 h-3.5" />
                          ) : (
                            <Icon className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-sm font-medium ${isCurrent ? "text-white" : "text-white/90"}`}
                            >
                              {step.label}
                            </span>
                            {!step.required && (
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                                Optional
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative px-6 pb-6 pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white/75">
                  Progress
                </span>
                <span className="text-xs font-semibold text-white">
                  {progressPercent}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="mt-3 text-[11px] text-white/60 leading-relaxed">
                You can skip optional steps — finish anytime after basics,
                categories and one social.
              </p>
            </div>
          </aside>

          {/* Right: main content */}
          <div className="flex flex-col flex-1 min-h-0 bg-background">
            <DialogHeader className="px-8 pt-7 pb-3 shrink-0 text-left">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <CircleDotIcon className="w-3.5 h-3.5 text-primary" />
                Step {Math.min(wizardStep + 1, totalSteps)} of {totalSteps}
                {!currentStepDef.required && (
                  <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold tracking-wide">
                    OPTIONAL
                  </span>
                )}
              </div>
              <DialogTitle className="mt-2 text-2xl font-bold tracking-tight">
                {currentStepDef.shortTitle}
              </DialogTitle>
              <DialogDescription className="text-sm">
                {currentStepDef.description}
              </DialogDescription>

              {/* Mobile step pills */}
              <div className="flex md:hidden gap-1.5 mt-4 overflow-x-auto pb-1 -mx-1 px-1">
                {STEPS.map((step, idx) => (
                  <span
                    key={step.key}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors
                      ${wizardStep > idx ? "bg-green-500/15 text-green-700 dark:text-green-300" : ""}
                      ${wizardStep === idx ? "bg-primary text-primary-foreground shadow-sm" : ""}
                      ${wizardStep < idx ? "bg-muted text-muted-foreground" : ""}
                    `}
                  >
                    {wizardStep > idx ? "✓ " : ""}
                    {step.label}
                  </span>
                ))}
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-8 py-5 space-y-5">
              {wizardError && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/8 px-4 py-3 text-sm text-destructive font-medium">
                  {wizardError}
                </div>
              )}

              {/* Step 0 — Basics */}
              {wizardStep <= 0 && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Display name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        placeholder="Jane Doe"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Username <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
                          @
                        </span>
                        <Input
                          placeholder="janedoe"
                          value={username}
                          onChange={(e) =>
                            setUsername(e.target.value.replace(/^@+/, ""))
                          }
                          className="h-11 rounded-xl pl-8"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        City / Location
                      </Label>
                      <Input
                        placeholder="Mumbai"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Country</Label>
                      <Input
                        placeholder="India"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Short bio</Label>
                    <Textarea
                      placeholder="A short intro about who you are, what you create, who follows you..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="min-h-[100px] rounded-xl resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      Tip: a bio OR (location + country) is required to
                      continue.
                    </p>
                  </div>
                </div>
              )}

              {/* Step 1 — Categories */}
              {wizardStep === 1 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Content niches <span className="text-destructive">*</span>
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                      {CATEGORY_OPTIONS.map(({ label, emoji }) => {
                        const selected = categories.includes(label);
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => toggleCategory(label)}
                            className={`group relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-3 text-center transition-all
                              ${
                                selected
                                  ? "border-primary bg-primary/10 text-foreground shadow-sm scale-[1.02]"
                                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground hover:scale-[1.01]"
                              }
                            `}
                          >
                            <span className="text-xl">{emoji}</span>
                            <span className="text-xs font-semibold">
                              {label}
                            </span>
                            {selected && (
                              <span className="absolute top-1.5 right-1.5 flex items-center justify-center w-4 h-4 rounded-full bg-primary text-primary-foreground">
                                <CheckIcon className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {categories.length === 0
                        ? "Pick one or more — you can change these later."
                        : `${categories.length} selected`}
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Primary language
                      </Label>
                      <Input
                        placeholder="English"
                        value={primaryLanguage}
                        onChange={(e) => setPrimaryLanguage(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Additional languages
                      </Label>
                      <Input
                        placeholder="Hindi, Tamil"
                        value={additionalLanguages}
                        onChange={(e) => setAdditionalLanguages(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                      <p className="text-xs text-muted-foreground">
                        Comma-separated.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2 — Social */}
              {wizardStep === 2 && (
                <div className="space-y-4">
                  {hasConnectedSocial ? (
                    <div className="rounded-xl border border-green-500/30 bg-green-500/8 px-4 py-3 text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 shrink-0" />
                      {connectedProviders.length} social account
                      {connectedProviders.length > 1 ? "s" : ""} connected —
                      you&apos;re good to continue.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
                      Connect at least one social account to continue. This step
                      is required.
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        platform: "META",
                        name: "Instagram / Meta",
                        desc: "Reels, posts, stories",
                        accent: "from-primary/12 to-accent/12 border-border/60",
                      },
                      {
                        platform: "YOUTUBE",
                        name: "YouTube",
                        desc: "Videos, shorts, channel stats",
                        accent: "from-primary/12 to-accent/12 border-border/60",
                      },
                    ].map((p) => {
                      const connected = connectedSummary.find(
                        (c) => c.platform === p.platform,
                      );
                      const platform = p.platform as "META" | "YOUTUBE";
                      const isBusy = socialBusy === platform;
                      return (
                        <div
                          key={p.platform}
                          className={`rounded-xl border bg-linear-to-br ${p.accent} p-4 flex items-start gap-3`}
                        >
                          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-background/70 backdrop-blur-sm shrink-0">
                            {platform === "META" ? (
                              <FacebookBrandIcon className="w-5 h-5 text-[#0866FF]" />
                            ) : (
                              <YouTubeBrandIcon className="w-5 h-5 text-[#FF0000]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold truncate">
                                {p.name}
                              </p>
                              {connected && (
                                <span className="rounded-full bg-green-500/15 text-green-700 dark:text-green-300 px-2 py-0.5 text-[10px] font-bold tracking-wide">
                                  CONNECTED
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {p.desc}
                            </p>
                            {connected && connected.followers > 0 && (
                              <p className="mt-2 text-xs font-medium">
                                {connected.followers.toLocaleString()} followers
                              </p>
                            )}
                            <div className="mt-3">
                              {connected ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() =>
                                    void handleDisconnect(platform)
                                  }
                                  disabled={isBusy || socialRefreshing}
                                  className="h-9 rounded-lg"
                                >
                                  {isBusy ? "Disconnecting..." : "Disconnect"}
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  onClick={() =>
                                    void (platform === "META"
                                      ? handleMetaConnect()
                                      : handleYouTubeConnect())
                                  }
                                  disabled={isBusy || socialRefreshing}
                                  className="h-9 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                  {isBusy
                                    ? "Redirecting..."
                                    : `Connect ${platform === "META" ? "Meta" : "YouTube"}`}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleRefreshSocial()}
                    disabled={socialRefreshing || socialBusy !== null}
                    className="w-full h-11 rounded-xl"
                  >
                    <ShareIcon className="w-4 h-4 mr-2" />
                    {socialRefreshing
                      ? "Refreshing social status..."
                      : "Refresh social status"}
                  </Button>
                  {socialHint ? (
                    <p className="text-xs text-muted-foreground text-center">
                      {socialHint}
                    </p>
                  ) : null}
                </div>
              )}

              {/* Step 3 — Rate */}
              {wizardStep === 3 && (
                <div className="space-y-5">
                  <div className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                    Rate cards are{" "}
                    <span className="font-semibold text-foreground">
                      optional
                    </span>
                    , but brands trust profiles with clear pricing 3x more.
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Service Type
                      </Label>
                      <select
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={rateServiceType}
                        onChange={(e) => {
                          const newService = e.target.value;
                          const compatible =
                            SERVICE_COMPATIBILITY[newService] ?? [];
                          setRateServiceType(newService);
                          setRatePlatforms((prev) =>
                            prev.filter((p) => compatible.includes(p)),
                          );
                        }}
                      >
                        <option value="SHORT_VIDEO">
                          Short Video (Reels/Shorts)
                        </option>
                        <option value="LONG_VIDEO">Long Video</option>
                        <option value="IMAGE_POST">Image Post</option>
                        <option value="STORY_STATUS">Story / Status</option>
                        <option value="CAROUSEL">Carousel Post</option>
                        <option value="LIVE_STREAM">Live Stream</option>
                      </select>
                      {rateServiceType && (
                        <p className="text-[10px] text-muted-foreground mt-1 px-1">
                          Available on:{" "}
                          {SERVICE_COMPATIBILITY[rateServiceType]?.join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Platforms</Label>
                      <div className="flex flex-wrap gap-2">
                        {["INSTAGRAM", "FACEBOOK", "YOUTUBE"].map((p) => {
                          const isSelected = ratePlatforms.includes(p);
                          const isCompatible =
                            !rateServiceType ||
                            (SERVICE_COMPATIBILITY[rateServiceType]?.includes(
                              p,
                            ) ??
                              true);
                          return (
                            <Button
                              key={p}
                              type="button"
                              variant={isSelected ? "default" : "outline"}
                              size="sm"
                              disabled={!isCompatible}
                              className={`rounded-full px-4 h-9 text-xs font-bold transition-all ${!isCompatible ? "opacity-30" : ""}`}
                              onClick={() => {
                                setRatePlatforms((prev) =>
                                  isSelected
                                    ? prev.filter((x) => x !== p)
                                    : [...prev, p],
                                );
                              }}
                            >
                              {p}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Base price (INR)
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
                          ₹
                        </span>
                        <Input
                          value={ratePrice}
                          onChange={(e) => setRatePrice(e.target.value)}
                          placeholder="2500"
                          className="h-11 pl-8 rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Delivery days
                      </Label>
                      <Input
                        value={rateDeliveryDays}
                        onChange={(e) => setRateDeliveryDays(e.target.value)}
                        placeholder="3"
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Revisions included
                      </Label>
                      <Input
                        value={rateRevisionsIncluded}
                        onChange={(e) =>
                          setRateRevisionsIncluded(e.target.value)
                        }
                        placeholder="1"
                        className="h-11 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Service description
                      </Label>
                      <Textarea
                        value={rateServiceDescription}
                        onChange={(e) => setRateServiceDescription(e.target.value)}
                        placeholder="e.g., High-quality short-form video content with professional editing..."
                        className="min-h-[80px] rounded-xl resize-none"
                      />
                      <p className="text-xs text-muted-foreground">
                        Describe what you deliver with this service.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Deliverables summary
                      </Label>
                      <Textarea
                        value={rateDeliverablesSummary}
                        onChange={(e) => setRateDeliverablesSummary(e.target.value)}
                        placeholder="e.g., 1 edited video, 3 revision rounds, rights for 30 days..."
                        className="min-h-[80px] rounded-xl resize-none"
                      />
                      <p className="text-xs text-muted-foreground">
                        List what's included with your rate.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={rateCustomQuoteAllowed}
                          onChange={(e) => setRateCustomQuoteAllowed(e.target.checked)}
                          className="w-4 h-4 rounded"
                        />
                        Allow custom quotes for different budgets
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Let brands request quotes for custom deliverables.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border bg-muted/20 p-4 space-y-3">
                    <p className="text-sm font-semibold">
                      Add one media sample (optional)
                    </p>
                    <p className="text-xs text-muted-foreground">
                      You can add more samples later from the Rates page.
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        value={rateSampleTitle}
                        onChange={(e) => setRateSampleTitle(e.target.value)}
                        placeholder="Sample title"
                        className="h-10 rounded-xl"
                      />
                      <Input
                        value={rateSampleDescription}
                        onChange={(e) =>
                          setRateSampleDescription(e.target.value)
                        }
                        placeholder="Short description"
                        className="h-10 rounded-xl"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Upload file</Label>
                      <Input
                        type="file"
                        accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx"
                        className="h-10 rounded-xl"
                        onChange={(e) =>
                          setRateSampleFile(e.target.files?.[0] ?? null)
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4 — Portfolio */}
              {wizardStep === 4 && (
                <div className="space-y-5">
                  <div className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                    Add one sample link — you can add more later from your
                    profile page.
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Platform</Label>
                      <Input
                        value={portfolioPlatform}
                        onChange={(e) => setPortfolioPlatform(e.target.value)}
                        placeholder="Instagram"
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Portfolio URL
                      </Label>
                      <Input
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="https://..."
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-sm font-medium">Title</Label>
                      <Input
                        value={portfolioTitle}
                        onChange={(e) => setPortfolioTitle(e.target.value)}
                        placeholder="Summer Campaign for Brand X"
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-sm font-medium">Description</Label>
                      <Textarea
                        value={portfolioDescription}
                        onChange={(e) =>
                          setPortfolioDescription(e.target.value)
                        }
                        placeholder="Brief description of this work..."
                        className="min-h-[90px] rounded-xl resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5 — Finish */}
              {wizardStep >= 5 && (
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-2xl border gradient-brand-dark text-white p-6">
                    <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/15 blur-2xl pointer-events-none" />
                    <div className="relative flex items-start gap-4">
                      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm shrink-0">
                        <PartyPopperIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
                          Almost there
                        </p>
                        <h4 className="mt-1 text-xl font-bold">
                          You&apos;re ready to go live
                        </h4>
                        <p className="mt-1 text-sm text-white/80">
                          Tap complete to unlock brand discovery, deals, wallet
                          and your public profile.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2 rounded-xl border bg-background/50 p-4">
                    {[
                      { label: "Profile basics", done: true },
                      {
                        label: "Categories selected",
                        done: categories.length > 0,
                      },
                      {
                        label: "Social account connected",
                        done: hasConnectedSocial,
                      },
                      {
                        label: "Rate card added",
                        done: (dashboard.rates?.length ?? 0) > 0,
                        optional: true,
                      },
                      {
                        label: "Portfolio sample added",
                        done: (dashboard.portfolio?.length ?? 0) > 0,
                        optional: true,
                      },
                    ].map(({ label, done, optional }) => (
                      <div
                        key={label}
                        className="flex items-center gap-3 text-sm"
                      >
                        <span
                          className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0
                          ${done ? "bg-green-500 text-white" : "bg-muted border border-border text-muted-foreground"}
                        `}
                        >
                          {done ? (
                            <CheckIcon className="w-3 h-3" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                          )}
                        </span>
                        <span
                          className={
                            done ? "text-foreground" : "text-muted-foreground"
                          }
                        >
                          {label}
                        </span>
                        {optional && (
                          <span className="ml-auto text-[10px] font-bold tracking-wide text-muted-foreground">
                            OPTIONAL
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {!canFinishOnboarding && (
                    <p className="text-sm text-muted-foreground text-center">
                      Complete basics, categories, and connect one social to
                      finish.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="shrink-0 border-t bg-background/70 backdrop-blur px-8 py-4 flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={goBack}
                disabled={wizardStep <= 0 || wizardSaving}
                className="h-11 rounded-xl px-3"
              >
                <ArrowLeftIcon className="w-4 h-4 mr-1.5" />
                Back
              </Button>

              <div className="flex-1" />

              {wizardStep <= 0 && (
                <Button
                  onClick={() => void saveStepBasics()}
                  disabled={wizardSaving}
                  className="h-11 rounded-xl px-6 bg-primary text-primary-foreground border-0 shadow-sm hover:bg-primary/90"
                >
                  {wizardSaving ? "Saving…" : "Save & continue"}
                  <ArrowRightIcon className="w-4 h-4 ml-1.5" />
                </Button>
              )}
              {wizardStep === 1 && (
                <Button
                  onClick={() => void saveStepCategories()}
                  disabled={wizardSaving}
                  className="h-11 rounded-xl px-6 bg-primary text-primary-foreground border-0 shadow-sm hover:bg-primary/90"
                >
                  {wizardSaving ? "Saving…" : "Save & continue"}
                  <ArrowRightIcon className="w-4 h-4 ml-1.5" />
                </Button>
              )}
              {wizardStep === 2 && (
                <Button
                  onClick={() => {
                    void (async () => {
                      setWizardSaving(true);
                      setWizardError(null);
                      try {
                        await saveOnboardingAction({ wizardStep: 3 });
                        await refresh();
                        setWizardStep(3);
                      } catch (e) {
                        setWizardError(
                          e instanceof Error
                            ? e.message
                            : "Could not update onboarding step.",
                        );
                      } finally {
                        setWizardSaving(false);
                      }
                    })();
                  }}
                  disabled={!hasConnectedSocial}
                  className="h-11 rounded-xl px-6 bg-primary text-primary-foreground border-0 shadow-sm hover:bg-primary/90"
                >
                  {hasConnectedSocial
                    ? "Continue"
                    : "Connect a social account first"}
                  {hasConnectedSocial && (
                    <ArrowRightIcon className="w-4 h-4 ml-1.5" />
                  )}
                </Button>
              )}
              {wizardStep === 3 && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      void (async () => {
                        setWizardSaving(true);
                        setWizardError(null);
                        try {
                          await saveOnboardingAction({ wizardStep: 4 });
                          await refresh();
                          setWizardStep(4);
                        } catch (e) {
                          setWizardError(
                            e instanceof Error
                              ? e.message
                              : "Could not update onboarding step.",
                          );
                        } finally {
                          setWizardSaving(false);
                        }
                      })();
                    }}
                    disabled={wizardSaving}
                    className="h-11 rounded-xl"
                  >
                    Skip
                  </Button>
                  <Button
                    onClick={() => void saveOptionalRate()}
                    disabled={wizardSaving}
                    className="h-11 rounded-xl px-6 bg-primary text-primary-foreground border-0 shadow-sm hover:bg-primary/90"
                  >
                    {wizardSaving ? "Saving…" : "Save & continue"}
                    <ArrowRightIcon className="w-4 h-4 ml-1.5" />
                  </Button>
                </>
              )}
              {wizardStep === 4 && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      void (async () => {
                        setWizardSaving(true);
                        setWizardError(null);
                        try {
                          await saveOnboardingAction({ wizardStep: 5 });
                          await refresh();
                          setWizardStep(5);
                        } catch (e) {
                          setWizardError(
                            e instanceof Error
                              ? e.message
                              : "Could not update onboarding step.",
                          );
                        } finally {
                          setWizardSaving(false);
                        }
                      })();
                    }}
                    disabled={wizardSaving}
                    className="h-11 rounded-xl"
                  >
                    Skip
                  </Button>
                  <Button
                    onClick={() => void saveOptionalPortfolio()}
                    disabled={wizardSaving}
                    className="h-11 rounded-xl px-6 bg-primary text-primary-foreground border-0 shadow-sm hover:bg-primary/90"
                  >
                    {wizardSaving ? "Saving…" : "Save & continue"}
                    <ArrowRightIcon className="w-4 h-4 ml-1.5" />
                  </Button>
                </>
              )}
              {wizardStep >= 5 && (
                <Button
                  onClick={() => void finishOnboarding()}
                  disabled={wizardSaving || !canFinishOnboarding}
                  className="h-11 rounded-xl px-6 bg-primary text-primary-foreground border-0 shadow-sm hover:bg-primary/90"
                >
                  <SparklesIcon className="w-4 h-4 mr-1.5" />
                  {wizardSaving ? "Finishing…" : "Complete onboarding"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
