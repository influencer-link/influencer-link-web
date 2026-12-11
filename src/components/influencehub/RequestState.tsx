"use client";

import { AlertCircle, Loader2, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type RequestStateProps = {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  loadingLabel?: string;
  /** Use compact when loading inside a card/section, not as a full-page state */
  compact?: boolean;
};

export default function RequestState({
  loading,
  error,
  onRetry,
  loadingLabel = "Loading…",
  compact = false,
}: RequestStateProps) {
  if (loading) {
    if (compact) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-14">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{loadingLabel}</p>
        </div>
      );
    }

    return (
      <div className="flex min-h-[90vh] flex-col items-center justify-center gap-6">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" style={{ animationDuration: "1.8s" }} />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
        <p className="text-sm font-medium text-muted-foreground">{loadingLabel}</p>
      </div>
    );
  }

  if (!error) return null;

  return (
    <div className={compact ? "" : "flex min-h-[90vh] flex-col items-center justify-center"}>
      <div className="rounded-2xl border border-destructive/25 bg-destructive/10 p-6 max-w-md w-full">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="space-y-3">
            <p className="text-sm font-medium text-destructive">{error}</p>
            {onRetry ? (
              <Button size="sm" variant="outline" className="rounded-xl" onClick={onRetry}>
                <RefreshCcw className="mr-2 h-3.5 w-3.5" />
                Retry
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
