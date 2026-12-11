import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  gradient?: boolean;
  className?: string;
}

export default function StatsCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  gradient = false,
  className,
}: StatsCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-6 hover-lift",
        gradient
          ? "gradient-brand border-transparent text-white"
          : "bg-card border-border",
        className
      )}
    >
      {/* Background decoration */}
      {gradient && (
        <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-white/10 blur-xl" />
      )}

      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className={cn("text-sm font-medium mb-1", gradient ? "text-white/70" : "text-muted-foreground")}>
            {title}
          </p>
          <p className={cn("text-3xl font-bold tracking-tight", gradient ? "text-white" : "text-foreground")}>
            {value}
          </p>

          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {isPositive && <TrendingUp className={cn("h-3.5 w-3.5", gradient ? "text-white/80" : "text-emerald-400")} />}
              {isNegative && <TrendingDown className={cn("h-3.5 w-3.5", gradient ? "text-white/80" : "text-red-400")} />}
              {!isPositive && !isNegative && <Minus className="h-3.5 w-3.5 text-muted-foreground" />}
              <span className={cn(
                "text-xs font-semibold",
                gradient ? "text-white/80" : isPositive ? "text-emerald-400" : isNegative ? "text-red-400" : "text-muted-foreground"
              )}>
                {change > 0 ? "+" : ""}{change}% {changeLabel ?? "vs last month"}
              </span>
            </div>
          )}
        </div>

        <div className={cn(
          "flex h-12 w-12 items-center justify-center rounded-2xl flex-shrink-0",
          gradient ? "bg-white/15" : "bg-primary/10"
        )}>
          <span className={cn(gradient ? "text-white" : "text-primary")}>{icon}</span>
        </div>
      </div>
    </div>
  );
}
