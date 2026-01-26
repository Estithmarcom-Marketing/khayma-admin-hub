import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, HelpCircle } from 'lucide-react';
import { CommonQuestion, CreateCommonQuestionRequest } from '@/types/api';

interface CommonQuestionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateCommonQuestionRequest) => Promise<void>;
  commonQuestion?: CommonQuestion | null;
  isLoading?: boolean;
}

export function CommonQuestionFormDialog({
  open,
  onOpenChange,
  onSubmit,
  commonQuestion,
  isLoading = false,
}: CommonQuestionFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCommonQuestionRequest>({
    defaultValues: {
      question_ar: '',
      question_en: '',
      answer_ar: '',
      answer_en: '',
    },
  });

  useEffect(() => {
    if (commonQuestion) {
      reset({
        question_ar: commonQuestion.question_ar,
        question_en: commonQuestion.question_en,
        answer_ar: commonQuestion.answer_ar,
        answer_en: commonQuestion.answer_en,
      });
    } else {
      reset({
        question_ar: '',
        question_en: '',
        answer_ar: '',
        answer_en: '',
      });
    }
  }, [commonQuestion, reset]);

  const handleFormSubmit = async (data: CreateCommonQuestionRequest) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <HelpCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>
                {commonQuestion ? 'تعديل السؤال الشائع' : 'إضافة سؤال شائع جديد'}
              </DialogTitle>
              <DialogDescription>
                {commonQuestion ? 'تعديل بيانات السؤال الشائع' : 'أضف سؤالاً شائعاً جديداً'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question_ar">السؤال بالعربية *</Label>
            <Input
              id="question_ar"
              {...register('question_ar', {
                required: 'السؤال بالعربية مطلوب',
                maxLength: { value: 255, message: 'السؤال يجب ألا يتجاوز 255 حرف' },
              })}
              placeholder="مثال: ما هي طرق الدفع المتاحة؟"
              className={errors.question_ar ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.question_ar && (
              <p className="text-sm text-destructive">{errors.question_ar.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="question_en">السؤال بالإنجليزية *</Label>
            <Input
              id="question_en"
              {...register('question_en', {
                required: 'السؤال بالإنجليزية مطلوب',
                maxLength: { value: 255, message: 'السؤال يجب ألا يتجاوز 255 حرف' },
              })}
              placeholder="e.g., What are the available payment methods?"
              className={errors.question_en ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.question_en && (
              <p className="text-sm text-destructive">{errors.question_en.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="answer_ar">الإجابة بالعربية *</Label>
            <Textarea
              id="answer_ar"
              {...register('answer_ar', {
                required: 'الإجابة بالعربية مطلوبة',
                maxLength: { value: 1000, message: 'الإجابة يجب ألا تتجاوز 1000 حرف' },
              })}
              placeholder="أدخل الإجابة بالعربية..."
              className={errors.answer_ar ? 'border-destructive' : ''}
              disabled={isLoading}
              rows={4}
            />
            {errors.answer_ar && (
              <p className="text-sm text-destructive">{errors.answer_ar.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="answer_en">الإجابة بالإنجليزية *</Label>
            <Textarea
              id="answer_en"
              {...register('answer_en', {
                required: 'الإجابة بالإنجليزية مطلوبة',
                maxLength: { value: 1000, message: 'الإجابة يجب ألا تتجاوز 1000 حرف' },
              })}
              placeholder="Enter answer in English..."
              className={errors.answer_en ? 'border-destructive' : ''}
              disabled={isLoading}
              rows={4}
            />
            {errors.answer_en && (
              <p className="text-sm text-destructive">{errors.answer_en.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              {commonQuestion ? 'حفظ التعديلات' : 'إضافة السؤال'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
