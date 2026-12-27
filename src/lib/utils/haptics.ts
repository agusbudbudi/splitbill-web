/**
 * Light haptic feedback via the Vibration API. Works on Android (browser and
 * installed PWA); iOS Safari has no Vibration API, so this is a silent no-op
 * there. Never throws.
 */
const PATTERNS: Record<"light" | "medium" | "error", VibratePattern> = {
  /** A selection or toggle: adding a person, assigning an item. */
  light: 8,
  /** Moving forward through a flow. */
  medium: 15,
  /** Something went wrong, e.g. a blocked step. */
  error: [20, 40, 20],
};

export type HapticKind = keyof typeof PATTERNS;

export function haptic(kind: HapticKind = "light") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    // Some browsers throw when vibration is blocked (e.g. before user activation).
  }
}
