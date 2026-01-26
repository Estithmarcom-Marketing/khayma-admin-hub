import { useState, useEffect } from 'react';
import { Brand, CreateBrandRequest } from '@/types/api';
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

interface BrandFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateBrandRequest) => Promise<void>;
  brand?: Brand | null;
  isLoading?: boolean;
}

export function BrandFormDialog({
  open,
  onOpenChange,
  onSubmit,
  brand,
  isLoading = false,
}: BrandFormDialogProps) {
  const [formData, setFormData] = useState<CreateBrandRequest>({
    name_ar: '',
    name_en: '',
    description_ar: '',
    description_en: '',
    slug_ar: '',
    slug_en: '',
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateBrandRequest, string>>>({});

  useEffect(() => {
    if (brand) {
      setFormData({
        name_ar: brand.name_ar,
        name_en: brand.name_en,
        description_ar: brand.description_ar || '',
        description_en: brand.description_en || '',
        slug_ar: brand.slug_ar || '',
        slug_en: brand.slug_en || '',
      });
      setImagePreview(brand.image || null);
    } else {
      setFormData({
        name_ar: '',
        name_en: '',
        description_ar: '',
        description_en: '',
        slug_ar: '',
        slug_en: '',
      });
      setImagePreview(null);
    }
    setErrors({});
  }, [brand, open]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CreateBrandRequest, string>> = {};

    if (!formData.name_ar.trim()) {
      newErrors.name_ar = 'الاسم بالعربية مطلوب';
    }

    if (!formData.name_en.trim()) {
      newErrors.name_en = 'الاسم بالإنجليزية مطلوب';
    }

    if (!formData.slug_ar?.trim()) {
      newErrors.slug_ar = 'الرابط بالعربية مطلوب';
    }

    if (!formData.slug_en?.trim()) {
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

  const handleInputChange = (field: keyof CreateBrandRequest, value: string) => {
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
    setFormData((prev) => {
      const newData = { ...prev };
      delete newData.image;
      return newData;
    });
    setImagePreview(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{brand ? 'تعديل العلامة التجارية' : 'إضافة علامة تجارية جديدة'}</DialogTitle>
          <DialogDescription>
            {brand
              ? 'قم بتعديل بيانات العلامة التجارية أدناه'
              : 'أدخل بيانات العلامة التجارية الجديدة'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">الصورة</Label>
            <div className="flex items-center gap-4">
              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground hover:bg-destructive/90"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <Label
                htmlFor="image"
                className="flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
              >
                <Upload className="h-4 w-4" />
                {imagePreview ? 'تغيير الصورة' : 'رفع صورة'}
              </Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Name Arabic */}
          <div className="space-y-2">
            <Label htmlFor="name_ar">الاسم بالعربية *</Label>
            <Input
              id="name_ar"
              value={formData.name_ar}
              onChange={(e) => handleInputChange('name_ar', e.target.value)}
              placeholder="مثال: نايك"
              disabled={isLoading}
              className={errors.name_ar ? 'border-destructive' : ''}
            />
            {errors.name_ar && (
              <p className="text-sm text-destructive">{errors.name_ar}</p>
            )}
          </div>

          {/* Name English */}
          <div className="space-y-2">
            <Label htmlFor="name_en">الاسم بالإنجليزية *</Label>
            <Input
              id="name_en"
              value={formData.name_en}
              onChange={(e) => handleInputChange('name_en', e.target.value)}
              placeholder="Example: Nike"
              disabled={isLoading}
              className={errors.name_en ? 'border-destructive' : ''}
            />
            {errors.name_en && (
              <p className="text-sm text-destructive">{errors.name_en}</p>
            )}
          </div>

          {/* Slug Arabic */}
          <div className="space-y-2">
            <Label htmlFor="slug_ar">الرابط بالعربية *</Label>
            <Input
              id="slug_ar"
              value={formData.slug_ar}
              onChange={(e) => handleInputChange('slug_ar', e.target.value)}
              placeholder="مثال: نايك"
              disabled={isLoading}
              className={errors.slug_ar ? 'border-destructive' : ''}
            />
            {errors.slug_ar && (
              <p className="text-sm text-destructive">{errors.slug_ar}</p>
            )}
          </div>

          {/* Slug English */}
          <div className="space-y-2">
            <Label htmlFor="slug_en">الرابط بالإنجليزية *</Label>
            <Input
              id="slug_en"
              value={formData.slug_en}
              onChange={(e) => handleInputChange('slug_en', e.target.value)}
              placeholder="example: nike"
              disabled={isLoading}
              className={errors.slug_en ? 'border-destructive' : ''}
            />
            {errors.slug_en && (
              <p className="text-sm text-destructive">{errors.slug_en}</p>
            )}
          </div>

          {/* Description Arabic */}
          <div className="space-y-2">
            <Label htmlFor="description_ar">الوصف بالعربية</Label>
            <Textarea
              id="description_ar"
              value={formData.description_ar}
              onChange={(e) => handleInputChange('description_ar', e.target.value)}
              placeholder="أدخل وصف العلامة التجارية بالعربية..."
              disabled={isLoading}
              rows={3}
            />
          </div>

          {/* Description English */}
          <div className="space-y-2">
            <Label htmlFor="description_en">الوصف بالإنجليزية</Label>
            <Textarea
              id="description_en"
              value={formData.description_en}
              onChange={(e) => handleInputChange('description_en', e.target.value)}
              placeholder="Enter brand description in English..."
              disabled={isLoading}
              rows={3}
            />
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
              {brand ? 'حفظ التعديلات' : 'إضافة العلامة التجارية'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
