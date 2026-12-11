"use client";

import { useEffect, useState } from "react";
import { Mail, Send, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  getBrandShortlistAction,
  listBrandOutreachAction,
  postBrandOutreachAction,
  type BrandOutreachDto,
} from "@/actions/brand-actions";
import RequestState from "@/components/influencehub/RequestState";
import { toast } from "sonner";
import VerificationGate from "@/components/brand/VerificationGate";


type ShortlistCreator = {
  userId: string;
  label: string;
  meta: string;
};

function prettyDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function BrandOutreachPage() {
  const [rows, setRows] = useState<BrandOutreachDto[]>([]);
  const [creators, setCreators] = useState<ShortlistCreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [r, shortlist] = await Promise.all([listBrandOutreachAction(), getBrandShortlistAction()]);
      setRows(r.outreaches ?? []);
      const nextCreators = (shortlist.items ?? []).map((item) => ({
        userId: item.userId,
        label: item.displayName || item.username || item.userId.slice(0, 8),
        meta: item.username ? `@${item.username}` : "Creator",
      }));
      setCreators(nextCreators);
      if (!selectedUserId && nextCreators[0]?.userId) {
        setSelectedUserId(nextCreators[0].userId);
      }
    } catch (e) {
      setRows([]);
      setCreators([]);
      setError(e instanceof Error ? e.message : "Could not load outreach data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const submit = async () => {
    const msg = message.trim();
    if (!selectedUserId) {
      toast.error("Select a creator from your shortlist.");
      return;
    }
    if (!msg) {
      toast.error("Message is required.");
      return;
    }
    setBusy(true);
    try {
      await postBrandOutreachAction({ influencerUserId: selectedUserId, initialMessage: msg });
      toast.success("Outreach sent.");
      setMessage("");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to send outreach.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <VerificationGate feature="influencer outreach">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Mail className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Direct outreach</h1>
            <p className="text-sm text-muted-foreground">
              Start conversations with creators from your shortlist.
            </p>
          </div>
        </div>

        <RequestState loading={loading} error={error} onRetry={() => void load()} loadingLabel="Loading outreach..." />

        {!loading && !error ? (
          <>
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-medium">Select creator</p>
                {creators.length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {creators.map((creator) => (
                      <button
                        key={creator.userId}
                        type="button"
                        onClick={() => setSelectedUserId(creator.userId)}
                        className={`rounded-xl border p-3 text-left transition-colors ${
                          selectedUserId === creator.userId
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/30"
                        }`}
                      >
                        <p className="text-sm font-semibold">{creator.label}</p>
                        <p className="text-xs text-muted-foreground">{creator.meta}</p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No creators in shortlist yet. Add creators in Discover first.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Message</p>
                <Textarea
                  className="min-h-[120px] rounded-xl"
                  placeholder="Introduce your brand and campaign..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <Button
                className="rounded-xl gradient-brand text-white"
                disabled={busy || !creators.length || !selectedUserId}
                onClick={() => void submit()}
              >
                <Send className="mr-2 h-4 w-4" />
                {busy ? "Sending..." : "Send outreach"}
              </Button>
            </div>

            <div>
              <h2 className="mb-3 font-semibold">Recent outreach</h2>
              {rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">No outreach yet.</p>
              ) : (
                <div className="space-y-3">
                  {rows.map((row) => (
                    <div key={row.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold">
                            {row.influencerUser?.email ?? row.influencerUserId}
                          </p>
                          <p className="text-xs text-muted-foreground">{prettyDate(row.createdAt)}</p>
                        </div>
                        <div className="rounded-full bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                          <UserRound className="inline h-3 w-3" /> Direct outreach
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-foreground/90">{row.initialMessage}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </VerificationGate>
  );
}

