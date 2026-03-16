import { useState } from 'react';
import { AdminOrder, OrderStatus } from '@/types/order';
import { orderService } from '@/services/orderService';
import { useToast } from '@/hooks/use-toast';

export function useOrderActions(order: AdminOrder, refetch: () => void) {
  const { toast } = useToast();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);

  const updateStatus = async (status: OrderStatus) => {
    if (status === order.status) return;
    setIsUpdatingStatus(true);
    try {
      await orderService.update(order.id, { order_status: status });
      toast({ title: 'تم التحديث', description: 'تم تحديث حالة الطلب بنجاح' });
      refetch();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في تحديث حالة الطلب',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const markAsPaid = async () => {
    setIsMarkingPaid(true);
    try {
      await orderService.update(order.id, { payment_status: 'completed' });
      toast({ title: 'تم الدفع', description: 'تم تحديث حالة الدفع إلى مدفوع' });
      refetch();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في تحديث حالة الدفع',
        variant: 'destructive',
      });
    } finally {
      setIsMarkingPaid(false);
    }
  };

  const isCashPayment = order.payment_method?.name_en?.toLowerCase().includes('cash') ?? false;
  const paymentStatus = order.payment_status ?? order.payments?.[0]?.status ?? null;
  const canMarkAsPaid = isCashPayment && paymentStatus === 'pending';

  return {
    updateStatus,
    markAsPaid,
    isUpdatingStatus,
    isMarkingPaid,
    canMarkAsPaid,
  };
}
