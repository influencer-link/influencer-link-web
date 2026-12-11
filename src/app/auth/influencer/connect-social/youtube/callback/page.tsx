"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

function YouTubeCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Finishing YouTube connection...");

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const errorDescription = searchParams.get("error_description");

    async function finishConnection() {
      if (!state) {
        setMessage("Missing OAuth state.");
        router.replace("/influencer/dashboard?status=failed&provider=youtube");
        return;
      }

      try {
        const query = new URLSearchParams({
          state,
          ...(code ? { code } : {}),
          ...(errorDescription ? { error_description: errorDescription } : {}),
        });
        window.location.replace(
          `${API_BASE_URL}/api/social/youtube/callback?${query.toString()}`,
        );
      } catch {
        setMessage("Could not complete YouTube connection.");
        router.replace("/influencer/dashboard?status=failed&provider=youtube");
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

export default function YouTubeCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    }>
      <YouTubeCallbackContent />
    </Suspense>
  );
}
