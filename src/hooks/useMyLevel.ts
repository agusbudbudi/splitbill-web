import { useEffect, useState } from "react";
import { fetchMyLevel } from "@/lib/api/levels";
import type { UserLevelMeResponse } from "@/lib/types/level";

/**
 * The user's level and stats. Components mounting together share one request
 * (fetchMyLevel dedupes it). `data` stays null when it could not be loaded.
 */
export function useMyLevel() {
  const [data, setData] = useState<UserLevelMeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMyLevel()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        console.warn("Failed to fetch user level:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading };
}
