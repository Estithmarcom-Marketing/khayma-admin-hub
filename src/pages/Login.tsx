import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock, Mail, Loader2 } from 'lucide-react';
import logo from '@/assets/logo.png';

// Helper function to extract error message from API error
const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const data = error.response?.data;

    switch (status) {
      case 401:
        return 'البريد الإلكتروني أو كلمة المرور غير صحيحة';

      case 422:
        if (data?.errors) {
          const errors = Object.values(data.errors).flat() as string[];
          return errors.join(', ');
        }
        return data?.message || 'بيانات غير صحيحة';

      case 500:
        return 'خطأ في الخادم، يرجى المحاولة لاحقاً';

      default:
        if (data?.message) {
          return data.message;
        }
        if (!error.response && error.request) {
          return 'تعذر الاتصال بالخادم، يرجى التحقق من الاتصال بالإنترنت';
        }
        return error.message || 'حدث خطأ أثناء تسجيل الدخول';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'حدث خطأ أثناء تسجيل الدخول';
};

export default function Login() {
  const navigate = useNavigate();
  const { login, setLoading, isLoading } = useAuthStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (field: 'email' | 'password') => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);

    try {
      const response = await authService.login(formData);
      const { token, user } = response.data;

      login(user, token);
      toast.success(response.message || 'تم تسجيل الدخول بنجاح');
      navigate('/');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const renderHeader = () => (
    <div className="text-center">
      <img src={logo} alt="الخيمة" className="h-20 mx-auto mb-4" />
      <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
      <p className="text-muted-foreground mt-2">سجل دخولك للوصول إلى لوحة التحكم</p>
    </div>
  );

  const renderEmailField = () => (
    <div className="space-y-2">
      <Label htmlFor="email">البريد الإلكتروني</Label>
      <div className="relative">
        <Mail className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="email"
          type="email"
          placeholder="admin@khayma.com"
          value={formData.email}
          onChange={handleInputChange('email')}
          className="pr-10"
          dir="ltr"
          disabled={isLoading}
          autoComplete="email"
        />
      </div>
    </div>
  );

  const renderPasswordField = () => (
    <div className="space-y-2">
      <Label htmlFor="password">كلمة المرور</Label>
      <div className="relative">
        <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={formData.password}
          onChange={handleInputChange('password')}
          className="pr-10 pl-10"
          dir="ltr"
          disabled={isLoading}
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );

  const renderSubmitButton = () => (
    <Button type="submit" className="w-full" disabled={isLoading}>
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin ml-2" />
          جاري تسجيل الدخول...
        </>
      ) : (
        'تسجيل الدخول'
      )}
    </Button>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4" dir="rtl">
      <div className="w-full max-w-md space-y-8">
        {renderHeader()}

        <Card className="border-border shadow-lg">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl text-center">تسجيل الدخول</CardTitle>
            <CardDescription className="text-center">
              أدخل بيانات حسابك للمتابعة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {renderEmailField()}
              {renderPasswordField()}
              {renderSubmitButton()}
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} الخيمة. جميع الحقوق محفوظة.
        </p>
      </div>
    </div>
  );
}
