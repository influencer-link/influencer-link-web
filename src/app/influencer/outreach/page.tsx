"use client";

export const dynamic = "force-dynamic";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Loader2, Mail, X } from "lucide-react";
import {
  acceptInfluencerOutreachAction,
  declineInfluencerOutreachAction,
  getInfluencerOpenOutreachAction,
  type InfluencerOutreachDto,
} from "@/actions/influencer-actions";
import { Button } from "@/components/ui/button";
import RequestState from "@/components/influencehub/RequestState";
import { useInfluencerSession } from "@/contexts/influencer-session";
import { toast } from "sonner";

function prettyDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function InfluencerOutreachContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loading: sessionLoading } = useInfluencerSession();
  const [outreaches, setOutreaches] = useState<InfluencerOutreachDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyOutreachId, setBusyOutreachId] = useState<string | null>(null);

  const loadOutreach = useCallback(async () => {
    setError(null);
    try {
      const result = await getInfluencerOpenOutreachAction();
      setOutreaches(result.outreaches ?? []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load outreach.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOutreach();
  }, [loadOutreach]);

  const accept = async (outreachId: string) => {
    setBusyOutreachId(outreachId);
    try {
      const result = await acceptInfluencerOutreachAction(outreachId);
      toast.success(
        result.alreadyExists
          ? "This outreach is already in your deals."
          : "Conversation started.",
      );
      router.push(`/influencer/deals?deal=${encodeURIComponent(result.deal.id)}`);
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Could not accept outreach.");
      await loadOutreach();
    } finally {
      setBusyOutreachId(null);
    }
  };

  const decline = async (outreachId: string) => {
    setBusyOutreachId(outreachId);
    try {
      await declineInfluencerOutreachAction(outreachId);
      setOutreaches((current) => current.filter((item) => item.id !== outreachId));
      toast.success("Outreach declined.");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Could not decline outreach.");
      await loadOutreach();
    } finally {
      setBusyOutreachId(null);
    }
  };

  if (sessionLoading) return <RequestState loading={true} error={null} />;

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-20">
      <header className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <Mail className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Brand outreach</h1>
          <p className="text-sm text-muted-foreground">
            Review messages from brands. Accept to start a conversation in Deals.
          </p>
        </div>
        {!loading && outreaches.length > 0 ? (
          <span className="ml-auto rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
            {outreaches.length} open
          </span>
        ) : null}
      </header>

      <RequestState
        loading={loading}
        error={error}
        onRetry={() => void loadOutreach()}
        loadingLabel="Loading outreach..."
      />

      {!loading && !error ? (
        outreaches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
            <Mail className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
            <h2 className="font-semibold">No open outreach</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              New messages from brands will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {outreaches.map((outreach) => {
              const isBusy = busyOutreachId === outreach.id;
              const highlighted = searchParams.get("outreach") === outreach.id;
              return (
                <article
                  key={outreach.id}
                  className={`rounded-2xl border bg-card p-5 shadow-sm ${
                    highlighted ? "border-primary/60 ring-2 ring-primary/10" : "border-border"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold">{outreach.brand.name}</h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Received {prettyDate(outreach.createdAt)}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                      Open
                    </span>
                  </div>

                  <div className="mt-4 whitespace-pre-wrap rounded-xl bg-muted/60 p-4 text-sm leading-6">
                    {outreach.initialMessage}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      disabled={isBusy}
                      onClick={() => void accept(outreach.id)}
                    >
                      {isBusy ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="mr-2 h-4 w-4" />
                      )}
                      I'm interested
                    </Button>
                    <Button
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => void decline(outreach.id)}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Not interested
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : null}
    </div>
  );
}

export default function InfluencerOutreachPage() {
  return (
    <Suspense fallback={<RequestState loading={true} error={null} />}>
      <InfluencerOutreachContent />
    </Suspense>
  );
}
