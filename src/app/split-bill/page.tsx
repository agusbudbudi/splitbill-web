/**
 * Split Bill Page — Server Component wrapper
 *
 * The tool itself, not a landing page: `noindex, follow` and out of the
 * sitemap, so the homepage is the one page that ranks for "split bill" /
 * "split bill online". Until Jan 2027 both carried a "Split Bill Online
 * Gratis" title, H1 and explainer, and split the ranking between them.
 * Links from here are still followed.
 *
 * All interactive UI is in SplitBillClientPage (Client Component).
 */

import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import SplitBillClientPage from "./SplitBillClientPage";

export const metadata: Metadata = buildMetadata({
  title: "Split Bill: Kalkulator Bagi Tagihan | SplitBill",
  description: "Kalkulator split bill: scan struk pakai AI, atur pajak & service charge, langsung tahu siapa bayar berapa.",
  path: "/split-bill",
  socialDescription: "Mulai split bill online gratis! Scan struk, input pengeluaran, dan dapatkan rincian pembayaran otomatis. Cepat dan tanpa install.",
  image: {
    url: "/img/cara-pakai/split-bill/hero-split-bill-cara-pakai-new.png",
    width: 1920,
    height: 900,
    alt: "Split bill dengan AI scan struk di SplitBill",
  },
  noindex: true,
});

export default function SplitBillPage() {
  return (
    <>
      <h1 className="sr-only">Split bill</h1>
      <SplitBillClientPage />
    </>
  );
}
