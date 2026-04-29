import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { Notification, NotificationType } from "@/types/notification";
import {
  MessageSquare,
  Clock,
  ShoppingCart,
  CreditCard,
  X,
} from "lucide-react";

const ICON_MAP: Record<NotificationType, React.ReactNode> = {
  contact_us_message_placed: (
    <MessageSquare className="h-4 w-4 text-blue-500" />
  ),
  product_reminder_placed: <Clock className="h-4 w-4 text-amber-500" />,
  order_placed: <ShoppingCart className="h-4 w-4 text-green-500" />,
  order_paid: <CreditCard className="h-4 w-4 text-emerald-500" />,
};

interface NotificationToastProps {
  notification: Notification;
  onDismiss: () => void;
  duration?: number;
}

export function NotificationToast({
  notification,
  onDismiss,
  duration = 5000,
}: NotificationToastProps) {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));

    const timer = setTimeout(() => dismiss(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  const dismiss = () => {
    setLeaving(true);
    setTimeout(onDismiss, 300);
  };

  return (
    <div
      className={cn(
        "flex items-start gap-3 w-80 rounded-xl border border-border bg-background p-4 shadow-lg transition-all duration-300",
        visible && !leaving
          ? "translate-x-0 opacity-100"
          : "-translate-x-full opacity-0",
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
        {ICON_MAP[notification.type]}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground leading-snug">
          {notification.title_ar}
        </p>
      </div>

      <button
        onClick={dismiss}
        className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {/* Progress bar */}
      <div
        className="absolute bottom-0 left-0 h-0.5 rounded-b-xl bg-primary"
        style={{ animation: `shrink ${duration}ms linear forwards` }}
      />

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </div>
  );
}
