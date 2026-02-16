import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerWithOrders } from '@/types/customer';
import { customerService } from '@/services/customerService';
import { useToast } from '@/hooks/use-toast';

export function useCustomerData(customerId: number | undefined) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [customer, setCustomer] = useState<CustomerWithOrders | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomer = useCallback(async () => {
    if (!customerId) return;

    setIsLoading(true);
    try {
      const customerData = await customerService.getById(customerId);
      setCustomer(customerData);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في تحميل بيانات العميل';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
      navigate('/customers');
    } finally {
      setIsLoading(false);
    }
  }, [customerId, toast, navigate]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  return {
    customer,
    isLoading,
    refetch: fetchCustomer,
  };
}
