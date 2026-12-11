"use client";

import NotificationsCenter from "@/components/influencehub/NotificationsCenter";

export default function InfluencerNotificationsPage() {
  return (
    <div className="ih-page-shell">
      <div className="ih-content w-full pb-20">
        <NotificationsCenter role="influencer" />
      </div>
    </div>
  );
}
