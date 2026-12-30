"use client";

import React, { useState } from "react";
import { Camera } from "lucide-react";
import { FriendsMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { ReceiptPocketSpot } from "@/components/illustrations/spot/ReceiptPocketSpot";
import { ReceiptImageViewer } from "@/components/splitbill/ReceiptImageViewer";
import { Button } from "@/components/ui/Button";
import { NoticeBanner } from "@/components/ui/NoticeBanner";
import { SectionCard } from "@/components/ui/SectionCard";
import { useSplitLaterStore } from "@/store/useSplitLaterStore";
import { cn } from "@/lib/utils";
import { BucketMissing } from "./BucketDetailPanel";
import { BucketFormBottomSheet, type BucketFormTab } from "./BucketFormBottomSheet";

/** Receipt photos are deleted this long after the upload. */
const PHOTO_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** "Struk 29 Des": the name a quick photo gives a new Split Later. */
const AUTO_NAME = /^Struk \d{1,2} \S+$/;

const THUMB_CLASS = "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-slate-50";
const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

function SuccessSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Memuat struk" className="space-y-5 px-4 pb-4 pt-6">
      <div className="flex flex-col items-center">
        <span className={cn("h-32 w-32 rounded-full", PULSE)} />
        <span className={cn("mt-4 h-5 w-40 rounded-full", PULSE)} />
        <span className={cn("mt-3 h-3.5 w-56 rounded-full", PULSE)} />
        <span className={cn("mt-2 h-3.5 w-44 rounded-full", PULSE)} />
      </div>
      <div className="flex items-center gap-3 rounded-md border border-slate-200/80 p-3">
        <span className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
        <span className="flex-1 space-y-2">
          <span className={cn("block h-3.5 w-36 rounded-full", PULSE)} />
          <span className={cn("block h-3 w-24 rounded-full", PULSE)} />
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <span className={cn("h-12 rounded-sm", PULSE)} />
        <span className={cn("h-12 rounded-sm", PULSE)} />
      </div>
    </SectionCard>
  );
}

interface QuickCaptureSuccessProps {
  bucketId: string;
  onOpenBucket: () => void;
  onCaptureMore: () => void;
}

/** End of the quick photo flow: what was saved, until when, and what's still needed to split it. */
export function QuickCaptureSuccess({ bucketId, onOpenBucket, onCaptureMore }: QuickCaptureSuccessProps) {
  const { buckets, receipts, getBucketStats, fetchBuckets, isLoaded, isLoading, loadError } = useSplitLaterStore();
  const [now] = useState(() => Date.now());
  const [isViewing, setIsViewing] = useState(false);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const [editTab, setEditTab] = useState<BucketFormTab>("detail");
  const [isEditOpen, setIsEditOpen] = useState(false);

  const bucket = buckets.find((b) => b.id === bucketId);
  if (!bucket) {
    if (isLoading || (!isLoaded && !loadError)) return <SuccessSkeleton />;
    return <BucketMissing failed={loadError} onRetry={fetchBuckets} basePath="/split-later" />;
  }

  // By upload date: the list's own order isn't guaranteed to be newest first
  const latest = receipts
    .filter((r) => r.bucketId === bucketId)
    .reduce<
      (typeof receipts)[number] | undefined
    >((newest, r) => (!newest || Date.parse(r.createdAt) > Date.parse(newest.createdAt) ? r : newest), undefined);
  const stats = getBucketStats(bucketId);

  const deadline = latest ? Date.parse(latest.createdAt) + PHOTO_LIFETIME_MS : NaN;
  const isPhotoGone = !!latest && (deadline <= now || brokenUrl === latest.imageUrl);
  const deadlineLabel = new Date(deadline).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

  // An old link can land here after the photo expired or every receipt was removed
  const isSaved = !!latest && (latest.status === "completed" || !isPhotoGone);
  const title = isSaved ? "Struk tersimpan" : latest ? "Foto struk udah kehapus" : "Belum ada struk";
  const description = !latest
    ? "Foto struknya dulu biar bisa di\u2011split nanti."
    : latest.status === "completed"
      ? "Struknya juga udah di\u2011split."
      : isPhotoGone
        ? "Foto cuma disimpan 7 hari. Foto lagi kalau struknya masih perlu di\u2011split."
        : `Split sebelum ${deadlineLabel}, setelah itu fotonya kehapus.`;

  const needsName = AUTO_NAME.test(bucket.title);

  return (
    <>
      <SectionCard className="space-y-5 px-4 pb-4 pt-6">
        <div className="flex flex-col items-center text-center">
          {isSaved ? (
            <ReceiptPocketSpot className="h-32 w-32 animate-pop-in motion-reduce:animate-none" />
          ) : latest ? (
            <BillNotFoundSpot className="h-32 w-32" />
          ) : (
            <EmptyReceiptSpot className="h-32 w-32" />
          )}
          <h2 className="mt-3 text-xl font-bold text-foreground">{title}</h2>
          <p className="mt-1 max-w-[280px] text-balance text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-slate-200/80 p-3">
          {latest && !isPhotoGone ? (
            <button
              type="button"
              onClick={() => setIsViewing(true)}
              aria-label="Lihat foto struk"
              className={cn(
                THUMB_CLASS,
                "cursor-pointer transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-primary",
              )}
            >
              <img
                src={latest.imageUrl}
                alt=""
                onError={() => setBrokenUrl(latest.imageUrl)}
                className="h-full w-full object-cover"
              />
            </button>
          ) : (
            <span aria-hidden className={cn(THUMB_CLASS, "text-2xl")}>
              {bucket.emoji}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">
              {bucket.emoji} {bucket.title}
            </p>
            <p className="text-xs text-muted-foreground">
              {stats.total} struk{stats.pending > 0 && ` · ${stats.pending} belum di\u2011split`}
            </p>
          </div>
          {latest && !isPhotoGone && (
            <button
              type="button"
              onClick={() => setIsViewing(true)}
              className="relative h-8 shrink-0 cursor-pointer rounded-full bg-primary/10 px-3 text-xs font-bold text-primary transition-all after:absolute after:-inset-[7px] after:content-[''] active:scale-95"
            >
              Cek foto
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-12 border-slate-200 px-3 font-bold shadow-none" onClick={onOpenBucket}>
            Lihat struk
          </Button>
          <Button className="h-12 px-3 font-bold shadow-none" onClick={onCaptureMore}>
            <Camera className="mr-1.5 h-4 w-4 shrink-0" />
            Foto lagi
          </Button>
        </div>
      </SectionCard>

      {bucket.participants.length === 0 && (
        <NoticeBanner
          fullBleedOnMobile
          className="sm:rounded-md"
          icon={<FriendsMiniIcon className="h-9 w-9" hue="amber" />}
          title={needsName ? "Kasih nama & tambah teman" : "Belum ada teman"}
          description={needsName ? "Biar gampang dicari dan bisa di-split." : "Tambah dulu biar struknya bisa di-split."}
          actionLabel={needsName ? "Lengkapi" : "Tambah"}
          onClick={() => {
            setEditTab(needsName ? "detail" : "friends");
            setIsEditOpen(true);
          }}
        />
      )}

      <BucketFormBottomSheet
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        bucket={bucket}
        initialTab={editTab}
      />
      <ReceiptImageViewer
        images={latest ? [{ src: latest.imageUrl, alt: "Foto struk" }] : []}
        openIndex={isViewing ? 0 : null}
        onClose={() => setIsViewing(false)}
        title="Foto struk"
      />
    </>
  );
}
