import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export interface FormSwitchFieldProps {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function FormSwitchField({ id, label, checked, disabled, onCheckedChange }: FormSwitchFieldProps) {
  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      <Label htmlFor={id} className="cursor-pointer">
        {label}
      </Label>
    </div>
  );
}
