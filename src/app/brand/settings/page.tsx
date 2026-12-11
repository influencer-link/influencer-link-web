"use client";

import { useEffect, useRef, useState } from "react";
import RequestState from "@/components/influencehub/RequestState";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { User, Wallet, Camera, Loader2 } from "lucide-react";
import {
  changeBrandPasswordAction,
  getBrandPaymentMethodsAction,
  getBrandSessionAction,
  patchBrandProfileAction,
  uploadBrandAvatarAction,
} from "@/actions/brand-actions";
import { toast } from "sonner";

export default function BrandSettingsPage() {
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<
    Array<{ id: string; type: string; label: string; last4?: string }>
  >([]);
  const [error, setError] = useState<string | null>(null);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const session = await getBrandSessionAction();
      setCompanyName(session.brand?.name ?? "");
      setIndustry(session.brand?.industry ?? "");
      setWebsite(session.brand?.website ?? "");
      setBio(session.brand?.bio ?? "");
      if (session.brand?.avatarUrl) {
        setAvatarPreview(session.brand.avatarUrl);
      }
      const pay = await getBrandPaymentMethodsAction();
      setPaymentMethods(pay.paymentMethods ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview(objectUrl);
    setIsUploadingAvatar(true);
    try {
      const result = await uploadBrandAvatarAction(file);
      setAvatarPreview(result.avatarUrl);
      toast.success("Brand logo updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
      setAvatarPreview(null);
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const patch: Parameters<typeof patchBrandProfileAction>[0] = {};
      if (companyName.trim()) patch.companyName = companyName.trim();
      if (industry.trim()) patch.industry = industry.trim();
      if (website.trim()) patch.website = website.trim();
      if (bio.trim()) patch.bio = bio.trim();
      if (Object.keys(patch).length === 0) {
        toast.message("No profile changes to save.");
        setSaving(false);
        return;
      }
      await patchBrandProfileAction(patch);
      toast.success("Profile saved.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const changePw = async () => {
    if (newPw.length < 8) {
      toast.error("New password min 8 chars.");
      return;
    }
    try {
      await changeBrandPasswordAction({
        currentPassword: curPw,
        newPassword: newPw,
      });
      toast.success("Password updated.");
      setCurPw("");
      setNewPw("");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not update password.",
      );
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Brand profile and account
        </p>
      </div>

      <RequestState
        loading={loading}
        error={error}
        onRetry={() => void load()}
        loadingLabel="Loading settings..."
      />

      {!loading && !error ? (
        <>
          {/* Brand Logo */}
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-6 flex items-center gap-3">
              <Camera className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Brand logo</h2>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative shrink-0 group">
                <div className="h-24 w-24 rounded-2xl overflow-hidden bg-muted border border-border">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Brand logo" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full gradient-brand flex items-center justify-center">
                      <span className="text-white font-bold text-2xl">
                        {companyName[0]?.toUpperCase() ?? "B"}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"
                >
                  {isUploadingAvatar ? (
                    <Loader2 className="h-5 w-5 text-white animate-spin" />
                  ) : (
                    <Camera className="h-5 w-5 text-white" />
                  )}
                </button>
              </div>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  disabled={isUploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  {isUploadingAvatar ? (
                    <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Uploading...</>
                  ) : (
                    <><Camera className="h-4 w-4 mr-2" /> Upload logo</>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground mt-2">JPG, PNG, or WebP. Max 25MB.</p>
              </div>
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleAvatarFile(e)}
            />
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-6 flex items-center gap-3">
              <User className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Brand profile</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Company name</Label>
                <Input
                  className="rounded-xl"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Industry</Label>
                <Input
                  className="rounded-xl"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Website</Label>
                <Input
                  className="rounded-xl"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Bio</Label>
                <Input
                  className="rounded-xl"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
            </div>
            <Button
              className="mt-6 rounded-xl gradient-brand text-white"
              disabled={saving}
              onClick={() => void saveProfile()}
            >
              {saving ? "Saving…" : "Save"}
            </Button>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 font-semibold">Password</h2>
            <div className="grid gap-3 sm:max-w-md">
              <Input
                type="password"
                className="rounded-xl"
                placeholder="Current password"
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
              />
              <Input
                type="password"
                className="rounded-xl"
                placeholder="New password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => void changePw()}
              >
                Update password
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-3">
              <Wallet className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Payment methods (demo)</h2>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              Backend returns static demo billing methods — no keys required.
            </p>
            {paymentMethods.length ? (
              <div className="space-y-2">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-muted/20 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{method.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {method.type}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {method.last4 ? `•••• ${method.last4}` : "No last4"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No payment methods available.
              </p>
            )}
          </section>

          <Separator />
        </>
      ) : null}
    </div>
  );
}
