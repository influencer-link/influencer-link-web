"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Loader2,
  Sparkles,
  Target,
  Wallet,
  Calendar,
  FileText,
  ChevronRight,
  Lightbulb,
  CheckCircle2,
  Circle,
  TrendingUp,
  Users,
  Rocket,
  Info,
} from "lucide-react";
import Link from "next/link";
import { createBrandCampaignAction } from "@/actions/brand-actions";
import { toast } from "sonner";
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils";

const OBJECTIVE_PRESETS = [
  "Brand Awareness",
  "Product Launch",
  "App Installs",
  "Sales & Conversions",
  "Engagement",
  "Lead Generation",
];

const TIPS = [
  {
    icon: FileText,
    title: "Write a clear brief",
    desc: "Detailed briefs reduce back-and-forth by 40% and attract better proposals.",
  },
  {
    icon: Wallet,
    title: "Set a fair budget",
    desc: "Market-aligned budgets get 3× more quality applications.",
  },
  {
    icon: Calendar,
    title: "Give enough runway",
    desc: "Allow 7–10 days for content creation and revision cycles.",
  },
];

const STEPS = [
  { label: "Details", icon: FileText },
  { label: "Creators", icon: Users },
  { label: "Launch", icon: Rocket },
];

export default function NewCampaignPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [objective, setObjective] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  const handlePreset = (preset: string) => {
    setObjective(preset);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || description.trim().length < 10) {
      toast.error("Title (3+ chars) and brief (10+ chars) are required.");
      return;
    }
    setBusy(true);
    try {
      if (endDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (endDate < today) {
          toast.error("Invalid date.");
          setBusy(false);
          return;
        }
      }
      const min = budgetMin ? parseInt(budgetMin, 10) : undefined;
      const max = budgetMax ? parseInt(budgetMax, 10) : undefined;
      const { campaign } = await createBrandCampaignAction({
        title: title.trim(),
        description: description.trim(),
        ...(objective.trim() ? { objective: objective.trim() } : {}),
        ...(Number.isFinite(min) && (min as number) > 0
          ? { budgetMin: min }
          : {}),
        ...(Number.isFinite(max) && (max as number) > 0
          ? { budgetMax: max }
          : {}),
        ...(endDate ? { endDate: new Date(endDate).toISOString() } : {}),
      });
      toast.success("Campaign created successfully!");
      router.push(`/brand/campaigns/${campaign.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create campaign.",
      );
    } finally {
      setBusy(false);
    }
  };

  const isFormValid =
    title.trim().length >= 3 && description.trim().length >= 10;

  return (
    <div className="min-h-screen py-8 px-4">
      {/* Page entry animation wrapper */}
      <div className="animate-in fade-in slide-in-from-bottom-3 duration-500">
        {/* Back link */}
        <Link
          href="/brand/campaigns"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border group-hover:border-foreground/30 transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
          </span>
          <span className="font-medium">Back to Campaigns</span>
        </Link>

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-muted-foreground mb-3">
            <Sparkles className="h-3 w-3" />
            Campaign Builder
          </div>

          <p className="text-muted-foreground text-base max-w-lg leading-relaxed">
            Set your goals, define the brief, and connect with creators
            who&apos;ll bring your vision to life.
          </p>
        </div>

        <form onSubmit={submit}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
            {/* ── LEFT COLUMN ── */}
            <div className="space-y-5">
              {/* Card: Campaign Details */}
              <SectionCard
                icon={<FileText className="h-4 w-4" />}
                iconColor="text-violet-500"
                iconBg="bg-violet-500/10"
                title="Campaign details"
              >
                {/* Title */}
                <Field label="Campaign title" required>
                  <Input
                    placeholder="e.g. Summer Collection Launch 2025"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-11 rounded-xl bg-background border-border/60 focus-visible:ring-violet-500/30 focus-visible:border-violet-500/60 transition-all text-sm"
                    required
                  />
                </Field>

                {/* Objective */}
                <Field label="Campaign objective">
                  <div className="relative">
                    <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      placeholder="e.g. Brand Awareness, App Installs, Sales"
                      value={objective}
                      onChange={(e) => setObjective(e.target.value)}
                      className="h-11 rounded-xl bg-background border-border/60 focus-visible:ring-violet-500/30 focus-visible:border-violet-500/60 pl-9 text-sm transition-all"
                    />
                  </div>
                  {/* Preset chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {OBJECTIVE_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePreset(p)}
                        className={cn(
                          "text-[11px] px-2.5 py-1 rounded-full border transition-all font-medium",
                          objective === p
                            ? "bg-violet-500/10 border-violet-500/40 text-violet-600 dark:text-violet-400"
                            : "bg-background border-border/50 text-muted-foreground hover:border-border hover:text-foreground",
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </Field>

                {/* Brief */}
                <Field
                  label="Brief & guidelines"
                  required
                  hint="Clear briefs attract better proposals. Include deliverables, tone, and any Do's & Don'ts."
                >
                  <Textarea
                    placeholder="Describe your brand, the content deliverables required, and any specific guidelines for creators…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[160px] rounded-xl bg-background border-border/60 focus-visible:ring-violet-500/30 focus-visible:border-violet-500/60 text-sm resize-none transition-all"
                    required
                  />
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Info className="h-3 w-3" />
                      Minimum 10 characters
                    </span>
                    <span
                      className={cn(
                        "text-[10px] tabular-nums",
                        description.length > 1800
                          ? "text-destructive"
                          : "text-muted-foreground",
                      )}
                    >
                      {description.length} / 2000
                    </span>
                  </div>
                </Field>
              </SectionCard>

              {/* Card: Budget & Timeline */}
              <SectionCard
                icon={<Wallet className="h-4 w-4" />}
                iconColor="text-emerald-500"
                iconBg="bg-emerald-500/10"
                title="Budget & timeline"
              >
                <Field label="Budget range (₹)">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted-foreground ml-0.5">
                        Minimum
                      </span>
                      <Input
                        type="number"
                        placeholder="e.g. 5,000"
                        value={budgetMin}
                        onChange={(e) => setBudgetMin(e.target.value)}
                        className="h-11 rounded-xl bg-background border-border/60 focus-visible:ring-violet-500/30 focus-visible:border-violet-500/60 text-sm transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted-foreground ml-0.5">
                        Maximum
                      </span>
                      <Input
                        type="number"
                        placeholder="e.g. 50,000"
                        value={budgetMax}
                        onChange={(e) => setBudgetMax(e.target.value)}
                        className="h-11 rounded-xl bg-background border-border/60 focus-visible:ring-violet-500/30 focus-visible:border-violet-500/60 text-sm transition-all"
                      />
                    </div>
                  </div>
                  {budgetMin &&
                    budgetMax &&
                    Number(budgetMax) > Number(budgetMin) && (
                      <p className="text-[11px] text-muted-foreground mt-1.5 ml-0.5">
                        Range:{" "}
                        <span className="font-medium text-foreground">
                          ₹{Number(budgetMin).toLocaleString("en-IN")} – ₹
                          {Number(budgetMax).toLocaleString("en-IN")}
                        </span>
                      </p>
                    )}
                </Field>

                <Field
                  label="Campaign end date"
                  hint="The campaign closes automatically on this date."
                >
                  <DatePicker 
                    date={endDate} 
                    setDate={setEndDate} 
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    placeholder="Select end date"
                    className="focus-visible:ring-violet-500/30 focus-visible:border-violet-500/60"
                  />
                </Field>
              </SectionCard>
            </div>

            {/* ── RIGHT SIDEBAR ── */}
            <div className="space-y-4">
              <div className="sticky top-6 space-y-4">
                {/* Progress steps */}
                <div className="rounded-2xl border border-border/60 bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                    Progress
                  </p>
                  <ol className="space-y-2">
                    {STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const active = i === 0;
                      const done = i < 0; // extend logic if multi-step
                      return (
                        <li
                          key={step.label}
                          className={cn(
                            "flex items-center gap-3 text-sm rounded-xl px-3 py-2.5 transition-colors",
                            active
                              ? "bg-violet-500/10 text-violet-600 dark:text-violet-400"
                              : "text-muted-foreground",
                          )}
                        >
                          <Icon className="h-4 w-4 flex-shrink-0" />
                          <span
                            className={cn(
                              "font-medium text-[13px]",
                              active && "font-semibold",
                            )}
                          >
                            {step.label}
                          </span>
                          {active && (
                            <Badge
                              variant="secondary"
                              className="ml-auto text-[9px] px-1.5 py-0 h-4 bg-violet-500/15 text-violet-600 dark:text-violet-400 border-0"
                            >
                              Current
                            </Badge>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Tips */}
                <div className="rounded-2xl border border-border/60 bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-1.5">
                    <Lightbulb className="h-3 w-3" />
                    Best practices
                  </p>
                  <div className="space-y-3">
                    {TIPS.map((tip, i) => {
                      const Icon = tip.icon;
                      return (
                        <div key={i} className="flex gap-2.5">
                          <div className="mt-0.5 flex-shrink-0 h-5 w-5 rounded-full bg-muted flex items-center justify-center">
                            <Icon className="h-3 w-3 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="text-[12px] font-semibold text-foreground leading-tight mb-0.5">
                              {tip.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              {tip.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CTA */}
                <div className="rounded-2xl border border-border/60 bg-card p-4 space-y-3">
                  <Button
                    type="submit"
                    disabled={busy || !isFormValid}
                    className={cn(
                      "w-full h-11 rounded-xl font-semibold text-sm transition-all",
                      isFormValid
                        ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white border-0 shadow-lg shadow-violet-500/20"
                        : "bg-muted text-muted-foreground border-0 cursor-not-allowed",
                    )}
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Create Campaign
                        <ChevronRight className="ml-1.5 h-4 w-4" />
                      </>
                    )}
                  </Button>

                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    {isFormValid ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Ready to create</span>
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" />
                        <span>Fill required fields to continue</span>
                      </>
                    )}
                  </div>

                  <p className="text-[10px] text-muted-foreground/60 pt-1 border-t border-border/40">
                    Next step: post to Discover to receive proposals from
                    creators.
                  </p>
                </div>

                {/* Social proof */}
                <div className="rounded-xl bg-muted/40 border border-border/30 px-4 py-3 flex items-start gap-2.5">
                  <TrendingUp className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Verified brands receive{" "}
                    <span className="font-semibold text-foreground">
                      3× more proposals
                    </span>{" "}
                    from top-tier creators.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function SectionCard({
  icon,
  iconColor,
  iconBg,
  title,
  children,
}: {
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6 space-y-5 hover:border-border transition-colors duration-200">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "h-8 w-8 rounded-lg flex items-center justify-center",
            iconBg,
            iconColor,
          )}
        >
          {icon}
        </div>
        <h2 className="text-[15px] font-bold text-foreground tracking-tight">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {hint && (
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {hint}
        </p>
      )}
    </div>
  );
}
