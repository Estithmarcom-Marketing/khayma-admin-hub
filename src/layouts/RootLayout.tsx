import { memo } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useLayout } from "@/contexts/LayoutContext";

interface RootLayoutProps {
  children: React.ReactNode;
}

export const RootLayout = memo(function RootLayout({
  children,
}: RootLayoutProps) {
  const { pageTitle, isSidebarOpen, closeSidebar, toggleSidebar } = useLayout();

  return (
    <div dir="rtl" className="min-h-screen bg-background font-cairo">
      {/* Persistent Sidebar - Never remounts */}
      <AdminSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className="lg:mr-64">
        {/* Persistent Header - Never remounts */}
        <AdminHeader title={pageTitle} onMenuToggle={toggleSidebar} />

        {/* Page Content - Only this changes on navigation */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
});

RootLayout.displayName = "RootLayout";
