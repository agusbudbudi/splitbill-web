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

const LABEL_CLASS = "text-[11px] font-semibold leading-4";

interface NavItemProps {
  path: string;
  label: string;
  icon: React.ComponentType<MiniIconProps>;
  active: boolean;
}

const NavItem = ({ path, label, icon: Icon, active }: NavItemProps) => (
  <Link
    href={path}
    aria-current={active ? "page" : undefined}
    className={cn(
      "relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none",
      active ? "text-primary" : "text-muted-foreground",
    )}
  >
    {active && <span aria-hidden className="absolute top-0 h-[3px] w-8 rounded-b-full bg-primary" />}
    <Icon hue={active ? "blue" : "slate"} className="h-6 w-6" />
    <span className={LABEL_CLASS}>{label}</span>
  </Link>
);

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
      label: "Split bill",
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

  // Native shell has its own bottom tab bar — avoid a duplicate nav here.
  if (isNativeApp) return null;

  return (
    <>
      {/* In-flow spacer, exactly as tall as the fixed nav below */}
      <div className="pointer-events-none box-content h-14 w-full pb-safe lg:hidden" />

      {/* Equal columns: every item keeps its place down to 320px */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 left-0 right-0 z-40 mx-auto grid w-full max-w-[600px] auto-rows-[56px] grid-cols-5 bg-white px-2 pb-safe shadow-[0_-1px_0_rgba(15,23,42,0.06),0_-10px_30px_rgba(15,23,42,0.05)] lg:hidden"
      >
        {leftMenuItems.map((item) => (
          <NavItem key={item.path} {...item} active={isActive(item.path)} />
        ))}

        {/* Center: scan button, rising above the bar */}
        <div className="relative flex flex-col items-center justify-end pb-1.5">
          <button
            type="button"
            onClick={() => setIsScanChoiceOpen(true)}
            aria-label="Scan struk"
            className={cn(
              "absolute -top-6 flex h-[60px] w-[60px] cursor-pointer items-center justify-center rounded-full border-4 border-white",
              "bg-gradient-to-br from-[#5AAEF0] via-primary to-violet-600",
              "transition-transform duration-200 active:scale-95 motion-reduce:transition-none",
              // Reaches down over the label, so tapping "Scan" works too
              "after:absolute after:-bottom-6 after:inset-x-0 after:top-0 after:content-['']",
            )}
          >
            <NavScanMiniIcon onColor className="h-7 w-7" />
          </button>
          <span aria-hidden className={cn(LABEL_CLASS, "text-foreground")}>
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
          <NavItem
            key={item.activePath ?? item.path}
            path={item.path}
            label={item.label}
            icon={item.icon}
            active={isActive(item.activePath ?? item.path)}
          />
        ))}
      </nav>

      <ScanChoiceBottomSheet
        isOpen={isScanChoiceOpen}
        onClose={() => setIsScanChoiceOpen(false)}
        onSelectNow={handleCameraCapture}
        onSelectLater={() => router.push("/split-later/quick")}
      />
    </>
  );
};
