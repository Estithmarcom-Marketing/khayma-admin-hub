import { Color } from '@/types/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';

interface ColorCardProps {
  color: Color;
  onEdit: (color: Color) => void;
  onDelete: (color: Color) => void;
}

export function ColorCard({ color, onEdit, onDelete }: ColorCardProps) {
  return (
    <Card className="transition-all duration-200 hover:shadow-card-hover">
      <CardContent className="p-3">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 flex-shrink-0 rounded-lg border-2 border-border shadow-sm"
            style={{ backgroundColor: color.code }}
            aria-label={`Color preview: ${color.code}`}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate">
              {color.name_ar}
            </h3>
            <p className="text-xs text-muted-foreground truncate">
              {color.name_en}
            </p>
            <p className="text-xs font-mono text-muted-foreground">
              {color.code}
            </p>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onEdit(color)}
              aria-label={`Edit ${color.name_ar}`}
            >
              <Edit className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={() => onDelete(color)}
              aria-label={`Delete ${color.name_ar}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
