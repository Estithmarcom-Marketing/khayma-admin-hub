import { AdminLayout } from "@/layouts/AdminLayout";
import { FCMNotificationForm } from "@/components/admin/notifications/FCMNotificationForm";
import { Bell } from "lucide-react";

export default function FCMNotifications() {
  return (
    <AdminLayout title="إرسال إشعارات FCM">
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold">إرسال إشعارات FCM</h1>
            <p className="text-muted-foreground">أرسل إشعارات فورية للعملاء</p>
          </div>
        </div>

        {/* Form */}
        <div>
          <FCMNotificationForm />
        </div>
      </div>
    </AdminLayout>
  );
}
