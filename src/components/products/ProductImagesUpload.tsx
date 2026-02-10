import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface ProductImagesUploadProps {
  existingImages: Array<{ name: string; url: string }>;
  imagePreviews: string[];
  isSubmitting: boolean;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveExisting: (index: number) => void;
  onRemoveNew: (index: number) => void;
}

export function ProductImagesUpload({
  existingImages,
  imagePreviews,
  isSubmitting,
  onImageChange,
  onRemoveExisting,
  onRemoveNew,
}: ProductImagesUploadProps) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
        صور المنتج
      </h3>

      {existingImages.length > 0 && (
        <div>
          <Label className="mb-2 block text-xs text-muted-foreground">الصور الحالية</Label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {existingImages.map((image, index) => (
              <div key={`existing-${index}`} className="group relative">
                <img
                  src={image.url}
                  alt={image.name}
                  className="h-24 w-full rounded-lg border border-border object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute left-1 top-1 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={() => onRemoveExisting(index)}
                  disabled={isSubmitting}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {imagePreviews.length > 0 && (
        <div>
          <Label className="mb-2 block text-xs text-muted-foreground">صور جديدة</Label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {imagePreviews.map((preview, index) => (
              <div key={`new-${index}`} className="group relative">
                <img
                  src={preview}
                  alt={`New image ${index + 1}`}
                  className="h-24 w-full rounded-lg border border-dashed border-border object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute left-1 top-1 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={() => onRemoveNew(index)}
                  disabled={isSubmitting}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary">
        <label htmlFor="images" className="flex cursor-pointer flex-col items-center gap-2">
          <Upload className="h-10 w-10 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">اضغط لرفع صور</span>
          <span className="text-xs text-muted-foreground">
            PNG, JPG, GIF, SVG, WEBP (حد أقصى 10MB لكل صورة)
          </span>
          <input
            type="file"
            id="images"
            accept="image/*"
            multiple
            onChange={onImageChange}
            className="hidden"
            disabled={isSubmitting}
          />
        </label>
      </div>
    </section>
  );
}
