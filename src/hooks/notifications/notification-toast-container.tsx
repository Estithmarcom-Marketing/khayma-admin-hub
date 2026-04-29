import { createPortal } from "react-dom";
import type { Notification } from "@/types/notification";
import { NotificationToast } from "./notification-toast";

interface ToastItem {
  id: string;
  notification: Notification;
}

interface NotificationToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function NotificationToastContainer({
  toasts,
  onDismiss,
}: NotificationToastContainerProps) {
  return createPortal(
    <div className="fixed top-20 left-4 z-50 flex flex-col gap-2">
      {toasts.map((item) => (
        <NotificationToast
          key={item.id}
          notification={item.notification}
          onDismiss={() => onDismiss(item.id)}
        />
      ))}
    </div>,
    document.body,
  );
}
