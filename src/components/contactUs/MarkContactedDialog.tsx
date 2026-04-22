import { ContactMessage } from "@/types/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";

interface MarkContactedDialogProps {
  open: boolean;
  message: ContactMessage | null;
  action?: "mark" | "cancel";
  isLoading: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}

export function MarkContactedDialog({
  open,
  message,
  action = "mark",
  isLoading,
  onConfirm,
  onOpenChange,
}: MarkContactedDialogProps) {
  const isMark = action === "mark";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isMark ? "تحديد كمتواصل" : "إلغاء حالة المتواصل"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isMark ? (
              <>
                هل أنت متأكد من أنك تواصلت مع <strong>{message?.name}</strong>؟
              </>
            ) : (
              <>
                هل أنت متأكد من إلغاء حالة التواصل مع{" "}
                <strong>{message?.name}</strong>؟
              </>
            )}
            <div className="mt-3 space-y-2 rounded-lg bg-muted p-3 text-sm">
              <p>
                <span className="font-medium">الاسم:</span> {message?.name}
              </p>
              <p>
                <span className="font-medium">الهاتف:</span> {message?.phone}
              </p>
              <p>
                <span className="font-medium">الرسالة:</span>
              </p>
              <p className="line-clamp-3 text-muted-foreground">
                {message?.message}
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className={
              isMark
                ? "bg-green-600 hover:bg-green-700"
                : "bg-yellow-600 hover:bg-yellow-700"
            }
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isMark ? "تأكيد التواصل" : "تأكيد الإلغاء"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
