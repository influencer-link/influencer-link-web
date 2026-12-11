"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import {
  completeOnboardingAction,
  getInfluencerMeAction,
  saveOnboardingAction,
} from "@/actions/influencer-actions";

const CATEGORY_OPTIONS = ["Lifestyle", "Fashion", "Beauty", "Tech", "Food", "Travel", "Fitness", "Gaming", "Finance", "Education"];

export default function InfluencerOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [checkingGate, setCheckingGate] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [primaryLanguage, setPrimaryLanguage] = useState("");
  const [additionalLanguages, setAdditionalLanguages] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const me = await getInfluencerMeAction();
        setDisplayName(me.profile?.displayName ?? "");
        setUsername(me.profile?.username ?? "");
        setStep(
          me.onboarding?.suggestedWizardStep === 2 || me.onboarding?.onboardingWizardStep >= 2
            ? 2
            : 1,
        );
        if (me.onboarding?.canAccessDashboard) return router.push("/influencer/dashboard");
      } finally {
        setCheckingGate(false);
      }
    })();
  }, [router]);

  const progress = useMemo(() => (step === 1 ? 50 : 90), [step]);

  if (checkingGate) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const saveStepOne = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveOnboardingAction({
        wizardStep: 1,
        profileBasics: {
          displayName: displayName.trim(),
          username: username.trim().replace(/^@/, ""),
          ...(bio.trim() ? { bio: bio.trim() } : {}),
          ...(location.trim() ? { location: location.trim() } : {}),
          ...(country.trim() ? { country: country.trim() } : {}),
        },
      });
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save profile basics.");
    } finally {
      setSaving(false);
    }
  };

  const saveStepTwo = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveOnboardingAction({
        wizardStep: 2,
        categories: {
          categories: selectedCategories,
          niches: [],
          ...(primaryLanguage.trim() ? { primaryLanguage: primaryLanguage.trim() } : {}),
          additionalLanguages: additionalLanguages.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      await completeOnboardingAction();
      router.push("/influencer/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save categories.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full space-y-12 pb-20">
        <div className="flex flex-col gap-6 relative">
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
          
          <div className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Step-by-Step Onboarding</h1>
            <p className="text-base text-muted-foreground max-w-2xl">
              Complete the essential details to activate your creator profile and start securing deals.
            </p>
          </div>

          <div className="w-full space-y-3">
             <div className="flex justify-between items-end px-1">
               <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Progress</span>
               <span className="text-sm font-black text-primary">{progress}%</span>
             </div>
             <div className="h-4 rounded-full bg-muted/40 overflow-hidden p-1 shadow-inner border border-border/50">
               <div className="h-full gradient-brand rounded-full transition-all duration-1000 ease-out shadow-sm" style={{ width: `${progress}%` }} />
             </div>
             <p className="text-xs font-bold text-muted-foreground text-right mt-1">Step {step} of 2</p>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-center text-sm font-bold text-destructive animate-in fade-in zoom-in duration-300">
            ⚠️ {error}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/60 bg-card/60 p-8 shadow-xl backdrop-blur-md transition-all hover:border-primary/20">
            <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl"></div>
            
            <div className="mb-8 border-b border-border/40 pb-6">
              <h2 className="text-xl font-bold tracking-tight">Basic Information</h2>
              <p className="text-sm text-muted-foreground mt-1">Let brands know who you are and where you're based.</p>
            </div>

            <div className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Display Name</Label>
                  <Input 
                    className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50" 
                    value={displayName} 
                    onChange={(e) => setDisplayName(e.target.value)} 
                    placeholder="e.g. Aisha Kapoor"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Username</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">@</span>
                    <Input 
                      className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner pl-8 text-base focus-visible:ring-primary/50" 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)} 
                      placeholder="username"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Location</Label>
                  <Input 
                    className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50" 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)} 
                    placeholder="e.g. Mumbai"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Country</Label>
                  <Input 
                    className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50" 
                    value={country} 
                    onChange={(e) => setCountry(e.target.value)} 
                    placeholder="e.g. India"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Short Bio</Label>
                <Textarea 
                  className="rounded-2xl min-h-[140px] bg-background/50 border-border/60 shadow-inner p-4 text-base resize-none focus-visible:ring-primary/50" 
                  value={bio} 
                  onChange={(e) => setBio(e.target.value)} 
                  placeholder="Share your creator story, your niche, and what makes your audience unique."
                />
              </div>

              <div className="pt-4">
                <Button 
                  className="w-full rounded-2xl h-12 font-bold text-base shadow-lg shadow-primary/10 transition-all hover:-translate-y-0.5 active:scale-95" 
                  onClick={() => void saveStepOne()} 
                  disabled={saving}
                >
                  {saving ? (
                    <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Saving basics...</>
                  ) : (
                    "Save & Continue to Categories"
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="group relative overflow-hidden rounded-[2.5rem] border border-border/60 bg-card/60 p-8 shadow-xl backdrop-blur-md transition-all hover:border-primary/20">
            <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-accent/5 blur-3xl"></div>

            <div className="mb-10 border-b border-border/40 pb-6">
              <h2 className="text-xl font-bold tracking-tight">Content & Language</h2>
              <p className="text-sm text-muted-foreground mt-1">Help us match you with the right brand campaigns.</p>
            </div>

            <div className="space-y-12">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground ml-1">Creator Categories</Label>
                  <span className="text-[10px] font-black uppercase text-primary bg-primary/10 px-2 py-0.5 rounded">Pick all that apply</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {CATEGORY_OPTIONS.map((cat) => (
                    <button 
                      key={cat} 
                      type="button" 
                      onClick={() => setSelectedCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat])} 
                      className={`px-6 py-3 rounded-full text-sm font-bold border transition-all hover:scale-105 active:scale-95 shadow-sm 
                        ${selectedCategories.includes(cat) 
                          ? "ih-pill-active border-transparent shadow-primary/20" 
                          : "bg-background/40 border-border/60 text-muted-foreground hover:bg-background/60"
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Primary Language</Label>
                  <Input 
                    className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50" 
                    value={primaryLanguage} 
                    onChange={(e) => setPrimaryLanguage(e.target.value)} 
                    placeholder="e.g. English"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Additional Languages</Label>
                  <Input 
                    className="rounded-xl h-12 bg-background/50 border-border/60 shadow-inner px-4 text-base focus-visible:ring-primary/50" 
                    value={additionalLanguages} 
                    onChange={(e) => setAdditionalLanguages(e.target.value)} 
                    placeholder="e.g. Hindi, Spanish (comma separated)"
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button 
                  className="w-full rounded-2xl h-12 font-bold text-base shadow-lg shadow-primary/10 transition-all hover:-translate-y-0.5 active:scale-95" 
                  onClick={() => void saveStepTwo()} 
                  disabled={saving}
                >
                  {saving ? (
                    <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Finalizing your profile...</>
                  ) : (
                    "Complete Onboarding"
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
