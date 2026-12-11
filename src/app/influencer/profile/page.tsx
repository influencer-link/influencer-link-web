"use client";

import { useRef, useState, useEffect } from "react";
import PortfolioSection from "@/components/influencer/PortfolioSection";
import ProfileSettingsSection from "@/components/influencer/ProfileSettingsSection";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { Camera, ImageIcon, Loader2, Eye, X } from "lucide-react";
import {
  uploadInfluencerAvatarAction,
  uploadInfluencerCoverAction,
} from "@/actions/influencer-actions";
import { toast } from "sonner";
import RequestState from "@/components/influencehub/RequestState";

function ImageViewer({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        src={src}
        alt={alt}
        className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

export default function InfluencerProfilePage() {
  const { dashboard, loading, refresh } = useInfluencerSession();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [viewing, setViewing] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (dashboard?.profile.avatarUrl) setAvatarPreview(dashboard.profile.avatarUrl);
  }, [dashboard?.profile.avatarUrl]);

  useEffect(() => {
    if (dashboard?.profile.coverUrl) setCoverPreview(dashboard.profile.coverUrl);
  }, [dashboard?.profile.coverUrl]);

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    setIsUploadingAvatar(true);
    try {
      const result = await uploadInfluencerAvatarAction(file);
      setAvatarPreview(result.avatarUrl);
      toast.success("Profile picture updated.");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
      setAvatarPreview(dashboard?.profile.avatarUrl ?? null);
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverPreview(URL.createObjectURL(file));
    setIsUploadingCover(true);
    try {
      const result = await uploadInfluencerCoverAction(file);
      setCoverPreview(result.coverUrl);
      toast.success("Cover photo updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
      setCoverPreview(null);
    } finally {
      setIsUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  if (loading || !dashboard) {
    return <RequestState loading={loading} error={null} loadingLabel="Loading profile…" />;
  }

  const initials = (dashboard.profile.displayName ?? dashboard.user.email ?? "?")[0]?.toUpperCase() ?? "?";

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        <div className="relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Profile & Portfolio</h1>
          <p className="text-base text-muted-foreground">
            Manage your public creator story for brand collaborations.
          </p>
        </div>

        {/* Profile photo hero */}
        <div className="rounded-[2.5rem] border border-border/60 bg-card/60 overflow-hidden shadow-sm backdrop-blur-md">
          {/* Cover */}
          <div className="relative h-44 group">
            {coverPreview ? (
              <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full gradient-brand opacity-30 flex items-center justify-center">
                <ImageIcon className="h-8 w-8 text-primary/40" />
              </div>
            )}
            {/* Cover hover overlay */}
            <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
              {isUploadingCover ? (
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="flex items-center gap-2 bg-black/60 text-white text-sm font-bold px-4 py-2 rounded-full hover:bg-black/80 transition-colors"
                  >
                    <Camera className="h-4 w-4" /> Change
                  </button>
                  {coverPreview && (
                    <button
                      type="button"
                      onClick={() => setViewing({ src: coverPreview, alt: "Cover photo" })}
                      className="flex items-center gap-2 bg-black/60 text-white text-sm font-bold px-4 py-2 rounded-full hover:bg-black/80 transition-colors"
                    >
                      <Eye className="h-4 w-4" /> View
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleCoverFile(e)} />

          {/* Avatar overlapping cover bottom */}
          <div className="px-8 pb-6">
            <div className="flex items-end gap-5 -mt-10">
              <div className="relative shrink-0 group">
                <div className="h-20 w-20 rounded-full ring-4 ring-card overflow-hidden bg-muted">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full gradient-brand flex items-center justify-center">
                      <span className="text-white font-bold text-2xl">{initials}</span>
                    </div>
                  )}
                </div>
                {/* Avatar hover overlay */}
                <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                  {isUploadingAvatar ? (
                    <Loader2 className="h-5 w-5 text-white animate-spin" />
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        title="Change photo"
                        className="flex items-center justify-center h-8 w-8 rounded-full hover:bg-white/20 transition-colors text-white"
                      >
                        <Camera className="h-4 w-4" />
                      </button>
                      {avatarPreview && (
                        <button
                          type="button"
                          onClick={() => setViewing({ src: avatarPreview, alt: "Profile picture" })}
                          title="View photo"
                          className="flex items-center justify-center h-8 w-8 rounded-full hover:bg-white/20 transition-colors text-white"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
              <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleAvatarFile(e)} />

              <div className="pb-1">
                <p className="font-bold text-lg leading-tight">
                  {dashboard.profile.displayName ?? "Your Name"}
                </p>
                <p className="text-sm text-muted-foreground">
                  @{dashboard.profile.username ?? "username"}
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Hover cover or avatar · <Camera className="inline h-3 w-3" /> to change · <Eye className="inline h-3 w-3" /> to view · JPG, PNG, WebP · max 25MB
            </p>
          </div>
        </div>

        <ProfileSettingsSection profile={dashboard.profile} refresh={refresh} />

        <PortfolioSection initialPortfolio={dashboard.portfolio} refresh={refresh} />
      </div>

      {viewing && (
        <ImageViewer src={viewing.src} alt={viewing.alt} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}
