"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateProfileDetailsAction } from "@/actions/influencer-actions";

// --- CONSTANTS & TYPES ---

const CATEGORY_OPTIONS = [
  "Lifestyle",
  "Fashion",
  "Beauty",
  "Tech",
  "Food",
  "Travel",
  "Fitness",
  "Gaming",
  "Finance",
  "Education",
];

function ProfileSettingsSection({
  profile,
  refresh,
}: {
  profile: any;
  refresh: () => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [primaryLanguage, setPrimaryLanguage] = useState("");
  const [additionalLanguages, setAdditionalLanguages] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaveStatus, setProfileSaveStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  // Sync state if profile data changes from upstream
  useEffect(() => {
    setDisplayName(profile.displayName ?? "");
    setUsername(profile.username ?? "");
    setBio(profile.bio ?? "");
    setLocation(profile.location ?? "");
    setCountry(profile.country ?? "");
    setPrimaryLanguage(profile.primaryLanguage ?? "");
    setAdditionalLanguages((profile.additionalLanguages ?? []).join(", "));
    setCategories(profile.categories ?? []);
  }, [profile]);

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    setProfileSaveStatus("idle");
    try {
      await updateProfileDetailsAction({
        displayName: displayName.trim(),
        username: username.trim().replace(/^@+/, ""),
        ...(bio.trim() && { bio: bio.trim() }),
        ...(location.trim() && { location: location.trim() }),
        ...(country.trim() && { country: country.trim() }),
        categories,
        niches: profile.niches ?? [],
        ...(primaryLanguage.trim() && {
          primaryLanguage: primaryLanguage.trim(),
        }),
        additionalLanguages: additionalLanguages
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
      });
      await refresh();
      setProfileSaveStatus("success");
      toast.success("Profile details updated.");
      setTimeout(() => setProfileSaveStatus("idle"), 3000);
    } catch (e) {
      setProfileSaveStatus("error");
      toast.error(
        e instanceof Error ? e.message : "Failed to update profile details.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-[2.5rem] border border-border/60 bg-card/60 p-8 shadow-sm backdrop-blur-md transition-colors hover:border-primary/30 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-4">
              Basic Details
            </h2>
          </div>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Display name
              </Label>
              <Input
                className="rounded-xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Aisha Kapoor"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Username
              </Label>
              <Input
                className="rounded-xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/^@+/, ""))}
                placeholder="without @"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Bio
              </Label>
              <Textarea
                className="rounded-xl min-h-[120px] bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner resize-none"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell brands what you create and who your audience is."
              />
            </div>
          </div>
        </div>

        <div className="rounded-[2.5rem] border border-border/60 bg-card/60 p-8 shadow-sm backdrop-blur-md transition-colors hover:border-primary/30 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-4">
              Location & Demographics
            </h2>
          </div>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Location
              </Label>
              <Input
                className="rounded-xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or region"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Country
              </Label>
              <Input
                className="rounded-xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Primary language
              </Label>
              <Input
                className="rounded-xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner"
                value={primaryLanguage}
                onChange={(e) => setPrimaryLanguage(e.target.value)}
                placeholder="English"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                Additional languages
              </Label>
              <Input
                className="rounded-xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary/50 text-base shadow-inner"
                value={additionalLanguages}
                onChange={(e) => setAdditionalLanguages(e.target.value)}
                placeholder="Hindi, Spanish"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[2.5rem] border border-border/60 bg-card/60 p-8 shadow-sm backdrop-blur-md transition-colors hover:border-primary/30">
        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight mb-1">Categories</h2>
          <p className="text-sm text-muted-foreground">
            Pick all niches that represent your content.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {CATEGORY_OPTIONS.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() =>
                setCategories((prev) =>
                  prev.includes(category)
                    ? prev.filter((c) => c !== category)
                    : [...prev, category],
                )
              }
              className={`px-5 py-2.5 rounded-full text-sm font-bold border transition-transform hover:scale-[1.02] active:scale-95 shadow-sm ${
                categories.includes(category)
                  ? "ih-pill-active border-transparent"
                  : "bg-muted/30 border-border/60 text-muted-foreground hover:bg-muted/50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/40 pt-8">
          <div className="flex-1">
            {profileSaveStatus === "success" && (
              <p className="text-sm font-bold text-emerald-500 animate-in fade-in slide-in-from-left-2 transition-all">
                ✓ Profile details updated
              </p>
            )}
            {profileSaveStatus === "error" && (
              <p className="text-sm font-bold text-destructive animate-in fade-in slide-in-from-left-2 transition-all">
                ✕ Failed to update profile
              </p>
            )}
          </div>
          <Button
            type="button"
            className="w-full sm:w-auto rounded-xl font-bold text-sm h-11 px-6 shadow-md transition-all hover:-translate-y-0.5"
            onClick={handleSaveProfile}
            disabled={isSavingProfile}
          >
            {isSavingProfile ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              "Update Profile Details"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ProfileSettingsSection;
