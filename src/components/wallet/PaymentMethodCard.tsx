import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WalletMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { LIST_ROW_LINK_CLASS } from "@/components/splitbill/SplitBillListCard";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import type { PaymentMethod } from "@/store/useWalletStore";
import { ProviderLogo } from "./ProviderPickerGrid";

/** One wallet in a `divide-y` list; opens it on the wallet page. */
export const PaymentMethodCard = ({ method }: { method: PaymentMethod }) => {
  const isBank = method.type === "bank";
  const info = getProviderLogoInfo(method.providerName, isBank ? "bank" : "ewallet");
  const number = isBank ? method.accountNumber : method.phoneNumber;

  return (
    <Link href={`/member/wallet?open=${method.id}`} className={LIST_ROW_LINK_CLASS}>
      <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-[8px] border border-slate-200/80 bg-white px-2">
        {info.slug ? (
          <span className="flex h-5 w-full items-center justify-center overflow-hidden" aria-hidden>
            <ProviderLogo entry={{ value: method.providerName, info }} className="h-full w-full" />
          </span>
        ) : (
          <WalletMiniIcon className="h-7 w-7" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{method.providerName}</span>
        {/* Last 4 digits only, so the page can be shown to others */}
        <span className="block truncate text-xs text-muted-foreground tabular-nums">
          {isBank ? "Rekening" : "E-wallet"} •• {number?.slice(-4) || "••••"}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
};
