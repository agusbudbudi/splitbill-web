import { useCallback, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { compressImageFile } from "@/lib/utils/imageCompress";
import { useSplitBillStore } from "@/store/useSplitBillStore";

/** onChange for a receipt photo input: keeps the photo for the AI scan and opens the wizard. */
export function useReceiptCapture() {
  const router = useRouter();
  const setPendingCapturedImage = useSplitBillStore((state) => state.setPendingCapturedImage);

  return useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const onCaptured = (dataUrl: string) => {
        setPendingCapturedImage(dataUrl);
        toast.success("Foto struk tersimpan", {
          description: "Tambahin teman dulu, habis itu lanjut scan AI.",
          duration: 3000,
        });
        router.push("/split-bill?step=1");
      };

      compressImageFile(file)
        .then(onCaptured)
        .catch((err) => {
          console.warn("Image compression failed, using original file:", err);
          const reader = new FileReader();
          reader.onloadend = () => onCaptured(reader.result as string);
          reader.readAsDataURL(file);
        });

      // Reset so the same file can be re-selected
      e.target.value = "";
    },
    [setPendingCapturedImage, router],
  );
}
