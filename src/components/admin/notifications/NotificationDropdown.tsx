import { useState } from "react";
import {
  Bell,
  CheckCheck,
  MessageSquare,
  Clock,
  ShoppingCart,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNotifications } from "@/hooks/notifications/useNotifications";
import { NotificationList } from "@/components/admin/notifications/NotificationList";
import {
  type Notification,
  type NotificationType,
  getNotificationRoute,
} from "@/types/notification";
import { useNavigate } from "react-router-dom";
import { NotificationToastContainer } from "@/hooks/notifications/notification-toast-container";

const NOTIFICATION_ICON: Record<NotificationType, React.ReactNode> = {
  contact_us_message_placed: (
    <MessageSquare className="h-4 w-4 text-blue-500" />
  ),
  product_reminder_placed: <Clock className="h-4 w-4 text-amber-500" />,
  order_placed: <ShoppingCart className="h-4 w-4 text-green-500" />,
  order_paid: <CreditCard className="h-4 w-4 text-emerald-500" />,
};

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();

  const {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    fetchNotifications,
    loadMore,
    markAllAsRead,
    markAsRead,
    toasts,
    dismissToast,
  } = useNotifications();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) fetchNotifications();
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) markAsRead(notification.id);
    setOpen(false);
    nav(getNotificationRoute(notification.type, notification.notifiable_id));
  };

  return (
    <>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="الإشعارات"
          >
            <Bell className="h-5 w-5" />

            {/* Unread badge */}
            {unreadCount > 0 && (
              <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}

            <span
              className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-background"
              aria-hidden="true"
            />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="end" className="w-80 p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                الإشعارات
              </span>
              {/* Live label */}
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                مباشر
              </span>
            </div>

            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-auto gap-1.5 px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
                onClick={markAllAsRead}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                تحديد الكل كمقروء
              </Button>
            )}
          </div>

          <NotificationList
            notifications={notifications}
            isLoading={isLoading}
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            loadMore={loadMore}
            onNotificationClick={handleNotificationClick}
            getIcon={(type) => NOTIFICATION_ICON[type]}
          />
        </PopoverContent>
      </Popover>
      <NotificationToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
