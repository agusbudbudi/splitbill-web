"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { QuickCaptureSuccess } from "@/components/split-later/QuickCaptureSuccess";
import { Button } from "@/components/ui/Button";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { ReceiptImagePicker } from "@/components/splitbill/ReceiptImagePicker";
import { useSplitLaterStore } from "@/store/useSplitLaterStore";
import { splitLaterLocalApi } from "@/lib/api/split-later";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";

/** Header plus the gray backdrop the flat sections sit on. */
function QuickPageShell({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <Header title={title} showBackButton onBack={onBack} />
      <main className={cn("w-full max-w-[600px] flex-1 px-4 pb-8 pt-4 max-sm:pt-0", FLAT_BACKDROP)}>
        <FlatSectionsProvider>
          <div className={cn("space-y-4", FLAT_GAP)}>{children}</div>
        </FlatSectionsProvider>
      </main>
    </div>
  );
}

export default function QuickCaptureClientPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = searchParams.get("step") === "success" ? "success" : "upload";
  const bucketId = searchParams.get("bucketId");

  const {
    createBucket,
    addReceipt,
    buckets,
    getBucketStats,
    fetchBuckets,
    migrateLegacyBuckets,
  } = useSplitLaterStore();
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    migrateLegacyBuckets().finally(() => fetchBuckets());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step === "success" && !bucketId) {
      router.replace("/split-later/quick");
    }
  }, [step, bucketId, router]);

  const clearPhoto = () => {
    setFile(null);
    setPreviewUrl(null);
    setHasFailed(false);
  };

  // Start empty whenever we land back on the upload step (e.g. via "Foto lagi"):
  // this component stays mounted across that navigation.
  const [prevStep, setPrevStep] = useState(step);
  if (step !== prevStep) {
    setPrevStep(step);
    if (step === "upload") clearPhoto();
  }

  // Revoke the previous object URL whenever it's replaced or the page unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Without a chosen Split Later, the photo joins the first one still in progress
  const targetBucket = bucketId
    ? buckets.find((b) => b.id === bucketId)
    : buckets.find((b) => {
        const stats = getBucketStats(b.id);
        return stats.total === 0 || stats.pending > 0;
      });

  const saveReceipt = async (photo: File) => {
    setHasFailed(false);
    setIsUploading(true);
    try {
      const data = await splitLaterLocalApi.uploadReceiptFile(photo);
      const activeBucketId =
        bucketId ??
        targetBucket?.id ??
        (await createBucket({
          title: `Struk ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short" })}`,
          emoji: "📦",
          bucketType: "other",
          participants: [],
        }));

      await addReceipt({ bucketId: activeBucketId, imageUrl: data.url, status: "pending" });
      if (isMountedRef.current) {
        haptic("medium");
        router.replace(`/split-later/quick?step=success&bucketId=${activeBucketId}`);
      } else {
        // Left the page mid-upload: confirm it, but don't pull the user back
        toast.success("Struk tersimpan di Split Later");
      }
    } catch (err) {
      console.error(err);
      if (isMountedRef.current) {
        haptic("error");
        setHasFailed(true);
      } else {
        toast.error("Struk gagal disimpan. Foto lagi dari Split Later.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (photo: File) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(photo.type)) {
      toast.error("Format fotonya belum didukung. Pakai JPG, PNG, atau WebP.");
      return;
    }
    if (photo.size > 10 * 1024 * 1024) {
      toast.error("Fotonya kegedean, maksimal 10 MB.");
      return;
    }
    setFile(photo);
    setPreviewUrl(URL.createObjectURL(photo));
    saveReceipt(photo);
  };

  const handleBack = () => {
    if (bucketId) router.push(`/member/split-later/${bucketId}`);
    // Opened straight from a link: there is nothing to go back to
    else if (canGoBackInApp()) router.back();
    else router.replace("/member/split-later");
  };

  if (step === "success" && bucketId) {
    const openBucket = () => router.push(`/member/split-later/${bucketId}`);

    return (
      <QuickPageShell title="Foto struk" onBack={openBucket}>
        <QuickCaptureSuccess
          bucketId={bucketId}
          onOpenBucket={openBucket}
          onCaptureMore={() => router.replace(`/split-later/quick?step=upload&bucketId=${bucketId}`)}
        />
      </QuickPageShell>
    );
  }

  return (
    <QuickPageShell
      title={bucketId ? "Foto struk lain" : "Foto struk"}
      onBack={handleBack}
    >
      <SectionCard className="space-y-4 p-4">
        <div className="space-y-0.5 px-1">
          <h2 className="text-base font-bold text-foreground">Simpan struk buat nanti</h2>
          <p className="break-words text-xs text-muted-foreground">
            {targetBucket
              ? `Masuk ke ${targetBucket.title}. Fotonya disimpan 7 hari.`
              : "Masuk ke Split Later, split-nya belakangan. Fotonya disimpan 7 hari."}
          </p>
        </div>

        <ReceiptImagePicker
          image={previewUrl}
          onFileSelect={handleFileSelect}
          onRemove={clearPhoto}
          isLoading={isUploading}
          loadingText="Menyimpan struk..."
        />

        {hasFailed && file && (
          <div className="space-y-3">
            <div role="alert" className="space-y-0.5 px-1">
              <p className="text-sm font-bold text-destructive">Struk gagal disimpan</p>
              <p className="text-xs text-muted-foreground">
                Fotonya masih ada di sini. Cek koneksi internet kamu, lalu coba lagi.
              </p>
            </div>
            <Button type="button" onClick={() => saveReceipt(file)} className="h-12 w-full font-bold">
              Coba lagi
            </Button>
          </div>
        )}
      </SectionCard>
    </QuickPageShell>
  );
}
