/**
 * Single source of truth for all payment provider logo mappings.
 * Uses idn-finlogos slugs where available; falls back to `image` path for custom assets.
 *
 * Slugs are taken from the `idn-finlogos` package manifest.
 * To add a new provider, add an entry here AND import its slug in
 * `src/components/wallet/DynamicFinLogo.tsx` (KNOWN_LOGOS), otherwise the
 * logo falls back to the ~9 MB full set.
 */

export interface ProviderLogoInfo {
  /** Brand color used for card backgrounds and accent borders */
  color: string;
  /** idn-finlogos slug. Preferred over `image`. */
  slug?: string;
  /** Fallback image path (public directory) when no slug is available. */
  image?: string;
  /** Display name when it differs from the key (only the generic entry). */
  label?: string;
  /** Logo is a square mark without the name: show the name next to it. */
  square?: boolean;
  /** Extra search terms for the "Bank lain" search. */
  aliases?: string[];
  /** Shown in the first-level picker grid; the rest live under "Bank lain". */
  popular?: boolean;
}

const GENERIC_LOGO: ProviderLogoInfo = { color: "#666", image: "/img/split-bill-logo-basic.png" };

/**
 * Keys are what gets saved as `providerName`, so never rename an existing key.
 * Order = order in the picker.
 */
export const BANK_LOGOS: Record<string, ProviderLogoInfo> = {
  BCA: { color: "#1976D2", slug: "bca", popular: true },
  BRI: { color: "#0D47A1", slug: "bri", popular: true },
  Mandiri: { color: "#1565C0", slug: "mandiri", popular: true },
  BNI: { color: "#FF8A00", slug: "bni", popular: true },
  BSI: { color: "#26A69A", slug: "bsi", popular: true, aliases: ["Bank Syariah Indonesia"] },
  SeaBank: { color: "#FF7043", slug: "seabank", popular: true },
  Jago: { color: "#F5A623", slug: "jago", popular: true, aliases: ["Bank Jago"] },
  "blu BCA": { color: "#1FB6FF", slug: "blu-bca", popular: true, aliases: ["blu", "blu by BCA Digital"] },
  "CIMB Niaga": { color: "#B71C1C", slug: "cimb-niaga", square: true, popular: true },
  Permata: { color: "#29B6F6", slug: "permata-bank-new", aliases: ["PermataBank"] },
  BTN: { color: "#039BE5", slug: "btn-new", aliases: ["Bank Tabungan Negara"] },
  Danamon: { color: "#F57C00", slug: "danamon" },
  OCBC: { color: "#D32F2F", slug: "ocbc-nisp", square: true, aliases: ["OCBC NISP"] },
  "Bank Neo": { color: "#FFB300", slug: "neobank", square: true, aliases: ["Neo Commerce", "BNC"] },
  Superbank: { color: "#6A1B9A", slug: "superbank", square: true },
  "Allo Bank": { color: "#E53935", slug: "allo", square: true, aliases: ["Allo"] },
  "Bank Mega": { color: "#F9A825", slug: "mega", aliases: ["Mega"] },
  Maybank: { color: "#FBC02D", slug: "maybank" },
  "BCA Syariah": { color: "#00897B", slug: "bca-syariah" },
  Krom: { color: "#212121", slug: "krom", square: true, aliases: ["Krom Bank"] },
  Jenius: { color: "#00A8E1", slug: "jenius" },
  /** Generic fallback: no idn-finlogos slug, uses local asset */
  BankTransfer: { ...GENERIC_LOGO, label: "Bank lain" },
};

export const EWALLET_LOGOS: Record<string, ProviderLogoInfo> = {
  GoPay: { color: "#00aa13", slug: "gopay" },
  OVO: { color: "#4c2c92", slug: "ovo-new-alt" },
  DANA: { color: "#118eea", slug: "dana" },
  ShopeePay: { color: "#ee4d2d", slug: "shopee-pay" },
  LinkAja: { color: "#e31e24", slug: "linkaja" },
  AstraPay: { color: "#0045E5", slug: "astra-pay", square: true, aliases: ["Astra Pay"] },
};

/** lowercase key/alias -> canonical key, built once. Banks win over e-wallets. */
const LOOKUP = new Map<string, { key: string; info: ProviderLogoInfo; type: "bank" | "ewallet" }>();
for (const [type, map] of [["ewallet", EWALLET_LOGOS], ["bank", BANK_LOGOS]] as const) {
  for (const [key, info] of Object.entries(map)) {
    if (key === "BankTransfer") continue;
    for (const name of [key, ...(info.aliases ?? [])]) LOOKUP.set(name.toLowerCase(), { key, info, type });
  }
}

/** Case-insensitive lookup across both maps, by key or alias. */
function findLogo(providerName: string): ProviderLogoInfo | undefined {
  return (BANK_LOGOS[providerName] ?? EWALLET_LOGOS[providerName]) || LOOKUP.get(providerName.trim().toLowerCase())?.info;
}

/**
 * Canonical bank key for a name typed by hand under "Bank lain" (e.g. "bca" -> "BCA"),
 * so the same bank is always saved under one name. Undefined when it isn't a known bank.
 */
export function resolveBankKey(name: string): string | undefined {
  const hit = LOOKUP.get(name.trim().toLowerCase());
  return hit?.type === "bank" ? hit.key : undefined;
}

/**
 * Resolve logo info for any provider name, with sensible fallbacks.
 * Looks in both maps, so older data still resolves (Jenius used to be saved
 * as an e-wallet) and a bank typed by hand under "Bank lain" (e.g. "danamon")
 * still gets its logo.
 */
export function getProviderLogoInfo(
  providerName: string,
  type: "bank" | "ewallet"
): ProviderLogoInfo {
  const found = findLogo(providerName);
  if (found) return found;
  return type === "bank" ? BANK_LOGOS["BankTransfer"] : GENERIC_LOGO;
}
