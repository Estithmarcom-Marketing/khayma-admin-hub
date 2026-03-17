import { Banner } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, ImageOff, Link } from 'lucide-react';

const POSITION_LABELS: Record<string, string> = {
  main: 'رئيسي',
  top_right: 'أعلى اليمين',
  top_left: 'أعلى اليسار',
  bottom_right: 'أسفل اليمين',
  bottom_left: 'أسفل اليسار',
};

const getPositionLabel = (position: string) =>
  POSITION_LABELS[position] ?? position;

interface BannerCardProps {
  banner: Banner;
  onEdit: (banner: Banner) => void;
}

export function BannerCard({ banner, onEdit }: BannerCardProps) {
  const images = banner.banners ?? [];

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="font-semibold text-base truncate">{banner.title_ar}</p>
          <p className="text-sm text-muted-foreground truncate">{banner.title_en}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <Badge variant="outline" className="text-xs">
            {getPositionLabel(banner.position)}
          </Badge>
          <Badge
            className={`text-xs ${
              banner.is_active
                ? 'bg-green-100 text-green-700 border-green-200'
                : 'bg-muted text-muted-foreground border-border'
            }`}
            variant="outline"
          >
            {banner.is_active ? 'مفعّل' : 'معطّل'}
          </Badge>
        </div>
      </div>

      {/* Redirect URL */}
      {banner.redirect_url && (
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground min-w-0">
          <Link className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{banner.redirect_url}</span>
        </div>
      )}

      {/* Images */}
      <div>
        {images.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {images.slice(0, 6).map((img) => (
              <div key={img.id} className="aspect-video overflow-hidden rounded-md bg-muted">
                <img
                  src={img.url}
                  alt={img.name}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
            {images.length > 6 && (
              <div className="aspect-video rounded-md bg-muted flex items-center justify-center">
                <span className="text-sm text-muted-foreground">+{images.length - 6}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-20 items-center justify-center rounded-md border border-dashed border-border bg-muted/50 gap-2 text-muted-foreground">
            <ImageOff className="h-4 w-4" />
            <span className="text-sm">لا توجد صور</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <Button
        size="sm"
        variant="outline"
        className="w-full gap-2"
        onClick={() => onEdit(banner)}
      >
        <Pencil className="h-3.5 w-3.5" />
        تعديل
      </Button>
    </div>
  );
}
