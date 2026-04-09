import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';

export interface FormRichTextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  required?: boolean;
  dir?: 'ltr' | 'rtl';
}

export function FormRichTextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  disabled,
  error,
  required,
  dir,
}: FormRichTextFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive mr-1">*</span>}
      </Label>
      <RichTextEditor
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        dir={dir}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
