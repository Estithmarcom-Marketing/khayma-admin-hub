import { ReactNode } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
}

export function AdminLayout({ children, title }: AdminLayoutProps) {
  return (
    <div dir="rtl" className="min-h-screen bg-background font-cairo">
      <AdminSidebar />
      <div className="mr-64">
        <AdminHeader title={title} />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
