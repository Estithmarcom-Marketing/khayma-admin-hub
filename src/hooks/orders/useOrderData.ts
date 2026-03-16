import { useState, useEffect, useCallback } from 'react';
import { AdminOrder } from '@/types/order';
import { orderService } from '@/services/orderService';
import { useToast } from '@/hooks/use-toast';

export function useOrderData(orderId: string | number | undefined) {
  const { toast } = useToast();

  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await orderService.getById(orderId);
      const data = (response as any)?.order
        ?? (response as any)?.data
        ?? response;
      setOrder(data as AdminOrder);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في تحميل بيانات الطلب';
      setError(errorMessage);
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [orderId, toast]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  return {
    order,
    isLoading,
    error,
    refetch: fetchOrder,
  };
}
