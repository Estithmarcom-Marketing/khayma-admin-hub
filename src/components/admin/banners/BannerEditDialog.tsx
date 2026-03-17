import { useState, useEffect } from 'react';
import { Banner, UpdateBannerRequest } from '@/types/api';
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
import { Switch } from '@/components/ui/switch';
import { Loader2, Upload, X } from 'lucide-react';

interface NewImagePreview {
  file: File;
  previewUrl: string;
}

interface BannerEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UpdateBannerRequest) => Promise<void>;
  banner: Banner | null;
  isLoading?: boolean;
}

export function BannerEditDialog({
  open,
  onOpenChange,
  onSubmit,
  banner,
  isLoading = false,
}: BannerEditDialogProps) {
  const [redirectUrl, setRedirectUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [newImages, setNewImages] = useState<NewImagePreview[]>([]);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    if (banner) {
      setRedirectUrl(banner.redirect_url ?? '');
      setIsActive(banner.is_active);
    }
    setNewImages([]);
    setUrlError('');
  }, [banner, open]);

  const validateForm = (): boolean => {
    if (redirectUrl && !/^https?:\/\/.+/.test(redirectUrl)) {
      setUrlError('يرجى إدخال رابط صحيح يبدأ بـ http:// أو https://');
      return false;
    }
    setUrlError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    await onSubmit({
      redirect_url: redirectUrl || undefined,
      is_active: isActive,
      banners: newImages.length > 0 ? newImages.map((p) => p.file) : undefined,
    });
  };

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const previews: NewImagePreview[] = files.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setNewImages((prev) => [...prev, ...previews]);
    e.target.value = '';
  };

  const handleRemoveNewImage = (index: number) => {
    setNewImages((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const existingImages = banner?.banners ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تعديل البنر</DialogTitle>
          <DialogDescription>
            {banner?.title_ar} — {banner?.title_en}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Active Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">تفعيل البنر</Label>
              <p className="text-xs text-muted-foreground">عرض البنر للزوار في الموقع</p>
            </div>
            <Switch
              checked={isActive}
              onCheckedChange={setIsActive}
              disabled={isLoading}
            />
          </div>

          {/* Redirect URL */}
          <div className="space-y-2">
            <Label htmlFor="redirect_url">رابط الإعادة (اختياري)</Label>
            <Input
              id="redirect_url"
              type="url"
              value={redirectUrl}
              onChange={(e) => {
                setRedirectUrl(e.target.value);
                if (urlError) setUrlError('');
              }}
              placeholder="https://example.com/page"
              disabled={isLoading}
              className={urlError ? 'border-destructive' : ''}
            />
            {urlError && <p className="text-sm text-destructive">{urlError}</p>}
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="space-y-2">
              <Label>الصور الحالية</Label>
              <div className="grid grid-cols-3 gap-2">
                {existingImages.map((img) => (
                  <div key={img.id} className="aspect-video overflow-hidden rounded-md bg-muted">
                    <img src={img.url} alt={img.name} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Images Upload */}
          <div className="space-y-2">
            <Label>إضافة صور جديدة</Label>

            {newImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-2">
                {newImages.map((preview, index) => (
                  <div key={index} className="relative group aspect-video">
                    <img
                      src={preview.previewUrl}
                      alt="preview"
                      className="h-full w-full rounded-md object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveNewImage(index)}
                      className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground hover:bg-destructive/90 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <Label
              htmlFor="new-images"
              className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input bg-background px-4 py-3 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Upload className="h-4 w-4" />
              اختر صور للرفع (يمكن اختيار أكثر من صورة)
            </Label>
            <Input
              id="new-images"
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/gif,image/svg+xml,image/webp"
              multiple
              onChange={handleImagesChange}
              className="hidden"
              disabled={isLoading}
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
              حفظ التعديلات
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
