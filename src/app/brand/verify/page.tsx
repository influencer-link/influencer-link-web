"use client";

import { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  Upload,
  Info,
  CheckCircle2,
  FileText,
  AlertCircle,
  X,
  FileIcon,
  Clock,
  ArrowRight,
  Sparkles,
  BadgeCheck,
  TrendingUp,
  HeadphonesIcon,
  Mail,
} from "lucide-react";
import { submitBrandVerificationAction } from "@/actions/brand-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useBrandSession } from "@/contexts/brand-session";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    label: "Submit details",
    desc: "Provide your business registration number and supporting documents.",
  },
  {
    label: "Under review",
    desc: "Our compliance team verifies your information within 24–48 hours.",
  },
  {
    label: "Get verified",
    desc: "A verified badge appears on your profile and you unlock all features.",
  },
];

const BENEFITS = [
  {
    title: "Build Creator Trust",
    desc: "Creators are 3× more likely to accept deals from verified brands. Your badge signals legitimacy.",
    icon: BadgeCheck,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  {
    title: "Lower Platform Fees",
    desc: "Verified brands enjoy reduced service fees on high-volume campaigns and escrow transactions.",
    icon: TrendingUp,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    title: "Priority Support",
    desc: "Get a dedicated account manager and faster resolution for campaign strategy and disputes.",
    icon: HeadphonesIcon,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function VerificationPage() {
  const { brand, refresh } = useBrandSession();
  const [submitting, setSubmitting] = useState(false);
  const [regNumber, setRegNumber] = useState(brand?.registrationNumber || "");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const status = brand?.verificationStatus || "UNVERIFIED";

  useEffect(() => {
    if (!regNumber.trim() && brand?.registrationNumber) {
      setRegNumber(brand.registrationNumber);
    }
  }, [brand?.registrationNumber, regNumber]);

  const currentStep =
    status === "VERIFIED"
      ? 3
      : status === "PENDING_REVIEW"
        ? 2
        : status === "REJECTED"
          ? 0
          : 0;

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid: File[] = [];
    for (let i = 0; i < incoming.length; i++) {
      const f = incoming[i];
      if (!ACCEPTED_TYPES.includes(f.type)) {
        toast.error(`${f.name}: unsupported file type`);
        continue;
      }
      if (f.size > MAX_FILE_SIZE) {
        toast.error(`${f.name}: exceeds 5 MB limit`);
        continue;
      }
      if (!files.some((ex) => ex.name === f.name && ex.size === f.size)) {
        valid.push(f);
      }
    }
    if (valid.length) setFiles((prev) => [...prev, ...valid]);
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNumber.trim()) return;

    setSubmitting(true);
    try {
      // Convert files to data URIs for the API
      const docs = await Promise.all(
        files.map(async (f) => ({
          type: f.type,
          url: await fileToDataUri(f),
        })),
      );

      await submitBrandVerificationAction({
        registrationNumber: regNumber.trim(),
        documents: docs,
      });
      toast.success("Verification request submitted successfully!");
      await refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to submit verification");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* ── Header ── */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold tracking-wider text-xs uppercase">
            <ShieldCheck className="h-4 w-4" />
            <span>Trust &amp; Safety</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight lg:text-5xl">
            Brand <span className="gradient-text">Verification</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Verify your business to unlock the full power of InfluenceHub
            &mdash; build trust, access premium tools, and connect with top
            creators.
          </p>
        </div>

        <div className="shrink-0">
          {status === "VERIFIED" ? (
            <Badge className="bg-emerald-500 hover:bg-emerald-600 rounded-full px-5 py-2 gap-2 border-0 text-sm font-bold shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="h-4 w-4" /> Verified Business
            </Badge>
          ) : status === "PENDING_REVIEW" ? (
            <Badge className="bg-amber-500 hover:bg-amber-600 rounded-full px-5 py-2 gap-2 border-0 text-sm font-bold shadow-lg shadow-amber-500/20">
              <Clock className="h-4 w-4" /> Pending Review
            </Badge>
          ) : status === "REJECTED" ? (
            <Badge className="bg-destructive hover:bg-destructive/90 rounded-full px-5 py-2 gap-2 border-0 text-sm font-bold">
              <AlertCircle className="h-4 w-4" /> Rejected
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="rounded-full px-5 py-2 gap-2 border-white/15 bg-white/5 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" /> Not Yet Verified
            </Badge>
          )}
        </div>
      </div>

      {/* ── Progress Steps ── */}
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 via-transparent to-accent/10 rounded-[2.5rem] blur opacity-30" />
        <div className="relative rounded-[2.5rem] border border-white/10 glass p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => {
              const done = i < currentStep || status === "VERIFIED";
              const active = i === currentStep && status !== "VERIFIED";
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black transition-all",
                        done
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : active
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-white/15 bg-white/5 text-muted-foreground",
                      )}
                    >
                      {done ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div
                        className={cn(
                          "mt-2 h-full w-0.5 rounded-full",
                          done ? "bg-emerald-500/40" : "bg-white/10",
                        )}
                      />
                    )}
                  </div>
                  <div className="pb-6">
                    <h3
                      className={cn(
                        "font-bold",
                        done
                          ? "text-emerald-500"
                          : active
                            ? "text-foreground"
                            : "text-muted-foreground",
                      )}
                    >
                      {step.label}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Verified State ── */}
      {status === "VERIFIED" ? (
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-primary/20 rounded-[2.5rem] blur opacity-40" />
          <div className="relative rounded-[2.5rem] border border-emerald-500/20 bg-emerald-500/5 p-12 text-center space-y-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 ring-4 ring-emerald-500/10">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <h2 className="text-3xl font-black tracking-tight">
              Your brand is verified!
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto text-lg leading-relaxed">
              Your profile now features a verification badge. Creators see you
              as a trusted partner, and you have access to every feature on the
              platform.
            </p>
            <Button
              className="gradient-brand rounded-2xl h-12 px-8 border-0 font-bold shadow-lg shadow-primary/20"
              onClick={() => (window.location.href = "/brand/discover")}
            >
              Discover Creators <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-5">
          {/* ── Left: Form (3 cols) ── */}
          <div className="lg:col-span-3 space-y-6">
            {/* Submission Form */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 to-accent/10 rounded-[2.5rem] blur opacity-0 group-hover:opacity-30 transition duration-500" />
              <div className="relative rounded-[2.5rem] border border-white/10 glass p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black tracking-tight">
                      Business Details
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      All information is kept strictly confidential.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="reg"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Business Registration Number
                    </Label>
                    <Input
                      id="reg"
                      placeholder="e.g. EIN, GSTIN, CRN, ABN"
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value)}
                      disabled={status === "PENDING_REVIEW"}
                      className="h-12 rounded-2xl bg-white/5 border-white/10 focus:ring-primary/20"
                      required
                    />
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1.5 ml-1">
                      <Info className="h-3 w-3 shrink-0" /> Used for
                      verification only. Never shared with creators.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">
                      Supporting Documents <span className="normal-case tracking-normal font-medium">(optional)</span>
                    </Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
                      disabled={status === "PENDING_REVIEW"}
                    />
                    <div
                      className="border-2 border-dashed border-white/10 rounded-2xl p-10 text-center hover:bg-white/[0.03] hover:border-primary/20 transition-all cursor-pointer group/upload"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleDrop}
                    >
                      <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover/upload:bg-primary/15 transition-colors">
                        <Upload className="h-7 w-7 text-primary/70 group-hover/upload:text-primary transition-colors" />
                      </div>
                      <p className="text-sm font-bold">
                        Drag &amp; drop or click to upload
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1.5 uppercase tracking-widest font-bold">
                        PDF, PNG, or JPG &bull; Max 5 MB per file
                      </p>
                    </div>

                    {files.length > 0 && (
                      <div className="space-y-2 pt-2">
                        {files.map((f, i) => (
                          <div
                            key={`${f.name}-${i}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <FileIcon className="h-4 w-4 text-primary shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-bold truncate">{f.name}</p>
                                <p className="text-[10px] text-muted-foreground">
                                  {(f.size / 1024).toFixed(0)} KB
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile(i)}
                              className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {status !== "PENDING_REVIEW" && (
                    <Button
                      type="submit"
                      className="w-full h-14 gradient-brand rounded-2xl border-0 font-bold text-base shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
                      disabled={submitting || !regNumber.trim()}
                    >
                      {submitting
                        ? "Submitting\u2026"
                        : "Submit for Verification"}
                    </Button>
                  )}
                </form>
              </div>
            </div>

            {/* Pending Review Banner */}
            {status === "PENDING_REVIEW" && (
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 flex gap-4 items-start">
                <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-500">
                    Your application is under review
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    Our compliance team is reviewing your documents. This
                    usually takes 24&ndash;48 business hours. We&apos;ll send
                    you an email notification once the review is complete.
                  </p>
                </div>
              </div>
            )}

            {/* Rejected Banner */}
            {status === "REJECTED" && (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 flex gap-4 items-start">
                <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <h4 className="font-bold text-destructive">
                    Verification was not approved
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    Your previous submission was rejected. Please review the
                    requirements and re-submit with updated documents. Contact
                    support if you believe this was an error.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ── Right: Benefits + Help (2 cols) ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Benefits */}
            <div className="rounded-[2.5rem] border border-white/10 glass p-8 space-y-6">
              <h3 className="text-xl font-black tracking-tight">
                Why get verified?
              </h3>
              <div className="space-y-5">
                {BENEFITS.map((item, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div
                      className={cn(
                        "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
                        item.bg,
                      )}
                    >
                      <item.icon className={cn("h-6 w-6", item.color)} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{item.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Help Card */}
            <div className="rounded-2xl border border-white/10 glass p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <h4 className="font-bold">Need help?</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Having trouble with verification? Our support team is happy to
                assist you through the process.
              </p>
              <a
                href="mailto:support@influencehub.com"
                className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline underline-offset-4"
              >
                support@influencehub.com <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
