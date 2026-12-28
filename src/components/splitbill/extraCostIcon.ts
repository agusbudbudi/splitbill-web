import {
  DiscountMiniIcon,
  OtherCostMiniIcon,
  ServiceMiniIcon,
  TaxMiniIcon,
  type MiniIconProps,
} from "@/components/illustrations/icons/MiniIcons";
import type { HueName } from "@/components/illustrations/spot/tokens";
import type { ComponentType } from "react";

/**
 * Picks the mini icon + hue for an extra cost from its name (and sign), the
 * same pairing the Biaya Tambahan tiles use: tax blue, service amber,
 * discount green, anything else violet.
 */
export function extraCostIcon(
  name: string,
  amount: number,
): { icon: ComponentType<MiniIconProps>; hue: HueName } {
  const n = name.toLowerCase();
  if (amount < 0 || ["diskon", "discount", "potongan", "promo", "voucher"].some((k) => n.includes(k)))
    return { icon: DiscountMiniIcon, hue: "green" };
  if (["pajak", "tax", "ppn", "pb1"].some((k) => n.includes(k))) return { icon: TaxMiniIcon, hue: "blue" };
  if (n.includes("service") || n.includes("layanan")) return { icon: ServiceMiniIcon, hue: "amber" };
  return { icon: OtherCostMiniIcon, hue: "violet" };
}
