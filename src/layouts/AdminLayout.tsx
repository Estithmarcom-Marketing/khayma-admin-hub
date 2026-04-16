import { ReactNode, useCallback, useState } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
}

export function AdminLayout({ children, title }: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleClose = useCallback(() => setIsSidebarOpen(false), []);
  const handleToggle = useCallback(() => setIsSidebarOpen((prev) => !prev), []);

  return (
    <div dir="rtl" className="min-h-screen bg-background font-cairo">
      <AdminSidebar isOpen={isSidebarOpen} onClose={handleClose} />
      <div className="lg:mr-64">
        <AdminHeader title={title} onMenuToggle={handleToggle} />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
