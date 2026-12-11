"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ExternalLink,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { toast } from "sonner";
import RequestState from "@/components/influencehub/RequestState";
import {
  addInfluencerRateAction,
  addInfluencerRateSampleAction,
  deleteInfluencerRateAction,
  getInfluencerRateSamplesAction,
  updateInfluencerRateAction,
  type InfluencerRateDto,
  type RateCardSampleDto,
} from "@/actions/influencer-actions";

type EditableRate = {
  id?: string;
  platforms: string[];
  serviceType: string;
  basePriceInr: string;
  deliveryDays: string;
  revisionsIncluded: string;
};

const SERVICE_COMPATIBILITY: Record<string, string[]> = {
  SHORT_VIDEO: ["INSTAGRAM", "YOUTUBE", "FACEBOOK"],
  LONG_VIDEO: ["YOUTUBE", "FACEBOOK"],
  IMAGE_POST: ["INSTAGRAM", "FACEBOOK"],
  STORY_STATUS: ["INSTAGRAM", "FACEBOOK"],
  CAROUSEL: ["INSTAGRAM", "FACEBOOK"],
  LIVE_STREAM: ["INSTAGRAM", "YOUTUBE", "FACEBOOK"],
};

const SERVICE_COLORS: Record<string, { accent: string; bg: string; badge: string }> = {
  SHORT_VIDEO: { accent: "from-blue-500 to-cyan-500", bg: "bg-blue-50/40", badge: "bg-blue-100 text-blue-700" },
  LONG_VIDEO: { accent: "from-purple-500 to-pink-500", bg: "bg-purple-50/40", badge: "bg-purple-100 text-purple-700" },
  IMAGE_POST: { accent: "from-emerald-500 to-teal-500", bg: "bg-emerald-50/40", badge: "bg-emerald-100 text-emerald-700" },
  STORY_STATUS: { accent: "from-orange-500 to-amber-500", bg: "bg-orange-50/40", badge: "bg-orange-100 text-orange-700" },
  CAROUSEL: { accent: "from-red-500 to-rose-500", bg: "bg-red-50/40", badge: "bg-red-100 text-red-700" },
  LIVE_STREAM: { accent: "from-indigo-500 to-violet-500", bg: "bg-indigo-50/40", badge: "bg-indigo-100 text-indigo-700" },
};

function toEditableRate(rate: InfluencerRateDto): EditableRate {
  return {
    id: rate.id,
    platforms: rate.platforms ?? [],
    serviceType: rate.serviceType ?? "",
    basePriceInr: String(rate.basePriceInr ?? ""),
    deliveryDays: rate.deliveryDays ? String(rate.deliveryDays) : "",
    revisionsIncluded: rate.revisionsIncluded
      ? String(rate.revisionsIncluded)
      : "",
  };
}

function isImageSample(sample: RateCardSampleDto) {
  if (sample.mediaType === "IMAGE") return true;
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(sample.mediaUrl);
}

function isVideoSample(sample: RateCardSampleDto) {
  if (sample.mediaType === "VIDEO") return true;
  return /\.(mp4|webm|ogg|mov|m4v)$/i.test(sample.mediaUrl);
}

export default function InfluencerRatesPage() {
  const { dashboard, loading, refresh } = useInfluencerSession();
  const [rates, setRates] = useState<EditableRate[]>([]);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [editingRateIndex, setEditingRateIndex] = useState<number | null>(null);
  const [rateDraft, setRateDraft] = useState<EditableRate>({
    platforms: [],
    serviceType: "",
    basePriceInr: "",
    deliveryDays: "",
    revisionsIncluded: "",
  });
  const [isSubmittingRate, setIsSubmittingRate] = useState(false);
  const [deletingRateId, setDeletingRateId] = useState<string | null>(null);
  const [samplesByRateId, setSamplesByRateId] = useState<
    Record<string, RateCardSampleDto[]>
  >({});
  const [sampleTitleByRateId, setSampleTitleByRateId] = useState<
    Record<string, string>
  >({});
  const [sampleDescriptionByRateId, setSampleDescriptionByRateId] = useState<
    Record<string, string>
  >({});
  const [sampleFileByRateId, setSampleFileByRateId] = useState<
    Record<string, File | null>
  >({});
  const [submittingMediaRateId, setSubmittingMediaRateId] = useState<
    string | null
  >(null);
  const [mediaManageModalRateId, setMediaManageModalRateId] = useState<
    string | null
  >(null);
  const [mediaViewModalRateId, setMediaViewModalRateId] = useState<
    string | null
  >(null);
  const [mediaCarouselIndex, setMediaCarouselIndex] = useState(0);

  const loadSamplesForRate = async (rateId: string) => {
    const payload = await getInfluencerRateSamplesAction(rateId);
    setSamplesByRateId((prev) => ({
      ...prev,
      [rateId]: payload.samples ?? [],
    }));
  };

  const initializedRef = useRef(false);

  useEffect(() => {
    if (!dashboard || initializedRef.current) return;
    
    const nextRates = dashboard.rates?.length
      ? dashboard.rates.map(toEditableRate)
      : [];
    setRates(nextRates);
    
    void (async () => {
      const existing = nextRates.filter((r) => Boolean(r.id));
      if (existing.length === 0) {
        setSamplesByRateId({});
        return;
      }
      await Promise.all(
        existing.map(async (rate) => {
          if (!rate.id) return;
          try {
            await loadSamplesForRate(rate.id);
          } catch {
            // Per-card sample fetch failures are non-blocking.
          }
        }),
      );
    })();
    
    initializedRef.current = true;
  }, [dashboard]);

  if (loading || !dashboard) {
    return <RequestState loading={loading} error={null} loadingLabel="Loading rate card…" />;
  }

  const openCreateModal = () => {
    setEditingRateIndex(null);
    setRateDraft({
      platforms: [],
      serviceType: "",
      basePriceInr: "",
      deliveryDays: "",
      revisionsIncluded: "",
    });
    setRateModalOpen(true);
  };

  const openEditModal = (index: number) => {
    setEditingRateIndex(index);
    setRateDraft({ ...rates[index] });
    setRateModalOpen(true);
  };

  const submitRateModal = async () => {
    const parsedPrice = Number.parseInt(rateDraft.basePriceInr || "0", 10);
    const parsedDelivery = Number.parseInt(rateDraft.deliveryDays || "0", 10);
    const parsedRevisions = Number.parseInt(
      rateDraft.revisionsIncluded || "0",
      10,
    );

    if (rateDraft.platforms.length === 0 || !rateDraft.serviceType || parsedPrice <= 0) {
      toast.error("Platforms, service type and valid base price are required.");
      return;
    }

    setIsSubmittingRate(true);
    try {
      const payloadBody = {
        platforms: rateDraft.platforms,
        serviceType: rateDraft.serviceType,
        basePriceInr: parsedPrice,
        ...(Number.isInteger(parsedDelivery) && parsedDelivery > 0
          ? { deliveryDays: parsedDelivery }
          : {}),
        ...(Number.isInteger(parsedRevisions) && parsedRevisions >= 0
          ? { revisionsIncluded: parsedRevisions }
          : {}),
      };
      const currentEditingRate =
        editingRateIndex !== null ? rates[editingRateIndex] : null;
      const payload = currentEditingRate?.id
        ? await updateInfluencerRateAction(currentEditingRate.id, payloadBody)
        : await addInfluencerRateAction(payloadBody);

      const nextRates = (payload.rates ?? []).map(toEditableRate);
      setRates(nextRates);
      const nextRateIds = new Set(
        nextRates.map((rate) => rate.id).filter(Boolean),
      );
      setSamplesByRateId((prev) =>
        Object.fromEntries(
          Object.entries(prev).filter(([rateId]) => nextRateIds.has(rateId)),
        ),
      );
      await Promise.all(
        nextRates.map(async (rate) => {
          if (!rate.id) return;
          try {
            await loadSamplesForRate(rate.id);
          } catch {
            // Non-blocking on card sample refresh.
          }
        }),
      );
      await refresh();
      setRateModalOpen(false);
      setEditingRateIndex(null);
      toast.success(currentEditingRate?.id ? "Rate updated." : "Rate created.");
    } catch (e) {
      toast.error(
        e instanceof Error
          ? e.message
          : "Could not save rate. Please check your inputs.",
      );
    } finally {
      setIsSubmittingRate(false);
    }
  };

  const deleteRate = async (rate: EditableRate) => {
    if (!rate.id) {
      setRates((prev) => prev.filter((r) => r !== rate));
      return;
    }
    setDeletingRateId(rate.id);
    try {
      const payload = await deleteInfluencerRateAction(rate.id);
      const nextRates = (payload.rates ?? []).map(toEditableRate);
      setRates(nextRates);
      setSamplesByRateId((prev) => {
        const next = { ...prev };
        delete next[rate.id!];
        return next;
      });
      await refresh();
      toast.success("Rate removed.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete rate.");
    } finally {
      setDeletingRateId(null);
    }
  };

  const submitMediaSample = async (rateId: string) => {
    const file = sampleFileByRateId[rateId];
    if (!file) {
      toast.error("Upload a file to add a media sample.");
      return;
    }

    setSubmittingMediaRateId(rateId);
    try {
      const formData = new FormData();
      formData.set("file", file);
      if (sampleTitleByRateId[rateId]?.trim()) {
        formData.set("title", sampleTitleByRateId[rateId].trim());
      }
      if (sampleDescriptionByRateId[rateId]?.trim()) {
        formData.set("description", sampleDescriptionByRateId[rateId].trim());
      }
      await addInfluencerRateSampleAction(rateId, formData);

      await loadSamplesForRate(rateId);
      setSampleFileByRateId((prev) => ({ ...prev, [rateId]: null }));
      setSampleTitleByRateId((prev) => ({ ...prev, [rateId]: "" }));
      setSampleDescriptionByRateId((prev) => ({ ...prev, [rateId]: "" }));
      toast.success("Media sample added.");
      setMediaManageModalRateId(null);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Failed to add media sample.",
      );
    } finally {
      setSubmittingMediaRateId(null);
    }
  };

  const openManageMediaModal = (rateId: string) => {
    setMediaManageModalRateId(rateId);
  };

  const openViewMediaModal = (rateId: string, initialIndex = 0) => {
    setMediaViewModalRateId(rateId);
    setMediaCarouselIndex(initialIndex);
  };

  const activeViewSamples = mediaViewModalRateId
    ? (samplesByRateId[mediaViewModalRateId] ?? [])
    : [];
  const activeCarouselSample = activeViewSamples[mediaCarouselIndex] ?? null;

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        {/* ── Page header ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10" />
          <div className="space-y-3">
            <h1 className="text-2xl font-bold tracking-tight">
              Service Packages
            </h1>
            <p className="text-base text-muted-foreground">
              Set clear pricing and delivery expectations for brands.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="rounded-full shadow-sm hover:border-primary/40 hover:bg-primary/5 transition-all"
              onClick={openCreateModal}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Package
            </Button>
          </div>
        </div>

        {/* ── Cards grid ── */}
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {rates.map((rate, index) => {
            const colors = SERVICE_COLORS[rate.serviceType] || SERVICE_COLORS.SHORT_VIDEO;
            return (
            <div
              key={index}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 ${colors.bg} shadow-sm transition-all duration-200 hover:shadow-lg hover:border-primary/25`}
            >
              {/* Top accent bar */}
              <div className={`h-1.5 w-full bg-gradient-to-r ${colors.accent}`} />

              {/* Card header */}
              <div className="flex items-center gap-3 px-6 pt-5 pb-4 border-b border-border/40">
                <span className="shrink-0 w-7 h-7 rounded-lg bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {index + 1}
                </span>
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-bold truncate">
                    {rate.serviceType.replace("_", " ")}
                  </p>
                  <div className="flex gap-1 mt-0.5">
                    {rate.platforms.map((p) => (
                      <span key={p} className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${colors.badge} border-opacity-40`}>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 h-8 w-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                  onClick={() => openEditModal(index)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 h-8 w-8 rounded-xl text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-all"
                  disabled={deletingRateId === rate.id}
                  onClick={() => void deleteRate(rate)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Card body */}
              <div className="flex flex-col gap-5 px-6 py-5">
                {/* Content type */}
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Service Bundle
                  </Label>
                  <div className="rounded-xl min-h-[90px] bg-muted/20 border border-border/40 p-3 flex flex-col gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {rate.serviceType.replace("_", " ")}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {rate.platforms.map(p => (
                        <span key={p} className="px-2 py-0.5 rounded-full bg-background border border-border text-[10px] font-bold">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Base price */}
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Base price (INR)
                  </Label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary font-bold text-sm select-none">
                      ₹
                    </span>
                    <p className="rounded-xl h-11 pl-8 bg-muted/20 border border-border/40 font-bold text-sm flex items-center">
                      {rate.basePriceInr || "-"}
                    </p>
                  </div>
                </div>

                {/* Delivery + Revisions */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Delivery
                    </Label>
                    <div className="relative">
                      <p className="rounded-xl h-11 bg-muted/20 border border-border/40 pr-12 font-semibold text-sm flex items-center px-3">
                        {rate.deliveryDays || "-"}
                      </p>
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold tracking-widest text-muted-foreground select-none">
                        DAYS
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Revisions
                    </Label>
                    <p className="rounded-xl h-11 bg-muted/20 border border-border/40 font-semibold text-sm flex items-center px-3">
                      {rate.revisionsIncluded || "-"}
                    </p>
                  </div>
                </div>

                {/* Live stat pills — appear once values are typed */}
                {(rate.basePriceInr ||
                  rate.deliveryDays ||
                  rate.revisionsIncluded) && (
                  <div className="flex flex-wrap gap-2">
                    {rate.basePriceInr && (
                      <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
                        ₹{Number(rate.basePriceInr).toLocaleString("en-IN")}
                      </span>
                    )}
                    {rate.deliveryDays && (
                      <span className="inline-flex items-center rounded-full bg-muted/60 border border-border/40 px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                        {rate.deliveryDays}d delivery
                      </span>
                    )}
                    {rate.revisionsIncluded && (
                      <span className="inline-flex items-center rounded-full bg-muted/60 border border-border/40 px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                        {rate.revisionsIncluded} revision
                        {Number(rate.revisionsIncluded) !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                )}

                {/* ── Media samples ── */}
                {rate.id ? (
                  <div className="space-y-4 rounded-xl border border-border/40 bg-muted/10 p-4 mt-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Media samples
                      </p>
                      <span className="text-[10px] text-muted-foreground/50">
                        {(samplesByRateId[rate.id] ?? []).length} added
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        className="h-9 rounded-lg text-xs font-semibold"
                        onClick={() => openManageMediaModal(rate.id!)}
                      >
                        Add media
                      </Button>
                      <Button
                        variant="secondary"
                        className="h-9 rounded-lg text-xs font-semibold"
                        disabled={(samplesByRateId[rate.id] ?? []).length === 0}
                        onClick={() => openViewMediaModal(rate.id!)}
                      >
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        View samples
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground/60 italic">
                    Publish rate card first to attach media samples.
                  </p>
                )}
              </div>
            </div>
            );
          })}

          {rates.length === 0 && (
            <div className="rounded-[3rem] border-2 border-dashed border-border/50 bg-muted/10 p-20 text-center shadow-inner md:col-span-2 xl:col-span-3">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-card shadow-lg mb-6">
                <Plus className="h-10 w-10 text-muted-foreground/40" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight">
                No packages defined
              </h3>
              <p className="mt-2 text-muted-foreground max-w-sm mx-auto">
                Click Add Package to start building your rate card. Clear
                pricing helps brands decide faster.
              </p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={rateModalOpen} onOpenChange={setRateModalOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingRateIndex !== null ? "Edit Package" : "Create Package"}
            </DialogTitle>
            <DialogDescription>
              Fill package details and publish. Existing media samples stay
              linked when editing.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-1">
            <div className="space-y-2">
              <Label>Select Platforms</Label>
              <div className="flex flex-wrap gap-2">
                {["INSTAGRAM", "FACEBOOK", "YOUTUBE"].map((p) => {
                  const isSelected = rateDraft.platforms.includes(p);
                  const isCompatible = !rateDraft.serviceType || (SERVICE_COMPATIBILITY[rateDraft.serviceType]?.includes(p) ?? true);
                  
                  return (
                    <Button
                      key={p}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      disabled={!isCompatible}
                      className={`rounded-full px-4 h-9 text-xs font-bold transition-all ${!isCompatible ? 'opacity-30' : ''}`}
                      onClick={() => {
                        setRateDraft((prev) => ({
                          ...prev,
                          platforms: isSelected
                            ? prev.platforms.filter((x) => x !== p)
                            : [...prev.platforms, p],
                        }));
                      }}
                    >
                      {p}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Service Type</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={rateDraft.serviceType}
                onChange={(e) => {
                  const newServiceType = e.target.value;
                  setRateDraft((prev) => {
                    const compatiblePlatforms = SERVICE_COMPATIBILITY[newServiceType] ?? [];
                    return {
                      ...prev,
                      serviceType: newServiceType,
                      platforms: prev.platforms.filter(p => compatiblePlatforms.includes(p))
                    };
                  });
                }}
              >
                <option value="">Select a service...</option>
                <option value="SHORT_VIDEO">Short Video (Reels/Shorts)</option>
                <option value="LONG_VIDEO">Long Video</option>
                <option value="IMAGE_POST">Image Post</option>
                <option value="STORY_STATUS">Story / Status</option>
                <option value="CAROUSEL">Carousel Post</option>
                <option value="LIVE_STREAM">Live Stream</option>
              </select>
              {rateDraft.serviceType && (
                <p className="text-[10px] text-muted-foreground mt-1 px-1">
                  Available on: {SERVICE_COMPATIBILITY[rateDraft.serviceType]?.join(", ")}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="space-y-1.5">
                <Label>Base price (INR)</Label>
                <Input
                  type="number"
                  value={rateDraft.basePriceInr}
                  onChange={(e) =>
                    setRateDraft((prev) => ({
                      ...prev,
                      basePriceInr: e.target.value,
                    }))
                  }
                  placeholder="15000"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Delivery (days)</Label>
                <Input
                  type="number"
                  value={rateDraft.deliveryDays}
                  onChange={(e) =>
                    setRateDraft((prev) => ({
                      ...prev,
                      deliveryDays: e.target.value,
                    }))
                  }
                  placeholder="5"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Revisions included</Label>
              <Input
                type="number"
                value={rateDraft.revisionsIncluded}
                onChange={(e) =>
                  setRateDraft((prev) => ({
                    ...prev,
                    revisionsIncluded: e.target.value,
                  }))
                }
                placeholder="2"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRateModalOpen(false)}
              disabled={isSubmittingRate}
            >
              Cancel
            </Button>
            <Button
              onClick={() => void submitRateModal()}
              disabled={isSubmittingRate}
            >
              {isSubmittingRate ? "Publishing..." : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(mediaManageModalRateId)}
        onOpenChange={(open) => {
          if (!open) setMediaManageModalRateId(null);
        }}
      >
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Media Samples</DialogTitle>
            <DialogDescription>
              Add new media samples for this package.
            </DialogDescription>
          </DialogHeader>

          {mediaManageModalRateId ? (
            <div className="space-y-4">
              <div className="grid gap-2 rounded-lg border border-border/30 bg-background/50 p-3">
                <Input
                  className="h-9 rounded-lg text-sm"
                  value={sampleTitleByRateId[mediaManageModalRateId] ?? ""}
                  onChange={(e) =>
                    setSampleTitleByRateId((prev) => ({
                      ...prev,
                      [mediaManageModalRateId]: e.target.value,
                    }))
                  }
                  placeholder="Sample title (optional)"
                />
                <Textarea
                  className="min-h-[64px] rounded-lg resize-none text-sm"
                  value={
                    sampleDescriptionByRateId[mediaManageModalRateId] ?? ""
                  }
                  onChange={(e) =>
                    setSampleDescriptionByRateId((prev) => ({
                      ...prev,
                      [mediaManageModalRateId]: e.target.value,
                    }))
                  }
                  placeholder="Sample description (optional)"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center justify-center gap-2 h-10 w-full rounded-lg border border-dashed border-border/50 bg-background/50 cursor-pointer text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setSampleFileByRateId((prev) => ({
                        ...prev,
                        [mediaManageModalRateId]: file ?? null,
                      }));
                    }}
                  />
                  <UploadCloud className="h-3.5 w-3.5" />
                  {sampleFileByRateId[mediaManageModalRateId]
                    ? `Selected: ${sampleFileByRateId[mediaManageModalRateId]?.name}`
                    : "Choose file"}
                </label>

                <Button
                  size="sm"
                  variant="secondary"
                  className="h-9 rounded-lg text-xs font-semibold px-3"
                  disabled={submittingMediaRateId === mediaManageModalRateId}
                  onClick={() => void submitMediaSample(mediaManageModalRateId)}
                >
                  {submittingMediaRateId === mediaManageModalRateId
                    ? "Adding..."
                    : "Add media"}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(mediaViewModalRateId)}
        onOpenChange={(open) => {
          if (!open) {
            setMediaViewModalRateId(null);
            setMediaCarouselIndex(0);
          }
        }}
      >
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Media Samples</DialogTitle>
            <DialogDescription>
              Detailed carousel view of all media added for this package.
            </DialogDescription>
          </DialogHeader>

          {activeCarouselSample ? (
            <div className="space-y-4">
              <div className="relative rounded-xl border border-border/50 bg-muted/20 overflow-hidden">
                {isVideoSample(activeCarouselSample) ? (
                  <video
                    src={activeCarouselSample.mediaUrl}
                    controls
                    className="h-[360px] w-full bg-black object-contain"
                    preload="metadata"
                  />
                ) : isImageSample(activeCarouselSample) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeCarouselSample.mediaUrl}
                    alt={activeCarouselSample.title || "Rate sample"}
                    className="h-[360px] w-full object-contain"
                  />
                ) : (
                  <div className="flex h-[360px] w-full flex-col items-center justify-center gap-3">
                    {activeCarouselSample.mediaType === "DOC" ? (
                      <FileText className="h-10 w-10 text-muted-foreground" />
                    ) : (
                      <ExternalLink className="h-10 w-10 text-muted-foreground" />
                    )}
                    <p className="text-sm text-muted-foreground">
                      Preview unavailable for this media type.
                    </p>
                  </div>
                )}

                {activeViewSamples.length > 1 && (
                  <>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                      onClick={() =>
                        setMediaCarouselIndex((prev) =>
                          prev === 0 ? activeViewSamples.length - 1 : prev - 1,
                        )
                      }
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      onClick={() =>
                        setMediaCarouselIndex((prev) =>
                          prev === activeViewSamples.length - 1 ? 0 : prev + 1,
                        )
                      }
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>

              <div className="rounded-xl border border-border/40 p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">
                    {activeCarouselSample.title || "Untitled sample"}
                  </p>
                  <span className="text-xs rounded-full bg-primary/10 px-2.5 py-1 text-primary font-semibold">
                    {activeCarouselSample.mediaType}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {activeCarouselSample.description ||
                    "No description provided."}
                </p>
                <a
                  href={activeCarouselSample.mediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center text-sm font-semibold text-primary underline underline-offset-2"
                >
                  Open original media
                  <ExternalLink className="ml-1 h-4 w-4" />
                </a>
              </div>

              {activeViewSamples.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {activeViewSamples.map((sample, idx) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setMediaCarouselIndex(idx)}
                      className={`h-16 rounded-lg overflow-hidden border ${
                        idx === mediaCarouselIndex
                          ? "border-primary"
                          : "border-border/40"
                      }`}
                    >
                      {isImageSample(sample) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sample.mediaUrl}
                          alt={sample.title || "Thumbnail"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-muted/30 text-[10px] text-muted-foreground font-semibold">
                          {sample.mediaType}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border/40 bg-muted/10 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                No media samples found.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
