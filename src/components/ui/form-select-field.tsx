import * as React from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface SelectOption {
  value: string;
  label: React.ReactNode;
}

export interface FormSelectFieldProps {
  id: string;
  label: string;
  options: SelectOption[];
  value: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  onValueChange: (value: string) => void;
}

export function FormSelectField({
  id,
  label,
  options,
  value,
  placeholder,
  error,
  required,
  disabled,
  onValueChange,
}: FormSelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive mr-1">*</span>}
      </Label>
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger id={id} className={error ? 'border-destructive' : ''}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
