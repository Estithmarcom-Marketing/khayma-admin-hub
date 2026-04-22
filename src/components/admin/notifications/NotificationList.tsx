import { useEffect, useRef } from "react";
import { Bell, Loader2 } from "lucide-react";
import type { Notification, NotificationType } from "@/types/notification";
import { NotificationItem } from "@/components/admin/notifications/NotificationItem";

interface NotificationListProps {
  notifications: Notification[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
  onNotificationClick: (notification: Notification) => void;
  getIcon: (type: NotificationType) => React.ReactNode;
}

export function NotificationList({
  notifications,
  isLoading,
  isLoadingMore,
  hasMore,
  loadMore,
  onNotificationClick,
  getIcon,
}: NotificationListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 },
    );

    if (sentinelRef.current) observer.observe(sentinelRef.current);

    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadMore]);

  if (isLoading) {
    return (
      <div className="flex flex-col divide-y divide-border">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 px-4 py-3">
            <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-muted-foreground">
        <Bell className="h-8 w-8 opacity-40" />
        <p className="text-sm">لا توجد إشعارات</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto" style={{ maxHeight: "24rem" }}>
      <div className="flex flex-col divide-y divide-border">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            icon={getIcon(notification.type)}
            onClick={onNotificationClick}
          />
        ))}
      </div>

      {isLoadingMore && (
        <div className="flex justify-center py-3">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      )}

      <div ref={sentinelRef} className="h-px" />
    </div>
  );
}
