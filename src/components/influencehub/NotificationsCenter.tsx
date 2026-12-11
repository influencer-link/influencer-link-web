"use client";

import { useRouter } from "next/navigation";
import { Bell, Check, CheckCheck, ExternalLink, Loader2 } from "lucide-react";
import {
  type DashboardRole,
  useDashboardNotifications,
} from "@/hooks/useDashboardNotifications";

export default function NotificationsCenter({
  role,
}: {
  role: DashboardRole;
}) {
  const router = useRouter();
  const {
    payload,
    loading,
    error,
    busyNotificationId,
    markingAll,
    load,
    markAsRead,
    markAllAsRead,
  } = useDashboardNotifications(role);
  const notifications = payload?.notifications ?? [];
  const unreadCount = payload?.unreadCount ?? 0;

  const openNotification = async (
    id?: string,
    read?: boolean,
    type?: string,
  ) => {
    if (!id) return;
    if (!read && type !== "DIRECT_OUTREACH" && !(await markAsRead(id))) return;
    const href = notifications.find((item) => item.id === id)?.href;
    router.push(href || `/${role}/deals/${encodeURIComponent(id)}`);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {payload?.reason ??
            `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load(true)}
            className="shrink-0 font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card py-20 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading notifications...
        </div>
      ) : !error ? (
        <>
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold text-muted-foreground">
              {unreadCount} unread
            </p>
            <button
              type="button"
              onClick={() => void markAllAsRead()}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              {markingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5" />
              )}
              Mark all as read
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20">
              <Bell className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                No notifications yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification, index) => {
                const id = notification.id;
                const isUnread = !notification.read;
                const isBusy = Boolean(
                  id && busyNotificationId === id,
                );

                return (
                  <article
                    key={id ?? `${notification.title ?? "notification"}-${index}`}
                    className={`rounded-2xl border bg-card p-5 ${
                      isUnread
                        ? "border-primary/30 bg-primary/[0.03]"
                        : "border-border"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 flex-1 gap-3">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            isUnread ? "bg-primary" : "bg-transparent"
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-bold text-foreground">
                              {notification.title || "Notification"}
                            </h2>
                            <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-muted-foreground">
                              {notification.type === "DIRECT_OUTREACH" ? "Outreach" : "Deal update"}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {notification.message || "You have a new update."}
                          </p>
                          {notification.createdAt && (
                            <p className="mt-2 text-xs text-muted-foreground">
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 pl-5 sm:pl-0">
                        {isUnread && id && notification.type !== "DIRECT_OUTREACH" && (
                          <button
                            type="button"
                            onClick={() => void markAsRead(id)}
                            disabled={isBusy || markingAll}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            Mark read
                          </button>
                        )}
                        {id && (
                          <button
                            type="button"
                            onClick={() =>
                              void openNotification(
                                id,
                                notification.read,
                                notification.type,
                              )
                            }
                            disabled={isBusy || markingAll}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Open
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
