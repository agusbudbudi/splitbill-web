import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import DonateClientPage from "./DonateClientPage";

export const metadata: Metadata = buildMetadata({
  title: "Dukung SplitBill - Donasi untuk Developer",
  description: "Dukung pengembangan SplitBill agar tetap bisa dipakai gratis. Donasi darimu membantu biaya operasional server dan pengembangan fitur AI Scan terbaru.",
  path: "/donate",
});

export default function DonatePage() {
  return <DonateClientPage />;
}
