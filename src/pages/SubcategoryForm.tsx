import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { CreateCategoryRequest } from '@/types/category';
import { categoryService } from '@/services/categoryService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LoadingState } from '@/components/ui/loading-state';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, X, ArrowRight } from 'lucide-react';

export default function SubcategoryForm() {
  const { categoryId, subCategoryId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = !!subCategoryId;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parentCategoryName, setParentCategoryName] = useState('');

  const [formData, setFormData] = useState<CreateCategoryRequest>({
    name_ar: '',
    name_en: '',
    slug_ar: '',
    slug_en: '',
    description_ar: '',
    description_en: '',
    image: null,
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateCategoryRequest, string>>>({});

  const fetchData = useCallback(async () => {
    if (!categoryId) return;

    setIsLoading(true);
    try {
      const parentCategory = await categoryService.getById(Number(categoryId));
      setParentCategoryName(parentCategory.name_ar);

      if (isEdit && subCategoryId) {
        const subCategory = await categoryService.getById(Number(subCategoryId));
        setFormData({
          name_ar: subCategory.name_ar,
          name_en: subCategory.name_en,
          slug_ar: subCategory.slug_ar,
          slug_en: subCategory.slug_en,
          description_ar: subCategory.description_ar || '',
          description_en: subCategory.description_en || '',
          image: null,
        });
        setImagePreview(subCategory.image || null);
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في تحميل البيانات';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
      navigate('/categories');
    } finally {
      setIsLoading(false);
    }
  }, [categoryId, subCategoryId, isEdit, toast, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CreateCategoryRequest, string>> = {};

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !categoryId) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEdit && subCategoryId) {
        await categoryService.updateSubCategory(Number(categoryId), Number(subCategoryId), formData);
        toast({
          title: 'نجح',
          description: 'تم تحديث التصنيف الفرعي بنجاح',
        });
      } else {
        await categoryService.createSubCategory(Number(categoryId), formData);
        toast({
          title: 'نجح',
          description: 'تم إضافة التصنيف الفرعي بنجاح',
        });
      }

      navigate(`/categories/${categoryId}`);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        (isEdit ? 'فشل في تحديث التصنيف الفرعي' : 'فشل في إضافة التصنيف الفرعي');

      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CreateCategoryRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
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
      <AdminLayout title={isEdit ? 'تعديل التصنيف الفرعي' : 'إضافة تصنيف فرعي جديد'}>
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={isEdit ? 'تعديل التصنيف الفرعي' : 'إضافة تصنيف فرعي جديد'}>
      <div className="animate-fade-in">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(`/categories/${categoryId}`)}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            العودة لـ {parentCategoryName}
          </Button>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">
              التصنيف الأساسي: <span className="font-medium text-foreground">{parentCategoryName}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name_ar">
                  الاسم بالعربية <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name_ar"
                  value={formData.name_ar}
                  onChange={(e) => handleNameArChange(e.target.value)}
                  placeholder="مثال: هواتف ذكية"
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
                  placeholder="Example: Smartphones"
                  disabled={isSubmitting}
                  className={errors.name_en ? 'border-destructive' : ''}
                />
                {errors.name_en && (
                  <p className="text-sm text-destructive">{errors.name_en}</p>
                )}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="slug_ar">
                  الرابط بالعربية <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="slug_ar"
                  value={formData.slug_ar}
                  onChange={(e) => handleInputChange('slug_ar', e.target.value)}
                  placeholder="مثال: smartphones-ar"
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
                  placeholder="Example: smartphones"
                  disabled={isSubmitting}
                  className={errors.slug_en ? 'border-destructive' : ''}
                />
                {errors.slug_en && (
                  <p className="text-sm text-destructive">{errors.slug_en}</p>
                )}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="description_ar">الوصف بالعربية</Label>
                <Textarea
                  id="description_ar"
                  value={formData.description_ar}
                  onChange={(e) => handleInputChange('description_ar', e.target.value)}
                  placeholder="أدخل وصف التصنيف الفرعي بالعربية..."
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
                  placeholder="Enter subcategory description in English..."
                  disabled={isSubmitting}
                  rows={4}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">صورة التصنيف الفرعي</Label>
              {imagePreview ? (
                <div className="relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-48 w-auto rounded-lg object-cover border border-border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute left-2 top-2 h-8 w-8"
                    onClick={handleRemoveImage}
                    disabled={isSubmitting}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-12 transition-colors hover:border-primary">
                  <label
                    htmlFor="image"
                    className="flex cursor-pointer flex-col items-center gap-2"
                  >
                    <Upload className="h-12 w-12 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      اضغط لرفع صورة
                    </span>
                    <span className="text-xs text-muted-foreground">
                      PNG, JPG, GIF, SVG, WEBP (حد أقصى 10MB)
                    </span>
                    <input
                      type="file"
                      id="image"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 pt-4">
              <Button type="submit" disabled={isSubmitting} className="min-w-[120px]">
                {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                {isEdit ? 'حفظ التعديلات' : 'إضافة التصنيف الفرعي'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/categories/${categoryId}`)}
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
