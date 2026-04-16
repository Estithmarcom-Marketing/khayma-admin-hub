import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface ExportExcelButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function ExportExcelButton({ onClick, disabled, isLoading }: ExportExcelButtonProps) {
  return (
    <Button
      className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      <Download className="h-4 w-4" />
      {isLoading ? 'جاري التصدير...' : 'تصدير Excel'}
    </Button>
  );
}
