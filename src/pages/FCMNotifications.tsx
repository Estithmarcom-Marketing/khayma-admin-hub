import { AdminLayout } from "@/layouts/AdminLayout";
import { FCMNotificationForm } from "@/components/admin/notifications/FCMNotificationForm";
import { Bell } from "lucide-react";

export default function FCMNotifications() {
  return (
    <AdminLayout title="إرسال إشعارات FCM">
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">إرسال إشعارات FCM</h1>
            <p className="text-muted-foreground">أرسل إشعارات فورية للعملاء</p>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-4xl">
          <FCMNotificationForm />
        </div>
      </div>
    </AdminLayout>
  );
}
