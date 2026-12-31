import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "dan")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatToIDR(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// Versi ringkas buat stat tile kecil (mis. "1,2 jt", "500 rb") — dipakai bareng
// di HomeHero (home member) dan LevelDetailPanel biar formatnya konsisten.
export function formatCompactIDR(amount: number) {
  const short = (value: number) => value.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  if (amount >= 1_000_000_000) return `${short(amount / 1_000_000_000)} M`;
  if (amount >= 1_000_000) return `${short(amount / 1_000_000)} jt`;
  if (amount >= 1_000) return `${Math.round(amount / 1_000)} rb`;
  return formatToIDR(amount);
}

export function formatRelativeTime(dateInput: string | Date | undefined) {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  const timeStr = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (diffInDays === 0) {
    return `Tadi pukul ${timeStr}`;
  } else if (diffInDays === 1) {
    return `Kemarin pukul ${timeStr}`;
  } else {
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    });
  }
}

export function formatDate(
  dateInput: string | Date | undefined,
  includeTime = false,
) {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
  }

  return date.toLocaleDateString("id-ID", options);
}

export function getDefaultActivityName(date: Date = new Date()) {
  return `Split Bill ${date.toLocaleDateString("id-ID", { day: "numeric", month: "long" })}`;
}

/**
 * The one place that knows which DiceBear avatar style the app uses.
 * Change the version/style here and every avatar follows.
 * Styles: https://www.dicebear.com/styles/
 */
const DICEBEAR_VERSION = "11.x";
const DICEBEAR_STYLE = "jonna";
const AVATAR_BACKGROUNDS = {
  /** Pastel palette, picked per seed */
  pastel: "b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf",
  /** Single light blue (the signed-in user's own avatar) */
  blue: "b6e3f4",
  none: "",
} as const;
/**
 * Light skin tones only (the two lightest of jonna's 8 defaults). Two values
 * instead of one: with a single tone the PRNG also collapses every
 * background to the same pastel.
 */
const AVATAR_SKIN_COLORS = "f2ba8f,fccca6";

export interface AvatarOptions {
  /**
   * "png" for anything rendered to an image or PDF (html-to-image,
   * @react-pdf/renderer), which can't draw a remote SVG. Default "svg".
   */
  format?: "svg" | "png";
  /** Pixel size; omit for the API default */
  size?: number;
  background?: keyof typeof AVATAR_BACKGROUNDS;
}

/** DiceBear avatar URL for any seed (name, email, id). */
export function getDicebearAvatarUrl(
  seed: string,
  { format = "svg", size, background = "pastel" }: AvatarOptions = {},
) {
  const params: string[] = [];
  const bg = AVATAR_BACKGROUNDS[background];
  if (bg) params.push(`backgroundColor=${bg}`);
  if (size) params.push(`size=${size}`);
  params.push(`skinColor=${AVATAR_SKIN_COLORS}`);
  params.push(`seed=${encodeURIComponent(seed)}`);
  return `https://api.dicebear.com/${DICEBEAR_VERSION}/${DICEBEAR_STYLE}/${format}?${params.join("&")}`;
}

export function getAvatarUrl(user?: { email?: string | null; image?: string | null } | null) {
  if (user?.image) {
    return user.image;
  }
  return getDicebearAvatarUrl(user?.email || "default", { background: "blue" });
}

/** Dicebear avatar for a participant/friend name (split-bill people, chips, avatar grids). */
export function getFriendAvatarUrl(name: string, size: number = 64) {
  return getDicebearAvatarUrl(name, { size });
}

/**
 * True when this page is loaded inside the splitbill-native WebView shell
 * (which sets a custom UA suffix via `applicationNameForUserAgent`). The
 * native shell has its own header/tab bar, so web-only chrome should hide.
 */
export function isNativeAppWebView() {
  if (typeof navigator === "undefined") return false;
  return navigator.userAgent.includes("SplitBillNativeApp");
}
