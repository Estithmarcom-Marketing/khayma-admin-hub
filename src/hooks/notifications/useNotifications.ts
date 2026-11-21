import { useState, useCallback, useEffect, useRef } from "react";
import type { Channel } from "pusher-js";
import type { Notification } from "@/types/notification";
import { notificationService } from "@/services/notificationService";
import { useToast } from "@/hooks/use-toast";
import { getPusherClient } from "@/lib/pusher";

const CHANNEL = "private-admins.notifications";
const EVENT = "notification.created";

interface ToastItem {
  id: string;
  notification: Notification;
}

export function useNotifications() {
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const isFetchedRef = useRef(false);
  const seenIds = useRef<Set<number | string>>(new Set());

  // ─── Toast management ────────────────────────────────────────────────────

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ─── Unread count (badge shown before dropdown is opened) ────────────────

  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await notificationService.getUnread();
      setUnreadCount(data.notifications.length);
    } catch {
      // badge is non-critical — fail silently
    }
  }, []);

  // ─── Initial load (called when dropdown opens) ───────────────────────────

  const fetchNotifications = useCallback(async () => {
    if (isFetchedRef.current) return;
    isFetchedRef.current = true;

    setIsLoading(true);
    setError(null);

    try {
      const data = await notificationService.getAll(1);

      data.notifications.forEach((n: Notification) =>
        seenIds.current.add(n.id),
      );

      setNotifications(data.notifications);
      setHasMore(data.meta.current_page < data.meta.last_page);
      setCurrentPage(1);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "فشل في تحميل الإشعارات";
      setError(msg);
      toast({ title: "خطأ", description: msg, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // ─── Pagination ──────────────────────────────────────────────────────────

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    const nextPage = currentPage + 1;
    setIsLoadingMore(true);

    try {
      const data = await notificationService.getAll(nextPage);

      const fresh = data.notifications.filter(
        (n: Notification) => !seenIds.current.has(n.id),
      );
      fresh.forEach((n: Notification) => seenIds.current.add(n.id));

      setNotifications((prev) => [...prev, ...fresh]);
      setHasMore(data.meta.current_page < data.meta.last_page);
      setCurrentPage(nextPage);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "فشل في تحميل المزيد من الإشعارات";
      toast({ title: "خطأ", description: msg, variant: "destructive" });
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, currentPage, toast]);

  // ─── Mark as read ────────────────────────────────────────────────────────

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({
          ...n,
          is_read: true,
          read_at: new Date().toISOString(),
        })),
      );
      setUnreadCount(0);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "فشل في تحديث الإشعارات";
      toast({ title: "خطأ", description: msg, variant: "destructive" });
    }
  }, [toast]);

  const markAsRead = useCallback(
    async (id: number | string) => {
      try {
        await notificationService.markAsRead(id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === id
              ? { ...n, is_read: true, read_at: new Date().toISOString() }
              : n,
          ),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err: any) {
        const msg = err?.response?.data?.message || "فشل في تحديث الإشعار";
        toast({ title: "خطأ", description: msg, variant: "destructive" });
      }
    },
    [toast],
  );

  // ─── On mount: fetch badge count + subscribe to Pusher ───────────────────

  useEffect(() => {
    fetchUnreadCount();

    let pusher: ReturnType<typeof getPusherClient> = null;
    let channel: Channel | null = null;

    try {
      pusher = getPusherClient();
      if (!pusher) return;

      channel = pusher.subscribe(CHANNEL);
      channel.bind(EVENT, (notification: Notification) => {
        if (seenIds.current.has(notification.id)) return;

        seenIds.current.add(notification.id);
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + 1);

        setToasts((prev) => [
          ...prev,
          { id: `${notification.id}-${Date.now()}`, notification },
        ]);
      });
    } catch (error) {
      console.warn("Could not subscribe to notifications channel.", error);
    }

    return () => {
      if (channel && pusher) {
        channel.unbind(EVENT);
        pusher.unsubscribe(CHANNEL);
      }
    };
  }, [fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    toasts,
    fetchNotifications,
    loadMore,
    markAllAsRead,
    markAsRead,
    dismissToast,
  };
}
