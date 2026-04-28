import { useState, useEffect, useCallback } from "react";
import { Banner, UpdateBannerRequest } from "@/types/api";
import { bannerService } from "@/services/bannerService";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { BannerCard } from "@/components/admin/banners/BannerCard";
import { BannerEditDialog } from "@/components/admin/banners/BannerEditDialog";
import { useToast } from "@/hooks/use-toast";
import { Image } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Banners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("البنرات");
  }, [setPageTitle]);

  const [editDialog, setEditDialog] = useState<{
    open: boolean;
    banner: Banner | null;
  }>({ open: false, banner: null });

  const { toast } = useToast();

  const fetchBanners = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await bannerService.getAll();
      setBanners(data);
    } catch (err) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "فشل في تحميل البنرات";
      setError(errorMessage);
      setBanners([]);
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
    fetchBanners();
  }, [fetchBanners]);

  const handleOpenEdit = (banner: Banner) => {
    setEditDialog({ open: true, banner });
  };

  const handleCloseEdit = () => {
    setEditDialog({ open: false, banner: null });
  };

  const handleUpdateBanner = async (data: UpdateBannerRequest) => {
    if (!editDialog.banner) return;

    setIsSubmitting(true);

    try {
      await bannerService.update(editDialog.banner.id, data);
      toast({ title: "نجح", description: "تم تحديث البنر بنجاح" });
      handleCloseEdit();
      await fetchBanners();
    } catch (err) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "فشل في تحديث البنر";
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
    <>
      <div className="animate-fade-in space-y-6">
        {/* Error State */}
        {error && !isLoading && (
          <ErrorState message={error} onRetry={fetchBanners} />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Banners Grid */}
        {!isLoading && !error && (
          <>
            {banners.length === 0 ? (
              <EmptyState
                icon={Image}
                title="لا توجد بنرات"
                description="لا توجد بنرات مسجلة حالياً"
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {banners.map((banner) => (
                  <BannerCard
                    key={banner.id}
                    banner={banner}
                    onEdit={handleOpenEdit}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Dialog */}
      <BannerEditDialog
        open={editDialog.open}
        onOpenChange={handleCloseEdit}
        banner={editDialog.banner}
        onSubmit={handleUpdateBanner}
        isLoading={isSubmitting}
      />
    </>
  );
}
