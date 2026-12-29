export const GUEST_LIMIT = 1;
export const TRACKER_KEY = "sb_guest_scan_tracker";
export const GUEST_QUOTA_CHANGED_EVENT = "sb-guest-quota-changed";

export interface GuestTracker {
  count: number;
  lastScanDate: string;
}

/** Day key for the tracker. UTC on purpose: kept as it always was */
const todayKey = () => new Date().toISOString().split("T")[0];

const writeTracker = (tracker: GuestTracker) => {
  localStorage.setItem(TRACKER_KEY, JSON.stringify(tracker));
  window.dispatchEvent(new Event(GUEST_QUOTA_CHANGED_EVENT));
};

export const getGuestScanQuota = (): { allowed: boolean; remaining: number } => {
  if (typeof window === "undefined") return { allowed: true, remaining: GUEST_LIMIT };
  const today = todayKey();
  const dataStr = localStorage.getItem(TRACKER_KEY);

  if (!dataStr) return { allowed: true, remaining: GUEST_LIMIT };

  try {
    const tracker: GuestTracker = JSON.parse(dataStr);
    if (tracker.lastScanDate !== today) {
      return { allowed: true, remaining: GUEST_LIMIT };
    }
    return {
      allowed: tracker.count < GUEST_LIMIT,
      remaining: Math.max(0, GUEST_LIMIT - tracker.count)
    };
  } catch {
    return { allowed: true, remaining: GUEST_LIMIT };
  }
};

export const incrementGuestScanCount = () => {
  if (typeof window === "undefined") return;
  const today = todayKey();
  const dataStr = localStorage.getItem(TRACKER_KEY);
  let tracker: GuestTracker = { count: 1, lastScanDate: today };

  if (dataStr) {
    try {
      const parsed: GuestTracker = JSON.parse(dataStr);
      if (parsed.lastScanDate === today) {
        tracker.count = parsed.count + 1;
      }
    } catch (e) {
      // Ignore
    }
  }
  writeTracker(tracker);
};

/**
 * The server said no (429) while the local tracker still showed scans left,
 * e.g. a new browser or cleared storage on an already-limited network.
 * Trust the server: use up today's local quota so the UI shows the barrier.
 */
export const markGuestQuotaExhausted = () => {
  if (typeof window === "undefined") return;
  writeTracker({ count: GUEST_LIMIT, lastScanDate: todayKey() });
};
