import { useRef } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Upload, Download } from 'lucide-react';
import { toast } from 'sonner';

interface ExcelActionsProps<T> {
  data: T[];
  columns: { key: keyof T; header: string }[];
  filename: string;
  onImport: (data: Record<string, unknown>[]) => void;
}

export function ExcelActions<T extends Record<string, unknown>>({ 
  data, 
  columns, 
  filename, 
  onImport 
}: ExcelActionsProps<T>) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const exportData = data.map(item => {
      const row: Record<string, unknown> = {};
      columns.forEach(col => {
        row[col.header] = item[col.key];
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    
    // Auto-size columns
    const colWidths = columns.map(col => ({
      wch: Math.max(col.header.length, 15)
    }));
    worksheet['!cols'] = colWidths;

    XLSX.writeFile(workbook, `${filename}.xlsx`);
    toast.success('تم تصدير البيانات بنجاح');
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        onImport(jsonData as Record<string, unknown>[]);
        toast.success(`تم استيراد ${jsonData.length} سجل بنجاح`);
      } catch {
        toast.error('حدث خطأ أثناء قراءة الملف');
      }
    };
    reader.readAsArrayBuffer(file);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleImport}
        className="hidden"
      />
      <Button 
        variant="outline" 
        className="gap-2"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="h-4 w-4" />
        استيراد
      </Button>
      <Button 
        variant="outline" 
        className="gap-2"
        onClick={handleExport}
      >
        <Download className="h-4 w-4" />
        تصدير
      </Button>
    </div>
  );
}
