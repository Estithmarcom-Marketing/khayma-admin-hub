import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { Store, Share2 } from "lucide-react";
import { settingService } from "@/services/settingService";
import { CreateOrUpdateSettingRequest } from "@/types/api";
import { useToast } from "@/hooks/use-toast";
import { ImageUploader } from "@/components/image-uploader";
import { useLayout } from "@/contexts/LayoutContext";

export default function Settings() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setPageTitle } = useLayout();
  
    useEffect(() => {
      setPageTitle("الإعدادات");
    }, [setPageTitle]);

  const [image, setImage] = useState<File | string | null>(null);

  const [contactForm, setContactForm] = useState<CreateOrUpdateSettingRequest>({
    address: "",
    phone: "",
    email: "",
    whatsapp: "",
    telegram: "",
    image: "",
  });

  const [socialForm, setSocialForm] = useState<CreateOrUpdateSettingRequest>({
    facebook: "",
    instagram: "",
    x: "",
    snapchat: "",
    tiktok: "",
    linkedin: "",
    image: "",
  });

  const { toast } = useToast();

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await settingService.get();
      setImage(data?.image || null);
      setContactForm({
        address: data?.address || "",
        phone: data?.phone || "",
        email: data?.email || "",
        whatsapp: data?.whatsapp || "",
        telegram: data?.telegram || "",
        image: data?.image || null,
      });
      setSocialForm({
        facebook: data?.facebook || "",
        instagram: data?.instagram || "",
        x: data?.x || "",
        snapchat: data?.snapchat || "",
        tiktok: data?.tiktok || "",
        linkedin: data?.linkedin || "",
        image: data?.image || null,
      });
    } catch (err) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const errorMessage =
        axiosErr?.response?.data?.message || "فشل في تحميل الإعدادات";
      setError(errorMessage);
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveContact = async () => {
    setIsSubmitting(true);
    try {
      await settingService.createOrUpdate({
        ...socialForm,
        ...contactForm,
        image: image instanceof File ? image : undefined,
      });
      toast({
        title: "نجح",
        description: "تم حفظ معلومات التواصل بنجاح",
      });
      await fetchSettings();
    } catch (err) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const errorMessage =
        axiosErr?.response?.data?.message || "فشل في حفظ الإعدادات";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSocial = async () => {
    setIsSubmitting(true);
    try {
      await settingService.createOrUpdate({
        ...contactForm,
        ...socialForm,
        image: image instanceof File ? image : undefined,
      });
      toast({
        title: "نجح",
        description: "تم حفظ روابط التواصل الاجتماعي بنجاح",
      });
      await fetchSettings();
    } catch (err) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const errorMessage =
        axiosErr?.response?.data?.message || "فشل في حفظ الإعدادات";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div className="animate-fade-in">
        {isLoading && <LoadingState />}

        {error && !isLoading && (
          <ErrorState message={error} onRetry={fetchSettings} />
        )}

        {!isLoading && !error && (
          <Tabs defaultValue="store" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
              <TabsTrigger value="store" className="gap-2">
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">المتجر</span>
              </TabsTrigger>
              <TabsTrigger value="social" className="gap-2">
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">التواصل الاجتماعي</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="store">
              <Card>
                <CardHeader>
                  <CardTitle>معلومات التواصل</CardTitle>
                  <CardDescription>
                    قم بتحديث معلومات التواصل مع المتجر
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div dir="rtl" className="space-y-2">
                    <Label>اللوجو</Label>
                    <ImageUploader
                      value={image}
                      onChange={(file) => setImage(file)}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="store-email">البريد الإلكتروني</Label>
                      <Input
                        id="store-email"
                        type="email"
                        placeholder="info@alkhayma.com"
                        value={contactForm.email || ""}
                        onChange={(e) =>
                          setContactForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="store-phone">رقم الهاتف</Label>
                      <Input
                        id="store-phone"
                        type="tel"
                        placeholder="+966501234567"
                        dir="ltr"
                        value={contactForm.phone || ""}
                        onChange={(e) =>
                          setContactForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="store-whatsapp">واتساب</Label>
                      <Input
                        id="store-whatsapp"
                        type="tel"
                        placeholder="+966501234567"
                        dir="ltr"
                        value={contactForm.whatsapp || ""}
                        onChange={(e) =>
                          setContactForm((prev) => ({
                            ...prev,
                            whatsapp: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="store-telegram">تيليجرام</Label>
                      <Input
                        id="store-telegram"
                        placeholder="@username"
                        dir="ltr"
                        value={contactForm.telegram || ""}
                        onChange={(e) =>
                          setContactForm((prev) => ({
                            ...prev,
                            telegram: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-address">العنوان</Label>
                    <Textarea
                      id="store-address"
                      placeholder="أدخل عنوان المتجر..."
                      rows={3}
                      value={contactForm.address || ""}
                      onChange={(e) =>
                        setContactForm((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <Button onClick={handleSaveContact} disabled={isSubmitting}>
                    {isSubmitting ? "جارٍ الحفظ..." : "حفظ التغييرات"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="social">
              <Card>
                <CardHeader>
                  <CardTitle>روابط التواصل الاجتماعي</CardTitle>
                  <CardDescription>
                    قم بتحديث روابط حسابات التواصل الاجتماعي
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="facebook">فيسبوك</Label>
                      <Input
                        id="facebook"
                        type="url"
                        placeholder="https://facebook.com/..."
                        dir="ltr"
                        value={socialForm.facebook || ""}
                        onChange={(e) =>
                          setSocialForm((prev) => ({
                            ...prev,
                            facebook: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instagram">إنستجرام</Label>
                      <Input
                        id="instagram"
                        type="url"
                        placeholder="https://instagram.com/..."
                        dir="ltr"
                        value={socialForm.instagram || ""}
                        onChange={(e) =>
                          setSocialForm((prev) => ({
                            ...prev,
                            instagram: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="x">X (تويتر)</Label>
                      <Input
                        id="x"
                        type="url"
                        placeholder="https://x.com/..."
                        dir="ltr"
                        value={socialForm.x || ""}
                        onChange={(e) =>
                          setSocialForm((prev) => ({
                            ...prev,
                            x: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="snapchat">سناب شات</Label>
                      <Input
                        id="snapchat"
                        type="url"
                        placeholder="https://snapchat.com/..."
                        dir="ltr"
                        value={socialForm.snapchat || ""}
                        onChange={(e) =>
                          setSocialForm((prev) => ({
                            ...prev,
                            snapchat: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="tiktok">تيك توك</Label>
                      <Input
                        id="tiktok"
                        type="url"
                        placeholder="https://tiktok.com/..."
                        dir="ltr"
                        value={socialForm.tiktok || ""}
                        onChange={(e) =>
                          setSocialForm((prev) => ({
                            ...prev,
                            tiktok: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="linkedin">لينكد إن</Label>
                      <Input
                        id="linkedin"
                        type="url"
                        placeholder="https://linkedin.com/..."
                        dir="ltr"
                        value={socialForm.linkedin || ""}
                        onChange={(e) =>
                          setSocialForm((prev) => ({
                            ...prev,
                            linkedin: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <Button onClick={handleSaveSocial} disabled={isSubmitting}>
                    {isSubmitting ? "جارٍ الحفظ..." : "حفظ التغييرات"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
  );
}
