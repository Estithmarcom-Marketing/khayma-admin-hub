import { useState, useCallback, useEffect, useRef } from "react";
import type { Notification } from "@/types/notification";
import { notificationService } from "@/services/notificationService";
import { useToast } from "@/hooks/use-toast";
import { getPusherClient } from "@/lib/pusher";

const CHANNEL = "private-admins.notifications";
const EVENT = "notification.created";

export function useNotifications() {
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const isFetchedRef = useRef(false);
  // Track all IDs we already have to prevent Pusher/REST duplicates
  const seenIds = useRef<Set<number | string>>(new Set());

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

      // Register all fetched IDs so Pusher won't re-add them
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

      // Only append notifications we haven't seen yet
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

    const pusher = getPusherClient();
    const channel = pusher.subscribe(CHANNEL);

    channel.bind(EVENT, (notification: Notification) => {
      // Skip if REST already returned this notification
      if (seenIds.current.has(notification.id)) return;

      seenIds.current.add(notification.id);

      // Prepend so it appears at the top of the list
      setNotifications((prev) => [notification, ...prev]);

      // Real-time notifications always arrive unread
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      channel.unbind(EVENT);
      pusher.unsubscribe(CHANNEL);
    };
  }, [fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    fetchNotifications,
    loadMore,
    markAllAsRead,
    markAsRead,
  };
}
