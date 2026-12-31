import { DynamicFinLogo } from "@/components/wallet/DynamicFinLogo";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import type { PaymentMethod } from "@/store/useWalletStore";

/** Bank or e-wallet logo on a soft tile, next to the provider's name. */
export function ProviderLogo({ method }: { method: Pick<PaymentMethod, "providerName" | "type"> }) {
  const logo = getProviderLogoInfo(method.providerName, method.type === "bank" ? "bank" : "ewallet");

  return (
    <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[8px] bg-slate-50 p-1.5">
      {logo.slug ? (
        <DynamicFinLogo slug={logo.slug} aria-hidden className="h-full w-full" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo.image} alt="" className="h-full w-full object-contain" />
      )}
    </span>
  );
}
