import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { useCustomTentData } from '@/hooks/customTents/useCustomTentData';
import { useCustomTentActions } from '@/hooks/customTents/useCustomTentActions';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowRight, Tent, Loader2, Trash2, ImageIcon } from 'lucide-react';
import { CustomTent, CustomTentStatus } from '@/types/customTent';

const TENT_STATUSES: { value: CustomTentStatus; label: string }[] = [
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'inprogress', label: 'جاري التنفيذ' },
  { value: 'completed', label: 'مكتمل' },
];

const statusConfig: Record<CustomTentStatus, { label: string; className: string }> = {
  pending: { label: 'قيد الانتظار', className: 'bg-warning/20 text-warning-foreground' },
  inprogress: { label: 'جاري التنفيذ', className: 'bg-primary/20 text-primary' },
  completed: { label: 'مكتمل', className: 'bg-success/20 text-success' },
};

export default function CustomTentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tent, isLoading, error, refetch } = useCustomTentData(id);

  if (isLoading) {
    return (
      <AdminLayout title="تفاصيل الخيمة المخصصة">
        <LoadingState />
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="تفاصيل الخيمة المخصصة">
        <ErrorState message={error} onRetry={refetch} />
      </AdminLayout>
    );
  }

  if (!tent) {
    return (
      <AdminLayout title="تفاصيل الخيمة المخصصة">
        <EmptyState
          icon={Tent}
          title="الخيمة غير موجودة"
          description="لم يتم العثور على الخيمة المطلوبة"
          action={{ label: 'العودة للخيام', onClick: () => navigate('/custom-tents'), icon: ArrowRight }}
        />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`تفاصيل الخيمة #${tent.id}`}>
      <CustomTentViewContent
        tent={tent}
        refetch={refetch}
        onBack={() => navigate('/custom-tents')}
        onDeleted={() => navigate('/custom-tents')}
      />
    </AdminLayout>
  );
}

function CustomTentViewContent({
  tent,
  refetch,
  onBack,
  onDeleted,
}: {
  tent: CustomTent;
  refetch: () => void;
  onBack: () => void;
  onDeleted: () => void;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { changeStatus, deleteTent, isChangingStatus, isDeleting } = useCustomTentActions(
    tent,
    refetch,
  );

  const handleDelete = async () => {
    await deleteTent();
    setDeleteDialogOpen(false);
    onDeleted();
  };

  const status = statusConfig[tent.status] ?? { label: tent.status, className: '' };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header row: back + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowRight className="h-4 w-4" />
          العودة للخيام
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status dropdown */}
          <Select
            value={tent.status}
            onValueChange={(val) => changeStatus(val as CustomTentStatus)}
            disabled={isChangingStatus}
          >
            <SelectTrigger className="w-44 h-9 text-sm">
              {isChangingStatus ? (
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التحديث...
                </span>
              ) : (
                <SelectValue placeholder="تغيير الحالة" />
              )}
            </SelectTrigger>
            <SelectContent>
              {TENT_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Delete button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isDeleting}
            className="gap-2 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            حذف
          </Button>
        </div>
      </div>

      {/* Details Card */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">بيانات الطلب</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">اسم العميل</p>
            <p className="mt-1 font-medium">{tent.user_name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">رقم الهاتف</p>
            <p className="mt-1 font-medium">{tent.phone}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">المقاس</p>
            <p className="mt-1 font-medium">{tent.size}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">الحالة</p>
            <span
              className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}
            >
              {status.label}
            </span>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">تاريخ الطلب</p>
            <p className="mt-1 font-medium">
              {new Date(tent.created_at).toLocaleDateString('ar-SA', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          {tent.user && (
            <div>
              <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
              <p className="mt-1 font-medium">{tent.user.email}</p>
            </div>
          )}
        </div>

        {tent.description && (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">الوصف</p>
            <p className="mt-1 leading-relaxed">{tent.description}</p>
          </div>
        )}
      </div>

      {/* Images */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">الصور</h2>
        {tent.images && tent.images.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {tent.images.map((image, index) => (
              <a
                key={index}
                href={image.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-lg border border-border aspect-square"
              >
                <img
                  src={image.url}
                  alt={image.name || `صورة ${index + 1}`}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
            <ImageIcon className="mb-2 h-10 w-10" />
            <p>لا توجد صور مرفقة</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="حذف الخيمة المخصصة"
        description="هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء."
        isLoading={isDeleting}
      />
    </div>
  );
}
