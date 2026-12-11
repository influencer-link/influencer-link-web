"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type DashboardRole,
  useDashboardNotifications,
} from "@/hooks/useDashboardNotifications";

export default function NotificationBell({ role }: { role: DashboardRole }) {
  const router = useRouter();
  const {
    payload,
    loading,
    error,
    busyNotificationId,
    markAsRead,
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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-xl"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-2 top-2 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 overflow-hidden rounded-xl p-0"
      >
        <DropdownMenuLabel className="flex items-center justify-between p-4">
          <span className="font-bold">Notifications</span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              {unreadCount} new
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-[350px] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading notifications...
            </div>
          ) : error ? (
            <p role="alert" className="p-4 text-center text-xs text-destructive">
              {error}
            </p>
          ) : notifications.length > 0 ? (
            notifications.slice(0, 5).map((notification, index) => (
              <DropdownMenuItem
                key={notification.id ?? `${notification.title}-${index}`}
                onClick={() =>
                  void openNotification(
                    notification.id,
                    notification.read,
                    notification.type,
                  )
                }
                disabled={
                  Boolean(
                    notification.id &&
                      busyNotificationId === notification.id,
                  )
                }
                className="flex cursor-pointer flex-col items-start gap-1 border-b border-border/40 p-4 last:border-0"
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`text-sm font-bold ${
                      !notification.read ? "text-primary" : ""
                    }`}
                  >
                    {notification.title || "Notification"}
                  </span>
                  {!notification.read && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {notification.message || "You have a new update."}
                </p>
                {notification.createdAt && (
                  <span className="mt-1 text-[10px] text-muted-foreground/60">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </span>
                )}
              </DropdownMenuItem>
            ))
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm text-muted-foreground">All caught up!</p>
            </div>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <DropdownMenuItem asChild className="justify-center p-3">
          <Link
            href={`/${role}/notifications`}
            className="text-center text-xs font-bold text-primary"
          >
            View all notifications
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
