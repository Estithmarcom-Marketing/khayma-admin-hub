import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { CreateProductRequest, Brand } from '@/types/api';
import { Category } from '@/types/category';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import { brandService } from '@/services/brandService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LoadingState } from '@/components/ui/loading-state';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, X, ArrowRight } from 'lucide-react';

interface ProductFormData {
  name_ar: string;
  name_en: string;
  slug_ar: string;
  slug_en: string;
  description_ar: string;
  description_en: string;
  category_id: number | null; // This is actually subcategory_id
  brand_id: number | null;
  is_published: boolean;
  meta_title_ar: string;
  meta_title_en: string;
  meta_description_ar: string;
  meta_description_en: string;
  images: File[];
}

interface FormErrors extends Partial<Record<keyof ProductFormData, string>> {
  parent_category_id?: string;
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = !!id;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedParentCategory, setSelectedParentCategory] = useState<number | null>(null);

  const [formData, setFormData] = useState<ProductFormData>({
    name_ar: '',
    name_en: '',
    slug_ar: '',
    slug_en: '',
    description_ar: '',
    description_en: '',
    category_id: null,
    brand_id: null,
    is_published: true,
    meta_title_ar: '',
    meta_title_en: '',
    meta_description_ar: '',
    meta_description_en: '',
    images: [],
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<Array<{ name: string; url: string }>>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  const fetchParentCategories = useCallback(async () => {
    try {
      const categories = await categoryService.getCategoriesNoPagination();
      setParentCategories(Array.isArray(categories) ? categories : []);
    } catch (err) {
      console.error('Failed to fetch parent categories:', err);
    }
  }, []);

  const fetchSubCategories = useCallback(async (categoryId: number) => {
    try {
      const subs = await categoryService.getSubCategoriesNoPagination(categoryId);
      setSubCategories(Array.isArray(subs) ? subs : []);
    } catch (err) {
      console.error('Failed to fetch subcategories:', err);
      setSubCategories([]);
    }
  }, []);

  const fetchBrands = useCallback(async () => {
    try {
      const brandsList = await brandService.getBrandsNoPagination();
      setBrands(Array.isArray(brandsList) ? brandsList : []);
    } catch (err) {
      console.error('Failed to fetch brands:', err);
    }
  }, []);

  const fetchProduct = useCallback(async (productId: number) => {
    setIsLoading(true);
    try {
      const product = await productService.getById(productId);

      setFormData({
        name_ar: product.name_ar || '',
        name_en: product.name_en || '',
        slug_ar: product.slug_ar || '',
        slug_en: product.slug_en || '',
        description_ar: product.description_ar || '',
        description_en: product.description_en || '',
        category_id: product.category_id || null,
        brand_id: product.brand_id || null,
        is_published: product.is_published ?? true,
        meta_title_ar: product.meta_title_ar || '',
        meta_title_en: product.meta_title_en || '',
        meta_description_ar: product.meta_description_ar || '',
        meta_description_en: product.meta_description_en || '',
        images: [],
      });

      // Set parent category from loaded product's category
      if (product.category?.parent_id) {
        setSelectedParentCategory(product.category.parent_id);
      }

      if (product.images && product.images.length > 0) {
        setExistingImages(product.images.map(img => ({
          name: img.name || 'image',
          url: img.url || img.image || '',
        })));
      }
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
  }, [toast, navigate]);

  useEffect(() => {
    fetchParentCategories();
    fetchBrands();
    if (isEdit && id) {
      fetchProduct(Number(id));
    }
  }, [isEdit, id, fetchProduct, fetchParentCategories, fetchBrands]);

  useEffect(() => {
    if (selectedParentCategory) {
      fetchSubCategories(selectedParentCategory);
    } else {
      setSubCategories([]);
    }
  }, [selectedParentCategory, fetchSubCategories]);

  const handleParentCategoryChange = (value: string) => {
    const parentId = Number(value);
    setSelectedParentCategory(parentId);
    // Reset subcategory when parent changes
    setFormData(prev => ({ ...prev, category_id: null }));
    if (errors.parent_category_id) {
      setErrors(prev => ({ ...prev, parent_category_id: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name_ar.trim()) {
      newErrors.name_ar = 'الاسم بالعربية مطلوب';
    }

    if (!formData.name_en.trim()) {
      newErrors.name_en = 'الاسم بالإنجليزية مطلوب';
    }

    if (!formData.slug_ar.trim()) {
      newErrors.slug_ar = 'الرابط بالعربية مطلوب';
    }

    if (!formData.slug_en.trim()) {
      newErrors.slug_en = 'الرابط بالإنجليزية مطلوب';
    }

    if (!selectedParentCategory) {
      newErrors.parent_category_id = 'التصنيف الرئيسي مطلوب';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'التصنيف الفرعي مطلوب';
    }

    if (!formData.brand_id) {
      newErrors.brand_id = 'العلامة التجارية مطلوبة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const requestData: CreateProductRequest & { images?: File[] } = {
        name_ar: formData.name_ar,
        name_en: formData.name_en,
        slug_ar: formData.slug_ar,
        slug_en: formData.slug_en,
        description_ar: formData.description_ar,
        description_en: formData.description_en,
        category_id: formData.category_id!, // This is the subcategory ID
        brand_id: formData.brand_id!,
        is_published: formData.is_published,
        meta_title_ar: formData.meta_title_ar || undefined,
        meta_title_en: formData.meta_title_en || undefined,
        meta_description_ar: formData.meta_description_ar || undefined,
        meta_description_en: formData.meta_description_en || undefined,
      };

      if (formData.images.length > 0) {
        requestData.images = formData.images;
      }

      if (isEdit && id) {
        await productService.update(Number(id), requestData);
        toast({
          title: 'نجح',
          description: 'تم تحديث المنتج بنجاح',
        });
      } else {
        await productService.create(requestData);
        toast({
          title: 'نجح',
          description: 'تم إضافة المنتج بنجاح',
        });
      }

      navigate('/products');
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        (isEdit ? 'فشل في تحديث المنتج' : 'فشل في إضافة المنتج');

      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof ProductFormData, value: string | number | boolean | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setFormData((prev) => ({ ...prev, images: [...prev.images, ...files] }));

      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveNewImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const generateSlug = (text: string): string => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameArChange = (value: string) => {
    handleInputChange('name_ar', value);
    if (!isEdit && !formData.slug_ar) {
      handleInputChange('slug_ar', generateSlug(value));
    }
  };

  const handleNameEnChange = (value: string) => {
    handleInputChange('name_en', value);
    if (!isEdit && !formData.slug_en) {
      handleInputChange('slug_en', generateSlug(value));
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title={isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}>
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}>
      <div className="animate-fade-in">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/products')}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للمنتجات
          </Button>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Names */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name_ar">
                  الاسم بالعربية <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name_ar"
                  value={formData.name_ar}
                  onChange={(e) => handleNameArChange(e.target.value)}
                  placeholder="مثال: قميص رجالي"
                  disabled={isSubmitting}
                  className={errors.name_ar ? 'border-destructive' : ''}
                />
                {errors.name_ar && (
                  <p className="text-sm text-destructive">{errors.name_ar}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="name_en">
                  الاسم بالإنجليزية <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name_en"
                  value={formData.name_en}
                  onChange={(e) => handleNameEnChange(e.target.value)}
                  placeholder="Example: Men's Shirt"
                  disabled={isSubmitting}
                  className={errors.name_en ? 'border-destructive' : ''}
                />
                {errors.name_en && (
                  <p className="text-sm text-destructive">{errors.name_en}</p>
                )}
              </div>
            </div>

            {/* Slugs */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="slug_ar">
                  الرابط بالعربية <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="slug_ar"
                  value={formData.slug_ar}
                  onChange={(e) => handleInputChange('slug_ar', e.target.value)}
                  placeholder="مثال: mens-shirt-ar"
                  disabled={isSubmitting}
                  className={errors.slug_ar ? 'border-destructive' : ''}
                />
                {errors.slug_ar && (
                  <p className="text-sm text-destructive">{errors.slug_ar}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug_en">
                  الرابط بالإنجليزية <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="slug_en"
                  value={formData.slug_en}
                  onChange={(e) => handleInputChange('slug_en', e.target.value)}
                  placeholder="Example: mens-shirt"
                  disabled={isSubmitting}
                  className={errors.slug_en ? 'border-destructive' : ''}
                />
                {errors.slug_en && (
                  <p className="text-sm text-destructive">{errors.slug_en}</p>
                )}
              </div>
            </div>

            {/* Descriptions */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="description_ar">الوصف بالعربية</Label>
                <Textarea
                  id="description_ar"
                  value={formData.description_ar}
                  onChange={(e) => handleInputChange('description_ar', e.target.value)}
                  placeholder="أدخل وصف المنتج بالعربية..."
                  disabled={isSubmitting}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description_en">الوصف بالإنجليزية</Label>
                <Textarea
                  id="description_en"
                  value={formData.description_en}
                  onChange={(e) => handleInputChange('description_en', e.target.value)}
                  placeholder="Enter product description in English..."
                  disabled={isSubmitting}
                  rows={4}
                />
              </div>
            </div>

            {/* Parent Category & Subcategory */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label>
                  التصنيف الرئيسي <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={selectedParentCategory?.toString() || ''}
                  onValueChange={handleParentCategoryChange}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className={errors.parent_category_id ? 'border-destructive' : ''}>
                    <SelectValue placeholder="اختر التصنيف الرئيسي" />
                  </SelectTrigger>
                  <SelectContent>
                    {parentCategories.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name_ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.parent_category_id && (
                  <p className="text-sm text-destructive">{errors.parent_category_id}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>
                  التصنيف الفرعي <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.category_id?.toString() || ''}
                  onValueChange={(value) => handleInputChange('category_id', Number(value))}
                  disabled={isSubmitting || !selectedParentCategory}
                >
                  <SelectTrigger className={errors.category_id ? 'border-destructive' : ''}>
                    <SelectValue placeholder={selectedParentCategory ? "اختر التصنيف الفرعي" : "اختر التصنيف الرئيسي أولاً"} />
                  </SelectTrigger>
                  <SelectContent>
                    {subCategories.map((subCategory) => (
                      <SelectItem key={subCategory.id} value={subCategory.id.toString()}>
                        {subCategory.name_ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category_id && (
                  <p className="text-sm text-destructive">{errors.category_id}</p>
                )}
              </div>
            </div>

            {/* Brand */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label>
                  العلامة التجارية <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.brand_id?.toString() || ''}
                  onValueChange={(value) => handleInputChange('brand_id', Number(value))}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className={errors.brand_id ? 'border-destructive' : ''}>
                    <SelectValue placeholder="اختر العلامة التجارية" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id.toString()}>
                        {brand.name_ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.brand_id && (
                  <p className="text-sm text-destructive">{errors.brand_id}</p>
                )}
              </div>

              {/* Is Published */}
              <div className="space-y-2">
                <Label>حالة النشر</Label>
                <div className="flex items-center gap-3 h-10">
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => handleInputChange('is_published', checked)}
                    disabled={isSubmitting}
                  />
                  <Label htmlFor="is_published" className="cursor-pointer">
                    {formData.is_published ? 'منشور' : 'مخفي'}
                  </Label>
                </div>
              </div>
            </div>

            {/* Meta Title */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="meta_title_ar">عنوان SEO بالعربية</Label>
                <Input
                  id="meta_title_ar"
                  value={formData.meta_title_ar}
                  onChange={(e) => handleInputChange('meta_title_ar', e.target.value)}
                  placeholder="عنوان صفحة المنتج للمحركات البحث"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_title_en">عنوان SEO بالإنجليزية</Label>
                <Input
                  id="meta_title_en"
                  value={formData.meta_title_en}
                  onChange={(e) => handleInputChange('meta_title_en', e.target.value)}
                  placeholder="Product page title for search engines"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Meta Description */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="meta_description_ar">وصف SEO بالعربية</Label>
                <Textarea
                  id="meta_description_ar"
                  value={formData.meta_description_ar}
                  onChange={(e) => handleInputChange('meta_description_ar', e.target.value)}
                  placeholder="وصف صفحة المنتج للمحركات البحث..."
                  disabled={isSubmitting}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_description_en">وصف SEO بالإنجليزية</Label>
                <Textarea
                  id="meta_description_en"
                  value={formData.meta_description_en}
                  onChange={(e) => handleInputChange('meta_description_en', e.target.value)}
                  placeholder="Product page description for search engines..."
                  disabled={isSubmitting}
                  rows={3}
                />
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4">
              <Label>صور المنتج</Label>

              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {existingImages.map((image, index) => (
                    <div key={`existing-${index}`} className="relative group">
                      <img
                        src={image.url}
                        alt={`Product ${index + 1}`}
                        className="h-24 w-full rounded-lg object-cover border border-border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute left-1 top-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemoveExistingImage(index)}
                        disabled={isSubmitting}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* New Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={`new-${index}`} className="relative group">
                      <img
                        src={preview}
                        alt={`New ${index + 1}`}
                        className="h-24 w-full rounded-lg object-cover border border-border border-dashed"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute left-1 top-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemoveNewImage(index)}
                        disabled={isSubmitting}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Area */}
              <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary">
                <label
                  htmlFor="images"
                  className="flex cursor-pointer flex-col items-center gap-2"
                >
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    اضغط لرفع صور
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PNG, JPG, GIF, SVG, WEBP (حد أقصى 10MB لكل صورة)
                  </span>
                  <input
                    type="file"
                    id="images"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isSubmitting}
                  />
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 pt-4">
              <Button type="submit" disabled={isSubmitting} className="min-w-[120px]">
                {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                {isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/products')}
                disabled={isSubmitting}
              >
                إلغاء
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
