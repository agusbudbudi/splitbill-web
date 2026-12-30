"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FriendsMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { NoticeBanner } from "@/components/ui/NoticeBanner";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { splitLaterLocalApi } from "@/lib/api/split-later";
import { cn, formatToIDR, getFriendAvatarUrl } from "@/lib/utils";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { useSplitLaterStore, type BucketReceipt } from "@/store/useSplitLaterStore";
import { BucketFormBottomSheet, type BucketFormTab } from "./BucketFormBottomSheet";
import { describeBucket } from "./BucketRow";
import { BucketSettlement } from "./BucketSettlement";
import { ReceiptList } from "./ReceiptList";

type TabId = "receipts" | "settlement";

const TABS: { id: TabId; label: string }[] = [
  { id: "receipts", label: "Struk" },
  { id: "settlement", label: "Rangkuman" },
];

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";
const ICON_BUTTON =
  "relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']";

const BucketDetailSkeleton = () => (
  <div className={cn("space-y-4", FLAT_GAP)} aria-busy="true" aria-label="Memuat Split Later">
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <div className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
        <div className="flex-1 space-y-2">
          <div className={cn("h-4 w-36 rounded-full", PULSE)} />
          <div className={cn("h-3 w-24 rounded-full", PULSE)} />
        </div>
      </div>
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <div className={cn("h-3 w-28 rounded-full", PULSE)} />
        <div className={cn("h-8 w-40 rounded-full", PULSE)} />
      </div>
    </SectionCard>
    <SectionCard className="space-y-4 px-4 pb-4 pt-3">
      <div className={cn("-mx-1 h-12 rounded-sm", PULSE)} />
      <div className={cn("h-4 w-28 rounded-full", PULSE)} />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
          <div className="flex-1 space-y-2">
            <div className={cn("h-3.5 w-32 rounded-full", PULSE)} />
            <div className={cn("h-3 w-20 rounded-full", PULSE)} />
          </div>
        </div>
      ))}
    </SectionCard>
  </div>
);

/** Not found and failed to load look alike, but lead elsewhere. */
export const BucketMissing = ({ failed, onRetry, basePath }: { failed: boolean; onRetry: () => void; basePath: string }) => (
  <SectionCard className="flex flex-col items-center px-6 py-10 text-center">
    <BillNotFoundSpot className="mb-2 h-28 w-28" />
    <h1 className="text-lg font-bold text-foreground">
      {failed ? "Gagal memuat Split Later" : "Split Later gak ketemu"}
    </h1>
    <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">
      {failed ? "Cek koneksi internet kamu, lalu coba lagi." : "Mungkin udah dihapus, atau link-nya salah."}
    </p>
    <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2">
      {failed && (
        <Button onClick={onRetry} className="h-12 w-full font-bold shadow-none">
          Coba lagi
        </Button>
      )}
      <Button
        asChild
        variant={failed ? "outline" : "default"}
        className={cn("h-12 w-full font-bold shadow-none", failed && "border-slate-200")}
      >
        <Link href={basePath}>Ke daftar Split Later</Link>
      </Button>
    </div>
  </SectionCard>
);

interface BucketDetailProps {
  bucketId: string;
  /** Where the list of Split Laters lives. */
  basePath: string;
  /** Base of the split bill detail route. */
  billBasePath: string;
}

/** Everything about one Split Later: totals, its receipts, and who pays whom. */
export function BucketDetail({ bucketId, basePath, billBasePath }: BucketDetailProps) {
  const router = useRouter();
  const {
    buckets,
    isLoaded,
    loadError,
    getBucketReceipts,
    getBucketStats,
    deleteBucket,
    removeReceipt,
    addReceipt,
    fetchBuckets,
    migrateLegacyBuckets,
  } = useSplitLaterStore();
  const { setSource, setActivityName, clearDraftAfterFinalize } = useSplitBillStore();

  const bucket = buckets.find((b) => b.id === bucketId);

  const [activeTab, setActiveTab] = useState<TabId>("receipts");
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [editTab, setEditTab] = useState<BucketFormTab>("detail");
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteReceiptId, setDeleteReceiptId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    migrateLegacyBuckets().finally(() => fetchBuckets());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!bucket) {
    return (
      <FlatSectionsProvider>
        {loadError || isLoaded ? (
          <BucketMissing failed={loadError} onRetry={() => fetchBuckets()} basePath={basePath} />
        ) : (
          <BucketDetailSkeleton />
        )}
      </FlatSectionsProvider>
    );
  }

  const receipts = getBucketReceipts(bucketId);
  const stats = getBucketStats(bucketId);
  const totalSpend = receipts
    .filter((r) => r.status === "completed")
    .reduce((sum, r) => sum + (r.totalAmount || 0), 0);

  const openEdit = (tab: BucketFormTab) => {
    setEditTab(tab);
    setIsEditFormOpen(true);
  };

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    const toastId = toast.loading("Menyimpan foto struk...");

    try {
      const data = await splitLaterLocalApi.uploadReceiptFile(file);

      await addReceipt({
        bucketId,
        imageUrl: data.url,
        status: "pending",
      });

      toast.success("Struk tersimpan", { id: toastId });
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      toast.error(message || "Gagal menyimpan foto, coba lagi", { id: toastId });
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  const handleProcess = (receipt: BucketReceipt) => {
    if (bucket.participants.length === 0) {
      toast.info("Tambah teman dulu, baru struknya bisa di-split");
      openEdit("friends");
      return;
    }

    // 1. Set source so Split Bill knows to redirect back
    setSource(bucketId, receipt.id);

    // 2. Pre-fill activity name with bucket title
    setActivityName(`${bucket.emoji} ${bucket.title}`);

    // 3. Clear the draft, then pass bucket participants via query param so
    // SplitBillPage can init people fresh from the bucket
    clearDraftAfterFinalize();

    const participantsParam = encodeURIComponent(
      JSON.stringify(bucket.participants),
    );

    // Navigate to split bill step 2 (input expenses) with the receipt image pre-loaded
    const imageParam = encodeURIComponent(receipt.imageUrl);
    router.push(
      `/split-bill?step=2&source=split-later&receiptId=${receipt.id}&bucketId=${bucketId}&participants=${participantsParam}&image=${imageParam}`,
    );
  };

  // Must run BEFORE the backend bucket/receipt record is deleted — the
  // delete route verifies ownership by checking the URL is still attached
  // to one of the user's own buckets, so deleting the record first makes
  // that check always fail and silently orphans the blob.
  const deleteStoredImages = async (urls: string[]) => {
    if (urls.length === 0) return;
    try {
      await splitLaterLocalApi.deleteReceiptFiles(urls);
    } catch (err) {
      console.error("Failed to clean up stored images:", err);
    }
  };

  const confirmDeleteReceipt = async () => {
    if (deleteReceiptId) {
      setIsDeleting(true);
      const receipt = receipts.find((r) => r.id === deleteReceiptId);
      try {
        if (receipt) await deleteStoredImages([receipt.imageUrl]);
        await removeReceipt(deleteReceiptId);
        toast.success("Struk dihapus");
      } catch (err) {
        console.error(err);
        toast.error("Gagal menghapus struk, coba lagi");
      } finally {
        setIsDeleting(false);
        setDeleteReceiptId(null);
      }
    }
  };

  const handleDeleteBucket = async () => {
    const bucketReceiptUrls = receipts.map((r) => r.imageUrl);
    setIsDeleting(true);
    try {
      await deleteStoredImages(bucketReceiptUrls);
      await deleteBucket(bucketId);
      toast.success(`${bucket.title} dihapus`);
      router.push(basePath);
    } catch (err) {
      console.error(err);
      toast.error("Gagal menghapus Split Later, coba lagi");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <FlatSectionsProvider>
        <div className={cn("space-y-4", FLAT_GAP)}>
          <SectionCard className="space-y-4 p-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-slate-200/80 bg-slate-50 text-2xl"
                aria-hidden
              >
                {bucket.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="line-clamp-2 break-words text-lg font-bold leading-snug text-foreground">
                  {bucket.title}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {describeBucket(bucket.participants.length, stats.total)}
                </p>
              </div>
              <div className="-mr-2 flex shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit("detail")}
                  aria-label="Edit Split Later"
                  className={cn(ICON_BUTTON, "hover:bg-primary/10 hover:text-primary")}
                >
                  <Pencil className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeleteConfirmOpen(true)}
                  aria-label="Hapus Split Later"
                  className={cn(ICON_BUTTON, "hover:bg-destructive/10 hover:text-destructive")}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-4">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Total yang udah di-split</p>
                <p className="text-3xl font-bold tracking-tight text-primary tabular-nums">
                  {formatToIDR(totalSpend)}
                </p>
              </div>
              {bucket.participants.length > 0 && (
                <div className="mb-1 flex shrink-0 -space-x-2" title={bucket.participants.join(", ")}>
                  {bucket.participants.slice(0, 4).map((name) => (
                    <img
                      key={name}
                      src={getFriendAvatarUrl(name, 64)}
                      alt=""
                      className="h-8 w-8 rounded-full border-2 border-white bg-white"
                    />
                  ))}
                  {bucket.participants.length > 4 && (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[11px] font-bold text-slate-600">
                      +{bucket.participants.length - 4}
                    </span>
                  )}
                </div>
              )}
            </div>

            {stats.total > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className={cn("font-semibold", stats.pending > 0 ? "text-amber-800" : "text-emerald-600")}>
                    {stats.pending > 0 ? `${stats.pending} struk belum di-split` : "Semua struk udah di-split"}
                  </span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {stats.completed} dari {stats.total}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Struk yang udah di-split"
                  aria-valuemin={0}
                  aria-valuemax={stats.total}
                  aria-valuenow={stats.completed}
                  className="h-2 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
                      stats.pending > 0 ? "bg-primary" : "bg-emerald-500",
                    )}
                    style={{ width: `${(stats.completed / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </SectionCard>

          {bucket.participants.length === 0 && (
            <NoticeBanner
              fullBleedOnMobile
              className="sm:rounded-md"
              icon={<FriendsMiniIcon className="h-9 w-9" hue="amber" />}
              title="Belum ada teman"
              description="Tambah dulu biar struknya bisa di-split."
              actionLabel="Tambah"
              onClick={() => openEdit("friends")}
            />
          )}

          {/* The tabs and what they switch share one card */}
          <SectionCard className="overflow-hidden">
            <SegmentedControl options={TABS} activeId={activeTab} onChange={(id) => setActiveTab(id as TabId)} />
            {activeTab === "receipts" ? (
              <ReceiptList
                receipts={receipts}
                billBasePath={billBasePath}
                onProcess={handleProcess}
                onDelete={setDeleteReceiptId}
                onUpload={handleUpload}
                isUploading={isUploading}
              />
            ) : (
              <BucketSettlement receipts={receipts} participants={bucket.participants} bucket={bucket} />
            )}
          </SectionCard>
        </div>
      </FlatSectionsProvider>

      <BucketFormBottomSheet
        isOpen={isEditFormOpen}
        onClose={() => setIsEditFormOpen(false)}
        bucket={bucket}
        initialTab={editTab}
      />

      <ConfirmationModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteBucket}
        isLoading={isDeleting}
        tone="danger"
        title="Hapus Split Later ini?"
        description={
          stats.total > 0
            ? `${bucket.title} dan ${stats.total} struk di dalamnya bakal dihapus permanen.`
            : `${bucket.title} bakal dihapus permanen.`
        }
        confirmText="Ya, hapus"
        icon={Trash2}
      />

      <ConfirmationModal
        isOpen={!!deleteReceiptId}
        onClose={() => setDeleteReceiptId(null)}
        onConfirm={confirmDeleteReceipt}
        isLoading={isDeleting}
        tone="danger"
        title="Hapus struk ini?"
        description="Fotonya bakal dihapus permanen dari Split Later ini."
        confirmText="Ya, hapus"
        icon={Trash2}
      />
    </>
  );
}

export function BucketDetailPanel({ bucketId }: { bucketId: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[600px] space-y-3", MEMBER_PANEL_BLEED)}>
      <PanelBackButton fallbackHref="/member/split-later" />
      <BucketDetail
        bucketId={bucketId}
        basePath="/member/split-later"
        billBasePath="/member/history/split-bill"
      />
    </div>
  );
}
