import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Store, Globe, CreditCard, Truck, Bell } from 'lucide-react';

export default function Settings() {
  return (
    <AdminLayout title="الإعدادات">
      <div className="animate-fade-in">
        <Tabs defaultValue="store" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="store" className="gap-2">
              <Store className="h-4 w-4" />
              <span className="hidden sm:inline">المتجر</span>
            </TabsTrigger>
            <TabsTrigger value="localization" className="gap-2">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">اللغة والعملة</span>
            </TabsTrigger>
            <TabsTrigger value="payment" className="gap-2">
              <CreditCard className="h-4 w-4" />
              <span className="hidden sm:inline">الدفع</span>
            </TabsTrigger>
            <TabsTrigger value="shipping" className="gap-2">
              <Truck className="h-4 w-4" />
              <span className="hidden sm:inline">الشحن</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">الإشعارات</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="store">
            <Card>
              <CardHeader>
                <CardTitle>معلومات المتجر</CardTitle>
                <CardDescription>قم بتحديث معلومات متجرك الأساسية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="store-name-ar">اسم المتجر (عربي)</Label>
                    <Input id="store-name-ar" defaultValue="الخيمة" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-name-en">اسم المتجر (إنجليزي)</Label>
                    <Input id="store-name-en" defaultValue="Al-Khayma" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="store-description">وصف المتجر</Label>
                  <Textarea
                    id="store-description"
                    placeholder="أضف وصفاً لمتجرك..."
                    rows={4}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="store-email">البريد الإلكتروني</Label>
                    <Input id="store-email" type="email" placeholder="info@alkhayma.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-phone">رقم الهاتف</Label>
                    <Input id="store-phone" type="tel" placeholder="+966501234567" dir="ltr" />
                  </div>
                </div>
                <Button>حفظ التغييرات</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="localization">
            <Card>
              <CardHeader>
                <CardTitle>اللغة والعملة</CardTitle>
                <CardDescription>إعدادات اللغة والعملة الافتراضية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>اللغة الافتراضية</Label>
                    <Input defaultValue="العربية" disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>العملة</Label>
                    <Input defaultValue="ريال سعودي (SAR)" disabled />
                  </div>
                </div>
                <Button>حفظ التغييرات</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment">
            <Card>
              <CardHeader>
                <CardTitle>بوابات الدفع</CardTitle>
                <CardDescription>إدارة طرق الدفع المتاحة</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">سيتم إضافة إعدادات الدفع قريباً...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shipping">
            <Card>
              <CardHeader>
                <CardTitle>إعدادات الشحن</CardTitle>
                <CardDescription>إدارة طرق ومناطق الشحن</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">سيتم إضافة إعدادات الشحن قريباً...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>الإشعارات</CardTitle>
                <CardDescription>إدارة إعدادات الإشعارات</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">سيتم إضافة إعدادات الإشعارات قريباً...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
