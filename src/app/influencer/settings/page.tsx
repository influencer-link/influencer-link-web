"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, Bell, Loader2 } from "lucide-react";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { clearAuthToken } from "@/lib/auth";
import {
  changeInfluencerPasswordAction,
  deactivateInfluencerAccountAction,
  getInfluencerPreferencesAction,
  updateInfluencerPreferencesAction,
  type InfluencerPreferences,
} from "@/actions/influencer-actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function InfluencerSettingsPage() {
  const { dashboard, loading, refresh } = useInfluencerSession();
  const router = useRouter();
  const email = dashboard?.user.email ?? "";
  const [preferences, setPreferences] = useState<InfluencerPreferences>({
    showInSearch: true,
    smsAlerts: false,
    hideBasePriceFromNonVerifiedBrands: false,
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await getInfluencerPreferencesAction();
        setPreferences(data.preferences);
      } catch {
        // Keep defaults silently if API fails.
      }
    })();
  }, []);

  const savePreferences = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await updateInfluencerPreferencesAction(preferences);
      setSuccess("Settings updated.");
      toast.success("Settings updated.");
      await refresh();
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to save settings.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const submitPasswordChange = async () => {
    setIsChangingPassword(true);
    setError(null);
    setSuccess(null);
    try {
      await changeInfluencerPasswordAction({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setSuccess("Password changed successfully.");
      toast.success("Password changed successfully.");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to change password.";
      setError(message);
      toast.error(message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const deactivateAccount = async () => {
    const proceed = window.confirm(
      "This will deactivate your account and revoke social connections. Continue?",
    );
    if (!proceed) return;
    setIsDeactivating(true);
    setError(null);
    try {
      await deactivateInfluencerAccountAction();
      toast.success("Account deactivated.");
      clearAuthToken("influencer");
      router.push("/auth/influencer/login");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to deactivate account.";
      setError(message);
      toast.error(message);
      setIsDeactivating(false);
    }
  };

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        <div className="relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Settings</h1>
          <p className="text-base text-muted-foreground">
            Manage your creator account and privacy
          </p>
        </div>

        {loading && !dashboard && (
          <div className="flex justify-center flex-col items-center py-12 space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">Loading your profile settings...</p>
          </div>
        )}

        {success && (
          <div className="rounded-2xl bg-emerald-500/10 text-emerald-500 p-5 font-bold border border-emerald-500/20 shadow-sm animate-in fade-in zoom-in duration-300">
            {success}
          </div>
        )}
        {error && (
          <div className="rounded-2xl bg-destructive/10 text-destructive p-5 font-bold border border-destructive/20 shadow-sm animate-in fade-in zoom-in duration-300">
            {error}
          </div>
        )}

        <div className="space-y-8">
          <section className="rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur-md transition-all hover:border-primary/30">
            <div className="flex items-center gap-4 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">Account security</h2>
                <p className="text-sm text-muted-foreground">Secure your account with a strong password.</p>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Email address</Label>
                <Input
                  value={email}
                  readOnly
                  className="rounded-xl h-12 bg-muted/40 border-border/50 text-base shadow-inner cursor-not-allowed opacity-70"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Current password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    placeholder="Enter current password"
                    className="rounded-xl h-12 bg-background/50 border-border/50 shadow-inner"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">New password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="At least 8 characters"
                    className="rounded-xl h-12 bg-background/50 border-border/50 shadow-inner"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Button
              className="mt-8 rounded-xl px-8 h-12 font-bold shadow-lg transition-all hover:-translate-y-0.5"
              onClick={() => void submitPasswordChange()}
              disabled={isChangingPassword || !currentPassword || newPassword.length < 8}
            >
              {isChangingPassword ? "Updating..." : "Update security"}
            </Button>
          </section>

          <section className="rounded-[2.5rem] border border-border/50 bg-card/60 p-8 shadow-sm backdrop-blur-md transition-all hover:border-primary/30">
            <div className="flex items-center gap-4 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Bell className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">Preferences</h2>
                <p className="text-sm text-muted-foreground">Manage notifications and search visibility.</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  key: "showInSearch" as const,
                  label: "Show my profile in brand searches",
                },
                {
                  key: "smsAlerts" as const,
                  label: "Receive SMS alerts for urgent deals",
                },
                {
                  key: "hideBasePriceFromNonVerifiedBrands" as const,
                  label: "Hide my base price from non-verified brands",
                },
              ].map(({ key, label }) => (
                <label key={key} className="group flex items-center justify-between p-5 rounded-2xl border border-border/40 bg-background/30 transition-all hover:bg-background/50 cursor-pointer">
                  <span className="text-sm font-bold tracking-tight text-foreground/80 group-hover:text-foreground">{label}</span>
                  <div className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={preferences[key]}
                      onChange={(e) =>
                        setPreferences((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                    />
                    <div className="w-11 h-6 bg-muted rounded-full peer peer-checked:bg-primary transition-colors duration-200"></div>
                    <div className="absolute left-[2px] top-[2px] bg-white w-5 h-5 rounded-full transition-transform duration-200 peer-checked:translate-x-5"></div>
                  </div>
                </label>
              ))}
            </div>

            <Button
              className="mt-8 rounded-xl px-8 h-12 font-bold shadow-lg transition-all hover:-translate-y-0.5"
              onClick={() => void savePreferences()}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save preferences"
              )}
            </Button>
          </section>

          <section className="rounded-[2.5rem] border border-destructive/20 bg-destructive/5 p-8 backdrop-blur-sm transition-all hover:border-destructive/40">
            <h2 className="text-xl font-bold text-destructive tracking-tight">Danger zone</h2>
            <p className="text-sm font-medium text-muted-foreground mt-2 max-w-xl">
              Deactivating your account is permanent. It will revoke all social tokens and immediately sign you out. This action cannot be undone.
            </p>
            <Button
              variant="destructive"
              className="mt-6 rounded-xl h-12 px-8 font-bold shadow-lg transition-all hover:-translate-y-0.5"
              onClick={() => void deactivateAccount()}
              disabled={isDeactivating}
            >
              {isDeactivating ? "Deactivating..." : "Deactivate account"}
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
