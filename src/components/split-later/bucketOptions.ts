import type { BucketType } from "@/store/useSplitLaterStore";

/** Shared by the create wizard and the edit sheet. */
export const BUCKET_TYPE_OPTIONS: {
  value: BucketType;
  label: string;
  emoji: string;
}[] = [
  { value: "trip", label: "Liburan", emoji: "✈️" },
  { value: "hangout", label: "Makan / nongkrong", emoji: "🍜" },
  { value: "event", label: "Pesta / konser", emoji: "🎉" },
  { value: "office", label: "Kantor", emoji: "💼" },
  { value: "household", label: "Belanja", emoji: "🏠" },
  { value: "event", label: "Arisan", emoji: "🎈" },
  { value: "other", label: "Olahraga", emoji: "⚽" },
  { value: "other", label: "Kado / ultah", emoji: "🎁" },
  { value: "other", label: "Lainnya", emoji: "📦" },
];

export const EMOJI_OPTIONS = ["✈️", "🏖️", "🏔️", "🍜", "🎉", "💼", "🏠", "🌴", "🎈", "⚽", "🎁", "📦"];

export const MIN_PEOPLE = 2;
