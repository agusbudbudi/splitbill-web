"use client";

import React, { useRef, useCallback, useState, useEffect } from "react";
import {
  NavActivityMiniIcon,
  NavHomeMiniIcon,
  NavInvoiceMiniIcon,
  NavScanMiniIcon,
  NavSplitBillMiniIcon,
  type MiniIconProps,
} from "@/components/illustrations/icons/MiniIcons";
import { cn, isNativeAppWebView } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { useAuthStore } from "@/lib/stores/authStore";
import { toast } from "sonner";
import { compressImageFile } from "@/lib/utils/imageCompress";
import { ScanChoiceBottomSheet } from "@/components/splitbill/ScanChoiceBottomSheet";

export const Footer = () => {
  const pathname = usePathname();
  const router = useRouter();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { setPendingCapturedImage } = useSplitBillStore();
  const { isAuthenticated } = useAuthStore();
  const [isScanChoiceOpen, setIsScanChoiceOpen] = useState(false);
  const [isNativeApp, setIsNativeApp] = useState(false);

  useEffect(() => {
    setIsNativeApp(isNativeAppWebView());
  }, []);

  const isActive = (path: string) => {
    if (path === "/member" && (pathname === "/" || pathname === "/member")) return true;
    if (path !== "/member" && pathname.startsWith(path)) return true;
    return false;
  };

  const leftMenuItems = [
    {
      path: "/member",
      label: "Home",
      icon: NavHomeMiniIcon,
    },
    {
      path: "/member/split-bill",
      label: "Split Bill",
      icon: NavSplitBillMiniIcon,
    },
  ];

  const rightMenuItems = [
    {
      path: "/member/invoice",
      label: "Invoice",
      icon: NavInvoiceMiniIcon,
    },
    {
      path: isAuthenticated ? "/member/history" : "/login",
      activePath: "/member/history",
      label: "Aktivitas",
      icon: NavActivityMiniIcon,
    },
  ];

  const handleCameraCapture = useCallback(() => {
    cameraInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const NavItem = ({
    path,
    label,
    icon: Icon,
    activePath,
  }: {
    path: string;
    label: string;
    icon: React.ComponentType<MiniIconProps>;
    activePath?: string;
  }) => {
    const active = isActive(activePath || path);
    return (
      <Link
        href={path}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex flex-col items-center justify-center gap-1 transition-all duration-300 cursor-pointer min-w-[64px]",
          active
            ? "text-primary"
            : "text-muted-foreground hover:text-primary/70",
        )}
      >
        {/* Active Indicator Pill */}
        {active && (
          <span className="absolute -top-3 w-8 h-1 bg-primary rounded-full shadow-[0_0_15px_rgba(var(--primary),0.6)] animate-in fade-in slide-in-from-top-1 duration-500" />
        )}

        <Icon
          hue={active ? "blue" : "slate"}
          className={cn(
            "h-6 w-6 transition-transform duration-300 motion-reduce:transition-none",
            active && "scale-110",
          )}
        />

        <span
          className={cn(
            "text-[10px] font-medium transition-all duration-300 tracking-tight",
            active
              ? "text-primary font-semibold"
              : "text-muted-foreground/60",
          )}
        >
          {label}
        </span>
      </Link>
    );
  };

  // Native shell has its own bottom tab bar — avoid a duplicate nav here.
  if (isNativeApp) return null;

  return (
    <>
      {/* Spacer to prevent content from being covered by the fixed bottom nav */}
      <div className="h-[76px] pb-safe w-full lg:hidden block pointer-events-none" />

      <div className="fixed bottom-0 left-0 right-0 w-full max-w-[600px] mx-auto bg-background/80 backdrop-blur-xl border-t border-primary/5 py-3 px-6 flex justify-around items-center shadow-[0_-10px_30px_rgba(0,0,0,0.04)] z-40 pb-safe lg:hidden">
        {/* Left items */}
        {leftMenuItems.map((item) => (
          <NavItem key={item.path} {...item} />
        ))}

        {/* Center: Camera Scan FAB */}
        <div className="relative flex flex-col items-center justify-center -mt-7">
          <button
            onClick={() => setIsScanChoiceOpen(true)}
            aria-label="Scan struk"
            className={cn(
              "relative flex h-14 w-14 items-center justify-center rounded-full cursor-pointer",
              "bg-gradient-to-br from-[#5AAEF0] via-primary to-violet-600",
              "border-4 border-background",
              "shadow-[0_6px_16px_-4px_rgba(71,159,234,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]",
              "transition-transform duration-200 active:scale-95 motion-reduce:transition-none",
            )}
          >
            <NavScanMiniIcon onColor className="h-[26px] w-[26px]" />
          </button>

          <span className="mt-1 text-[10px] font-semibold tracking-tight text-foreground/70">
            Scan
          </span>

          {/* Hidden camera input */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Right items */}
        {rightMenuItems.map((item) => (
          <NavItem key={item.path} {...item} />
        ))}
      </div>

      <ScanChoiceBottomSheet
        isOpen={isScanChoiceOpen}
        onClose={() => setIsScanChoiceOpen(false)}
        onSelectNow={handleCameraCapture}
        onSelectLater={() => router.push("/split-later/quick")}
      />
    </>
  );
};
