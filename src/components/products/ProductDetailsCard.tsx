import { Product } from '@/types/api';
import { Package, Eye, EyeOff } from 'lucide-react';

interface ProductDetailsCardProps {
  product: Product;
}

export function ProductDetailsCard({ product }: ProductDetailsCardProps) {
  return (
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
  );
}
