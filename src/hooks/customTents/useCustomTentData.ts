import { useState, useEffect, useCallback } from 'react';
import { CustomTent } from '@/types/customTent';
import { customTentService } from '@/services/customTentService';
import { useToast } from '@/hooks/use-toast';

export function useCustomTentData(tentId: string | number | undefined) {
  const { toast } = useToast();

  const [tent, setTent] = useState<CustomTent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTent = useCallback(async () => {
    if (!tentId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await customTentService.getById(tentId);
      const data = (response as any)?.data ?? response;
      setTent(data as CustomTent);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في تحميل بيانات الخيمة';
      setError(errorMessage);
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [tentId, toast]);

  useEffect(() => {
    fetchTent();
  }, [fetchTent]);

  return {
    tent,
    isLoading,
    error,
    refetch: fetchTent,
  };
}
