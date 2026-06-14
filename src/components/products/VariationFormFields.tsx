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
  offerType: "value" | "percentage";
  onOfferTypeChange: (type: "value" | "percentage") => void;
}

export function VariationFormFields({
  formData,
  colors,
  sizes,
  errors,
  isSubmitting,
  onChange,
  offerType,
  onOfferTypeChange,
}: VariationFormFieldsProps) {
  return (
    <div className="space-y-4 py-4">
      {/* Color and Size Selection */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>
            اللون <span className="text-destructive">*</span>
          </Label>
          <Select
            key={`color-${formData.color_id || "none"}`}
            value={formData.color_id?.toString() || ""}
            defaultValue={formData.color_id?.toString()}
            onValueChange={(value) => onChange("color_id", Number(value))}
            disabled={isSubmitting}
          >
            <SelectTrigger
              className={errors.color_id ? "border-destructive" : ""}
            >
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
          {errors.color_id && (
            <p className="text-sm text-destructive">{errors.color_id}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            المقاس <span className="text-destructive">*</span>
          </Label>
          <Select
            key={`size-${formData.size_id || "none"}`}
            value={formData.size_id?.toString() || ""}
            defaultValue={formData.size_id?.toString()}
            onValueChange={(value) => onChange("size_id", Number(value))}
            disabled={isSubmitting}
          >
            <SelectTrigger
              className={errors.size_id ? "border-destructive" : ""}
            >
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
      <div className="space-y-2">
        <Label>نوع الخصم</Label>
        <Select
          value={offerType}
          onValueChange={(value) => {
            const newType = value as "value" | "percentage";
            const price = Number(formData.price);
            const currentOffer = formData.offer;
            if (currentOffer && price > 0) {
              if (offerType === "value" && newType === "percentage") {
                const pct = (Number(currentOffer) / price) * 100;
                onChange("offer", pct.toFixed(2));
              } else if (offerType === "percentage" && newType === "value") {
                const val = price * (Number(currentOffer) / 100);
                onChange("offer", val.toFixed(2));
              }
            }
            onOfferTypeChange(newType);
          }}
          disabled={isSubmitting}
        >
          <SelectTrigger>
            <SelectValue placeholder="اختر نوع الخصم" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="value">قيمة (ر.س)</SelectItem>
            <SelectItem value="percentage">نسبة مئوية (%)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="offer">
            {offerType === "percentage"
              ? "نسبة الخصم (%)"
              : "قيمة الخصم (ر.س)"}
          </Label>
          <Input
            id="offer"
            type="number"
            min="0"
            step={offerType === "percentage" ? "1" : "0.01"}
            value={formData.offer}
            onChange={(e) => onChange("offer", e.target.value)}
            placeholder={offerType === "percentage" ? "0" : "0.00"}
            disabled={isSubmitting}
          />
          {offerType === "percentage" && formData.price && formData.offer && (
            <p className="text-xs text-muted-foreground">
              السعر النهائي:{" "}
              {(
                Number(formData.price) -
                (Number(formData.price) * Number(formData.offer)) / 100
              ).toLocaleString("ar-SA", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              ر.س
            </p>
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
