import React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LINK_CLASS =
  "flex h-11 items-center rounded-sm px-2 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary";

/** Quiet end of the profile page: logo, legal links, version. */
export const BrandingFooter = ({ className }: { className?: string }) => (
  <footer className={cn("flex flex-col items-center text-xs text-muted-foreground", className)}>
    <Image
      src="/img/split-bill-logo-basic.png"
      alt="SplitBill"
      width={130}
      height={36}
      className="h-6 w-auto object-contain opacity-50 grayscale"
    />
    <div className="mt-1 flex items-center">
      <Link href="/privacy" className={LINK_CLASS}>
        Kebijakan privasi
      </Link>
      <span aria-hidden>·</span>
      <Link href="/terms" className={LINK_CLASS}>
        Syarat dan ketentuan
      </Link>
    </div>
    <p>Versi 3.0.0</p>
  </footer>
);
