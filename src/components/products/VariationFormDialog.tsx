import { ProductVariation, Color } from '@/types/api';
import { Size } from '@/types/size';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { VariationFormFields, VariationFormData } from './VariationFormFields';
import { Loader2 } from 'lucide-react';

interface VariationFormDialogProps {
  open: boolean;
  variation: ProductVariation | null;
  formData: VariationFormData;
  colors: Color[];
  sizes: Size[];
  errors: Partial<Record<keyof VariationFormData, string>>;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onChange: (field: keyof VariationFormData, value: string | number | boolean | null) => void;
  offerType: "value" | "percentage";
  onOfferTypeChange: (type: "value" | "percentage") => void;
}

export function VariationFormDialog({
  open,
  variation,
  formData,
  colors,
  sizes,
  errors,
  isSubmitting,
  onClose,
  onSubmit,
  onChange,
  offerType,
  onOfferTypeChange,
}: VariationFormDialogProps) {
  return (
    <Dialog 
      key={variation?.id || 'new'} 
      open={open} 
      onOpenChange={onClose}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {variation ? 'تعديل التنويع' : 'إضافة تنويع جديد'}
          </DialogTitle>
        </DialogHeader>

        <VariationFormFields
          formData={formData}
          colors={colors}
          sizes={sizes}
          errors={errors}
          isSubmitting={isSubmitting}
          onChange={onChange}
          offerType={offerType}
          onOfferTypeChange={onOfferTypeChange}
        />

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            {variation ? 'حفظ التعديلات' : 'إضافة'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
