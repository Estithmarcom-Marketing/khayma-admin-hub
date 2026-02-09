import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product, Color } from '@/types/api';
import { Size } from '@/types/size';
import { productService } from '@/services/productService';
import { colorService } from '@/services/colorService';
import { sizeService } from '@/services/sizeService';
import { useToast } from '@/hooks/use-toast';

export function useProductData(productId: number | undefined) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProductAndData = useCallback(async () => {
    if (!productId) return;

    setIsLoading(true);
    try {
      const [productData, colorsData, sizesData] = await Promise.all([
        productService.getById(productId),
        colorService.getAll(1),
        sizeService.getAll(1),
      ]);

      setProduct(productData);
      setColors(colorsData?.colors || []);
      setSizes(sizesData?.sizes || []);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في تحميل بيانات المنتج';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
      navigate('/products');
    } finally {
      setIsLoading(false);
    }
  }, [productId, toast, navigate]);

  useEffect(() => {
    fetchProductAndData();
  }, [fetchProductAndData]);

  return {
    product,
    colors,
    sizes,
    isLoading,
    refetch: fetchProductAndData,
  };
}
