import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Product, ProductVariation, Color, CreateProductVariationRequest } from '@/types/api';
import { Size } from '@/types/size';
import { productService } from '@/services/productService';
import { colorService } from '@/services/colorService';
import { sizeService } from '@/services/sizeService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingState } from '@/components/ui/loading-state';
import { EmptyState } from '@/components/ui/empty-state';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowRight,
  Edit,
  Trash2,
  Plus,
  Package,
  Eye,
  EyeOff,
  Layers,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VariationFormData {
  color_id: number | null;
  size_id: number | null;
  sku: string;
  price: string;
  stock_quantity: string;
  is_active: boolean;
  offer: string;
  offer_started_date: string;
  offer_expired_date: string;
}

const initialVariationForm: VariationFormData = {
  color_id: null,
  size_id: null,
  sku: '',
  price: '',
  stock_quantity: '',
  is_active: true,
  offer: '',
  offer_started_date: '',
  offer_expired_date: '',
};

export default function ProductView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [variations, setVariations] = useState<ProductVariation[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [variationDialog, setVariationDialog] = useState<{
    open: boolean;
    variation: ProductVariation | null;
  }>({
    open: false,
    variation: null,
  });

  const [variationForm, setVariationForm] = useState<VariationFormData>(initialVariationForm);
  const [variationErrors, setVariationErrors] = useState<Partial<Record<keyof VariationFormData, string>>>({});

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    variation: ProductVariation | null;
  }>({
    open: false,
    variation: null,
  });

  const fetchProductAndData = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    try {
      const [productData, variationsData, colorsData, sizesData] = await Promise.all([
        productService.getById(Number(id)),
        productService.getVariations(Number(id)),
        colorService.getAll(1),
        sizeService.getAll(1),
      ]);

      setProduct(productData);
      setVariations(Array.isArray(variationsData) ? variationsData : []);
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
  }, [id, toast, navigate]);

  useEffect(() => {
    fetchProductAndData();
  }, [fetchProductAndData]);

  const handleOpenVariationDialog = (variation?: ProductVariation) => {
    if (variation) {
      const formData = {
        color_id: variation.color_id || variation.color?.id || null,
        size_id: variation.size_id || variation.size?.id || null,
        sku: variation.sku,
        price: variation.price.toString(),
        stock_quantity: variation.stock_quantity.toString(),
        is_active: variation.is_active,
        offer: variation.offer?.toString() || '',
        offer_started_date: variation.offer_started_date || '',
        offer_expired_date: variation.offer_expired_date || '',
      };
      
      setVariationForm(formData);
      setVariationDialog({ open: true, variation });
    } else {
      setVariationForm(initialVariationForm);
      setVariationDialog({ open: true, variation: null });
    }
    setVariationErrors({});
  };

  const handleCloseVariationDialog = () => {
    setVariationDialog({ open: false, variation: null });
    setVariationForm(initialVariationForm);
    setVariationErrors({});
  };

  const validateVariationForm = (): boolean => {
    const errors: Partial<Record<keyof VariationFormData, string>> = {};

    if (!variationForm.color_id) {
      errors.color_id = 'اللون مطلوب';
    }
    if (!variationForm.size_id) {
      errors.size_id = 'المقاس مطلوب';
    }
    if (!variationForm.sku.trim()) {
      errors.sku = 'رمز المنتج مطلوب';
    }
    if (!variationForm.price || parseFloat(variationForm.price) < 0) {
      errors.price = 'السعر مطلوب ويجب أن يكون رقم صحيح';
    }
    if (!variationForm.stock_quantity || parseInt(variationForm.stock_quantity) < 0) {
      errors.stock_quantity = 'الكمية مطلوبة ويجب أن تكون رقم صحيح';
    }

    setVariationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitVariation = async () => {
    if (!validateVariationForm() || !id) return;

    setIsSubmitting(true);

    try {
      const data: CreateProductVariationRequest = {
        color_id: variationForm.color_id!,
        size_id: variationForm.size_id!,
        sku: variationForm.sku,
        price: parseFloat(variationForm.price),
        stock_quantity: parseInt(variationForm.stock_quantity),
        is_active: variationForm.is_active,
      };

      if (variationForm.offer) {
        (data as any).offer = parseFloat(variationForm.offer);
      }
      if (variationForm.offer_started_date) {
        (data as any).offer_started_date = variationForm.offer_started_date;
      }
      if (variationForm.offer_expired_date) {
        (data as any).offer_expired_date = variationForm.offer_expired_date;
      }

      if (variationDialog.variation) {
        await productService.updateVariation(Number(id), variationDialog.variation.id, data);
        toast({
          title: 'نجح',
          description: 'تم تحديث التنويع بنجاح',
        });
      } else {
        await productService.createVariation(Number(id), data);
        toast({
          title: 'نجح',
          description: 'تم إضافة التنويع بنجاح',
        });
      }

      handleCloseVariationDialog();
      const updatedVariations = await productService.getVariations(Number(id));
      setVariations(Array.isArray(updatedVariations) ? updatedVariations : []);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في حفظ التنويع';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (variation: ProductVariation) => {
    setDeleteDialog({ open: true, variation });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, variation: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.variation || !id) return;

    setIsSubmitting(true);

    try {
      await productService.deleteVariation(Number(id), deleteDialog.variation.id);
      toast({
        title: 'نجح',
        description: 'تم حذف التنويع بنجاح',
      });

      handleCloseDeleteDialog();
      const updatedVariations = await productService.getVariations(Number(id));
      setVariations(Array.isArray(updatedVariations) ? updatedVariations : []);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في حذف التنويع';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVariationInputChange = (field: keyof VariationFormData, value: string | number | boolean | null) => {
    setVariationForm((prev) => ({ ...prev, [field]: value }));
    if (variationErrors[field]) {
      setVariationErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="تفاصيل المنتج">
        <LoadingState />
      </AdminLayout>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <AdminLayout title={`تفاصيل المنتج: ${product.name_ar}`}>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/products')}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للمنتجات
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/products/${id}/edit`)}
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            تعديل المنتج
          </Button>
        </div>

        {/* Product Details Card */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Images Section */}
            <div className="lg:col-span-1">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">صور المنتج</h3>
              {product.images && product.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {product.images.map((img, index) => (
                    <img
                      key={index}
                      src={img.url || img.image}
                      alt={`${product.name_ar} - ${index + 1}`}
                      className="h-32 w-full rounded-lg object-cover border border-border"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center rounded-lg bg-muted">
                  <Package className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">الاسم بالعربية</h3>
                <p className="text-lg font-semibold">{product.name_ar}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">الاسم بالإنجليزية</h3>
                <p className="text-lg">{product.name_en}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">التصنيف</h3>
                <p>{product.category?.name_ar || '-'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">العلامة التجارية</h3>
                <p>{product.brand?.name_ar || '-'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">الرابط بالعربية</h3>
                <p className="text-sm font-mono text-muted-foreground">{product.slug_ar}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">الرابط بالإنجليزية</h3>
                <p className="text-sm font-mono text-muted-foreground">{product.slug_en}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">حالة النشر</h3>
                {product.is_published ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                    <Eye className="h-3 w-3" />
                    منشور
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    <EyeOff className="h-3 w-3" />
                    مخفي
                  </span>
                )}
              </div>

              {product.description_ar && (
                <div className="sm:col-span-2">
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">الوصف بالعربية</h3>
                  <p className="text-sm">{product.description_ar}</p>
                </div>
              )}

              {product.description_en && (
                <div className="sm:col-span-2">
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">الوصف بالإنجليزية</h3>
                  <p className="text-sm">{product.description_en}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Variations Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">التنويعات ({variations.length})</h2>
            <Button onClick={() => handleOpenVariationDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة تنويع
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-card">
            {variations.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="لا توجد تنويعات"
                description="ابدأ بإضافة تنويع جديد للمنتج"
                action={{
                  label: 'إضافة تنويع',
                  onClick: () => handleOpenVariationDialog(),
                  icon: Plus,
                }}
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">رمز المنتج</TableHead>
                      <TableHead className="text-right">اللون</TableHead>
                      <TableHead className="text-right">المقاس</TableHead>
                      <TableHead className="text-right">السعر</TableHead>
                      <TableHead className="text-right hidden sm:table-cell">العرض</TableHead>
                      <TableHead className="text-right">الكمية</TableHead>
                      <TableHead className="text-right hidden sm:table-cell">الحالة</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variations.map((variation) => (
                      <TableRow key={variation.id} className="transition-colors hover:bg-muted/50">
                        <TableCell className="font-mono text-sm">{variation.sku}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {variation.color?.code && (
                              <div
                                className="h-5 w-5 rounded-full border border-border"
                                style={{ backgroundColor: variation.color.code }}
                              />
                            )}
                            <span>{variation.color?.name_ar || '-'}</span>
                          </div>
                        </TableCell>
                        <TableCell>{variation.size?.name_ar || '-'}</TableCell>
                        <TableCell>{variation.price.toLocaleString('ar-SA')} ر.س</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {variation.offer ? (
                            <span className="text-green-600 font-medium">
                              {variation.offer.toLocaleString('ar-SA')} ر.س
                            </span>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'font-medium',
                              variation.stock_quantity === 0
                                ? 'text-destructive'
                                : variation.stock_quantity < 10
                                ? 'text-amber-500'
                                : 'text-green-600'
                            )}
                          >
                            {variation.stock_quantity}
                          </span>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {variation.is_active ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                              فعال
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                              غير فعال
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                              onClick={() => handleOpenVariationDialog(variation)}
                              title="تعديل"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">تعديل</span>
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleOpenDeleteDialog(variation)}
                              title="حذف"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">حذف</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Variation Form Dialog */}
      <Dialog 
        key={variationDialog.variation?.id || 'new'} 
        open={variationDialog.open} 
        onOpenChange={handleCloseVariationDialog}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {variationDialog.variation ? 'تعديل التنويع' : 'إضافة تنويع جديد'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>
                  اللون <span className="text-destructive">*</span>
                </Label>
                <Select
                  key={`color-${variationForm.color_id || 'none'}`}
                  value={variationForm.color_id?.toString() || ''}
                  defaultValue={variationForm.color_id?.toString()}
                  onValueChange={(value) => handleVariationInputChange('color_id', Number(value))}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className={variationErrors.color_id ? 'border-destructive' : ''}>
                    <SelectValue placeholder="اختر اللون" />
                  </SelectTrigger>
                  <SelectContent>
                    {colors.map((color) => (
                      <SelectItem key={color.id} value={color.id.toString()}>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-4 w-4 rounded-full border"
                            style={{ backgroundColor: color.code }}
                          />
                          {color.name_ar}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {variationErrors.color_id && (
                  <p className="text-sm text-destructive">{variationErrors.color_id}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>
                  المقاس <span className="text-destructive">*</span>
                </Label>
                <Select
                  key={`size-${variationForm.size_id || 'none'}`}
                  value={variationForm.size_id?.toString() || ''}
                  defaultValue={variationForm.size_id?.toString()}
                  onValueChange={(value) => handleVariationInputChange('size_id', Number(value))}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className={variationErrors.size_id ? 'border-destructive' : ''}>
                    <SelectValue placeholder="اختر المقاس" />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes.map((size) => (
                      <SelectItem key={size.id} value={size.id.toString()}>
                        {size.name_ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {variationErrors.size_id && (
                  <p className="text-sm text-destructive">{variationErrors.size_id}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">
                رمز المنتج (SKU) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="sku"
                value={variationForm.sku}
                onChange={(e) => handleVariationInputChange('sku', e.target.value)}
                placeholder="مثال: PROD-001-BLK-M"
                disabled={isSubmitting}
                className={variationErrors.sku ? 'border-destructive' : ''}
              />
              {variationErrors.sku && (
                <p className="text-sm text-destructive">{variationErrors.sku}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">
                  السعر (ر.س) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={variationForm.price}
                  onChange={(e) => handleVariationInputChange('price', e.target.value)}
                  placeholder="0.00"
                  disabled={isSubmitting}
                  className={variationErrors.price ? 'border-destructive' : ''}
                />
                {variationErrors.price && (
                  <p className="text-sm text-destructive">{variationErrors.price}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock_quantity">
                  الكمية المتاحة <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="stock_quantity"
                  type="number"
                  min="0"
                  value={variationForm.stock_quantity}
                  onChange={(e) => handleVariationInputChange('stock_quantity', e.target.value)}
                  placeholder="0"
                  disabled={isSubmitting}
                  className={variationErrors.stock_quantity ? 'border-destructive' : ''}
                />
                {variationErrors.stock_quantity && (
                  <p className="text-sm text-destructive">{variationErrors.stock_quantity}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="offer">سعر العرض (ر.س)</Label>
                <Input
                  id="offer"
                  type="number"
                  min="0"
                  step="0.01"
                  value={variationForm.offer}
                  onChange={(e) => handleVariationInputChange('offer', e.target.value)}
                  placeholder="0.00"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer_started_date">بداية العرض</Label>
                <Input
                  id="offer_started_date"
                  type="date"
                  value={variationForm.offer_started_date}
                  onChange={(e) => handleVariationInputChange('offer_started_date', e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer_expired_date">نهاية العرض</Label>
                <Input
                  id="offer_expired_date"
                  type="date"
                  value={variationForm.offer_expired_date}
                  onChange={(e) => handleVariationInputChange('offer_expired_date', e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Switch
                id="is_active"
                checked={variationForm.is_active}
                onCheckedChange={(checked) => handleVariationInputChange('is_active', checked)}
                disabled={isSubmitting}
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                تنويع فعال
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCloseVariationDialog}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
            <Button onClick={handleSubmitVariation} disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              {variationDialog.variation ? 'حفظ التعديلات' : 'إضافة'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف التنويع"
        description={`هل أنت متأكد من حذف التنويع "${deleteDialog.variation?.sku}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
}
