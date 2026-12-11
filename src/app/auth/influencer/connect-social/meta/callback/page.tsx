"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

function MetaCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Finishing Meta connection...");

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const errorReason = searchParams.get("error_reason");

    async function finishConnection() {
      if (!state) {
        setMessage("Missing OAuth state.");
        router.replace("/influencer/dashboard?status=failed&provider=meta");
        return;
      }

      try {
        const query = new URLSearchParams({
          state,
          ...(code ? { code } : {}),
          ...(errorReason ? { error_reason: errorReason } : {}),
        });
        window.location.replace(`${API_BASE_URL}/api/social/meta/callback?${query.toString()}`);
      } catch {
        setMessage("Could not complete Meta connection.");
        router.replace("/influencer/dashboard?status=failed&provider=meta");
      }
    }

    void finishConnection();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export default function MetaCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    }>
      <MetaCallbackContent />
    </Suspense>
  );
}
