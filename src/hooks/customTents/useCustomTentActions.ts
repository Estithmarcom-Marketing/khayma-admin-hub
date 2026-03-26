import { useState } from 'react';
import { CustomTent, CustomTentStatus } from '@/types/customTent';
import { customTentService } from '@/services/customTentService';
import { useToast } from '@/hooks/use-toast';

export function useCustomTentActions(tent: CustomTent, refetch: () => void) {
  const { toast } = useToast();
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const changeStatus = async (status: CustomTentStatus) => {
    if (status === tent.status) return;
    setIsChangingStatus(true);
    try {
      await customTentService.changeStatus(tent.id, status);
      toast({ title: 'تم التحديث', description: 'تم تحديث حالة الخيمة بنجاح' });
      refetch();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في تحديث حالة الخيمة',
        variant: 'destructive',
      });
    } finally {
      setIsChangingStatus(false);
    }
  };

  const deleteTent = async () => {
    setIsDeleting(true);
    try {
      await customTentService.delete(tent.id);
      toast({ title: 'تم الحذف', description: 'تم حذف الخيمة المخصصة بنجاح' });
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في حذف الخيمة',
        variant: 'destructive',
      });
      throw err;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    changeStatus,
    deleteTent,
    isChangingStatus,
    isDeleting,
  };
}
