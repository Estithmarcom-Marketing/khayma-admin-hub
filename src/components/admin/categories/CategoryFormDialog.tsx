import { useState, useEffect } from 'react';
import { Category, CreateCategoryRequest } from '@/types/category';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Upload, X } from 'lucide-react';

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateCategoryRequest) => Promise<void>;
  category?: Category | null;
  isLoading?: boolean;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  onSubmit,
  category,
  isLoading = false,
}: CategoryFormDialogProps) {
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

  useEffect(() => {
    if (category) {
      setFormData({
        name_ar: category.name_ar,
        name_en: category.name_en,
        slug_ar: category.slug_ar,
        slug_en: category.slug_en,
        description_ar: category.description_ar || '',
        description_en: category.description_en || '',
        image: null,
      });
      setImagePreview(category.image || null);
    } else {
      setFormData({
        name_ar: '',
        name_en: '',
        slug_ar: '',
        slug_en: '',
        description_ar: '',
        description_en: '',
        image: null,
      });
      setImagePreview(null);
    }
    setErrors({});
  }, [category, open]);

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

    if (!validateForm()) {
      return;
    }

    await onSubmit(formData);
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
    if (!category && !formData.slug_ar) {
      handleInputChange('slug_ar', generateSlug(value));
    }
  };

  const handleNameEnChange = (value: string) => {
    handleInputChange('name_en', value);
    if (!category && !formData.slug_en) {
      handleInputChange('slug_en', generateSlug(value));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{category ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}</DialogTitle>
          <DialogDescription>
            {category
              ? 'قم بتعديل بيانات التصنيف أدناه'
              : 'أدخل بيانات التصنيف الجديد'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name_ar">الاسم بالعربية *</Label>
              <Input
                id="name_ar"
                value={formData.name_ar}
                onChange={(e) => handleNameArChange(e.target.value)}
                placeholder="مثال: إلكترونيات"
                disabled={isLoading}
                className={errors.name_ar ? 'border-destructive' : ''}
              />
              {errors.name_ar && (
                <p className="text-sm text-destructive">{errors.name_ar}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name_en">الاسم بالإنجليزية *</Label>
              <Input
                id="name_en"
                value={formData.name_en}
                onChange={(e) => handleNameEnChange(e.target.value)}
                placeholder="Example: Electronics"
                disabled={isLoading}
                className={errors.name_en ? 'border-destructive' : ''}
              />
              {errors.name_en && (
                <p className="text-sm text-destructive">{errors.name_en}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="slug_ar">الرابط بالعربية *</Label>
              <Input
                id="slug_ar"
                value={formData.slug_ar}
                onChange={(e) => handleInputChange('slug_ar', e.target.value)}
                placeholder="مثال: electronics-ar"
                disabled={isLoading}
                className={errors.slug_ar ? 'border-destructive' : ''}
              />
              {errors.slug_ar && (
                <p className="text-sm text-destructive">{errors.slug_ar}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug_en">الرابط بالإنجليزية *</Label>
              <Input
                id="slug_en"
                value={formData.slug_en}
                onChange={(e) => handleInputChange('slug_en', e.target.value)}
                placeholder="Example: electronics"
                disabled={isLoading}
                className={errors.slug_en ? 'border-destructive' : ''}
              />
              {errors.slug_en && (
                <p className="text-sm text-destructive">{errors.slug_en}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="description_ar">الوصف بالعربية</Label>
              <Textarea
                id="description_ar"
                value={formData.description_ar}
                onChange={(e) => handleInputChange('description_ar', e.target.value)}
                placeholder="أدخل وصف التصنيف بالعربية..."
                disabled={isLoading}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description_en">الوصف بالإنجليزية</Label>
              <Textarea
                id="description_en"
                value={formData.description_en}
                onChange={(e) => handleInputChange('description_en', e.target.value)}
                placeholder="Enter category description in English..."
                disabled={isLoading}
                rows={3}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">صورة التصنيف</Label>
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-32 w-full rounded-lg object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute left-2 top-2 h-8 w-8"
                  onClick={handleRemoveImage}
                  disabled={isLoading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-6">
                <label
                  htmlFor="image"
                  className="flex cursor-pointer flex-col items-center gap-2"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    اضغط لرفع صورة
                  </span>
                  <input
                    type="file"
                    id="image"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isLoading}
                  />
                </label>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              {category ? 'حفظ التعديلات' : 'إضافة التصنيف'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
