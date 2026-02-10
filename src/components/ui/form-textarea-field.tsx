import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export interface FormTextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
}

export function FormTextareaField({ id, label, error, required, ...props }: FormTextareaFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive mr-1">*</span>}
      </Label>
      <Textarea id={id} {...props} />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
