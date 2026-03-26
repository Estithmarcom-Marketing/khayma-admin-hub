import { CustomTent, CustomTentStatus } from '@/types/customTent';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye } from 'lucide-react';

const statusConfig: Record<CustomTentStatus, { label: string; className: string }> = {
  pending: { label: 'قيد الانتظار', className: 'bg-warning/20 text-warning-foreground' },
  inprogress: { label: 'جاري التنفيذ', className: 'bg-primary/20 text-primary' },
  completed: { label: 'مكتمل', className: 'bg-success/20 text-success' },
};

interface CustomTentsTableProps {
  tents: CustomTent[];
  onView: (tent: CustomTent) => void;
}

export function CustomTentsTable({ tents, onView }: CustomTentsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">اسم العميل</TableHead>
          <TableHead className="text-right">رقم الهاتف</TableHead>
          <TableHead className="text-right">المقاس</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">تاريخ الطلب</TableHead>
          <TableHead className="text-right">الإجراءات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tents.map((tent) => {
          const status = statusConfig[tent.status] ?? { label: tent.status, className: '' };
          return (
            <TableRow key={tent.id}>
              <TableCell className="text-muted-foreground">{tent.id}</TableCell>
              <TableCell className="font-medium">{tent.user_name}</TableCell>
              <TableCell className="text-muted-foreground">{tent.phone}</TableCell>
              <TableCell>{tent.size}</TableCell>
              <TableCell>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}>
                  {status.label}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(tent.created_at).toLocaleDateString('ar-SA')}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onView(tent)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
