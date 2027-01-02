import { apiClient } from "@/lib/api/client";
import { requestCms, CMS_FETCH_CACHE } from "./content";

/** Cache tag on the public stats fetch (hourly ISR like the rest of the landing). */
export const TRUST_STATS_CACHE_TAG = "trust-stats";

interface PublicStats {
  registeredUsers: number;
  splitBillsCreated: number;
  avgRating: number | null;
  reviewCount: number;
}

export interface TrustStat {
  id: "users" | "bills" | "rating";
  value: string;
  label: string;
}

// Rating only shows when it's both good and backed by enough reviews, so the
// row hides itself instead of advertising a weak or thin score.
const MIN_RATING = 4.5;
const MIN_REVIEWS = 20;
// Counts below this read as "tiny", which hurts more than it helps
const MIN_COUNT = 100;

/**
 * Rounds down to a short Indonesian "at least" figure: 843 → "800+",
 * 12.480 → "12rb+", 1.250.000 → "1,2jt+". Always floors, so it never overstates.
 */
export function formatTrustCount(n: number): string {
  if (n >= 1_000_000) {
    const jt = Math.floor(n / 100_000) / 10;
    return `${jt.toLocaleString("id-ID", { maximumFractionDigits: 1 })}jt+`;
  }
  if (n >= 10_000) return `${Math.floor(n / 1000)}rb+`;
  if (n >= 1000) {
    const rb = Math.floor(n / 100) / 10;
    return `${rb.toLocaleString("id-ID", { maximumFractionDigits: 1 })}rb+`;
  }
  if (n >= 100) return `${Math.floor(n / 100) * 100}+`;
  return `${n}`;
}

/** Review count floored to a round "10+"-style figure for the rating label */
const formatReviewCount = (n: number) =>
  n >= 100 ? formatTrustCount(n) : `${Math.floor(n / 10) * 10}+`;

export function toTrustStats(stats: PublicStats | null): TrustStat[] {
  if (!stats) return [];
  const items: TrustStat[] = [];
  if (stats.registeredUsers >= MIN_COUNT) {
    items.push({ id: "users", value: formatTrustCount(stats.registeredUsers), label: "pengguna terdaftar" });
  }
  if (stats.splitBillsCreated >= MIN_COUNT) {
    items.push({ id: "bills", value: formatTrustCount(stats.splitBillsCreated), label: "split bill dibuat" });
  }
  if (stats.avgRating !== null && stats.avgRating >= MIN_RATING && stats.reviewCount >= MIN_REVIEWS) {
    items.push({
      id: "rating",
      value: `${stats.avgRating.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/5`,
      label: `dari ${formatReviewCount(stats.reviewCount)} ulasan`,
    });
  }
  return items;
}

/**
 * Landing trust numbers from splitbill-be's public stats endpoint. Never
 * throws: on timeout/error the hero just renders without the row.
 */
export async function getTrustStats(): Promise<TrustStat[]> {
  try {
    const json = await requestCms((signal) =>
      apiClient.request<{ success: boolean; data?: PublicStats }>("/api/stats/public", {
        method: "GET",
        skipAuth: true,
        ...CMS_FETCH_CACHE(TRUST_STATS_CACHE_TAG),
        signal,
      }),
    );
    return toTrustStats(json?.data ?? null);
  } catch (error) {
    console.error("Failed to fetch landing trust stats:", error);
    return [];
  }
}
