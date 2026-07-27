import { Color } from "@/types/api";
import { Size } from "@/types/size";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface VariationFormData {
  color_id: number | null;
  size_id: number | null;
  sku: string;
  price: string;
  stock_quantity: string;
  is_active: boolean;
  tax: string;
  offer: string;
  offer_started_date: string;
  offer_expired_date: string;
}

interface VariationFormFieldsProps {
  formData: VariationFormData;
  colors: Color[];
  sizes: Size[];
  errors: Partial<Record<keyof VariationFormData, string>>;
  isSubmitting: boolean;
  onChange: (
    field: keyof VariationFormData,
    value: string | number | boolean | null,
  ) => void;
}

export function VariationFormFields({
  formData,
  colors,
  sizes,
  errors,
  isSubmitting,
  onChange,
}: VariationFormFieldsProps) {
  return (
    <div className="space-y-4 py-4">
      {/* Color and Size Selection */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>اللون</Label>
          <Select
            key={`color-${formData.color_id || "none"}`}
            value={formData.color_id?.toString() || ""}
            defaultValue={formData.color_id?.toString()}
            onValueChange={(value) =>
              onChange("color_id", value === "none" ? null : Number(value))
            }
            disabled={isSubmitting}
          >
            <SelectTrigger
              className={errors.color_id ? "border-destructive" : ""}
            >
              <SelectValue placeholder="اختر اللون" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">بلا لون</SelectItem>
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
          {errors.color_id && (
            <p className="text-sm text-destructive">{errors.color_id}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>المقاس</Label>
          <Select
            key={`size-${formData.size_id || "none"}`}
            value={formData.size_id?.toString() || ""}
            defaultValue={formData.size_id?.toString()}
            onValueChange={(value) =>
              onChange("size_id", value === "none" ? null : Number(value))
            }
            disabled={isSubmitting}
          >
            <SelectTrigger
              className={errors.size_id ? "border-destructive" : ""}
            >
              <SelectValue placeholder="اختر المقاس" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">بلا حجم</SelectItem>
              {sizes.map((size) => (
                <SelectItem key={size.id} value={size.id.toString()}>
                  {size.name_ar}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.size_id && (
            <p className="text-sm text-destructive">{errors.size_id}</p>
          )}
        </div>
      </div>

      {/* SKU */}
      <div className="space-y-2">
        <Label htmlFor="sku">
          رمز المنتج (SKU) <span className="text-destructive">*</span>
        </Label>
        <Input
          id="sku"
          value={formData.sku}
          onChange={(e) => onChange("sku", e.target.value)}
          placeholder="مثال: PROD-001-BLK-M"
          disabled={isSubmitting}
          className={errors.sku ? "border-destructive" : ""}
        />
        {errors.sku && <p className="text-sm text-destructive">{errors.sku}</p>}
      </div>

      {/* Price, Stock, and Tax */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="price">
            السعر (ر.س) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={(e) => onChange("price", e.target.value)}
            placeholder="0.00"
            disabled={isSubmitting}
            className={errors.price ? "border-destructive" : ""}
          />
          {errors.price && (
            <p className="text-sm text-destructive">{errors.price}</p>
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
            value={formData.stock_quantity}
            onChange={(e) => onChange("stock_quantity", e.target.value)}
            placeholder="0"
            disabled={isSubmitting}
            className={errors.stock_quantity ? "border-destructive" : ""}
          />
          {errors.stock_quantity && (
            <p className="text-sm text-destructive">{errors.stock_quantity}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tax">الضريبة (ر.س)</Label>
          <Input
            id="tax"
            type="number"
            min="0"
            step="0.01"
            value={formData.tax}
            onChange={(e) => onChange("tax", e.target.value)}
            placeholder="0.00"
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Discount / Offer */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="offer">السعر بعد الخصم (ر.س)</Label>
          <Input
            id="offer"
            type="number"
            min="0"
            step="0.01"
            value={formData.offer}
            onChange={(e) => onChange("offer", e.target.value)}
            placeholder="0.00"
            disabled={isSubmitting}
            className={errors.offer ? "border-destructive" : ""}
          />
          {errors.offer && (
            <p className="text-sm text-destructive">{errors.offer}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="offer_started_date">بداية العرض</Label>
          <Input
            id="offer_started_date"
            type="date"
            value={formData.offer_started_date}
            onChange={(e) => onChange("offer_started_date", e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="offer_expired_date">نهاية العرض</Label>
          <Input
            id="offer_expired_date"
            type="date"
            value={formData.offer_expired_date}
            onChange={(e) => onChange("offer_expired_date", e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Active Status */}
      <div className="flex items-center gap-3">
        <Switch
          id="is_active"
          checked={formData.is_active}
          onCheckedChange={(checked) => onChange("is_active", checked)}
          disabled={isSubmitting}
        />
        <Label htmlFor="is_active" className="cursor-pointer">
          تنويع فعال
        </Label>
      </div>
    </div>
  );
}
