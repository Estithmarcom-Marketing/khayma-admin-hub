import { useState, useCallback, useEffect, useRef } from "react";
import type { Notification } from "@/types/notification";
import { notificationService } from "@/services/notificationService";
import { useToast } from "@/hooks/use-toast";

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

  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await notificationService.getUnread();
      setUnreadCount(data.notifications.length);
    } catch {
      // badge is non-critical — fail silently
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (isFetchedRef.current) return;
    isFetchedRef.current = true;

    setIsLoading(true);
    setError(null);

    try {
      const data = await notificationService.getAll(1);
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

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    const nextPage = currentPage + 1;
    setIsLoadingMore(true);

    try {
      const data = await notificationService.getAll(nextPage);
      setNotifications((prev) => [...prev, ...data.notifications]);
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

  useEffect(() => {
    fetchUnreadCount();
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
