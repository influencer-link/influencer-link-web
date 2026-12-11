import { Shield, ShieldCheck, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type Level = "L1" | "L2" | "L3" | "unverified";

interface VerificationBadgeProps {
  level: Level;
  className?: string;
}

const config: Record<Level, { label: string; icon: React.ElementType; className: string }> = {
  L1: {
    label: "L1 Verified",
    icon: Shield,
    className: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  },
  L2: {
    label: "L2 Verified",
    icon: ShieldCheck,
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  },
  L3: {
    label: "L3 Premium",
    icon: ShieldCheck,
    className: "bg-primary/15 text-primary border-primary/20",
  },
  unverified: {
    label: "Unverified",
    icon: ShieldAlert,
    className: "bg-muted text-muted-foreground border-border",
  },
};

export default function VerificationBadge({ level, className }: VerificationBadgeProps) {
  const { label, icon: Icon, className: levelClass } = config[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        levelClass,
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
