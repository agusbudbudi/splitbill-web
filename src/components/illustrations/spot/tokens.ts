/**
 * Shared palette and geometry for SplitBill spot illustrations: the small
 * inline-SVG pictures used in empty states, success states and feature hints.
 *
 * Rules live in .claude/skills/splitbill-spot-illustration/SKILL.md. Every spot
 * illustration takes its colors from here, never from ad-hoc hex values, so the
 * whole set stays one family.
 */
export const SPOT = {
  /** Canvas: every spot illustration draws on a 120 x 120 viewBox. */
  size: 120,
  /** Outline: dark muted slate, never pure black. */
  ink: "#3B4A5E",
  strokeWidth: 2.5,

  /** Brand accent (globals.css --primary) with one shade and one tint. */
  brand: "#479FEA",
  brandShade: "#2F86D6",
  brandTint: "#DCEEFC",

  /** Paper / object surfaces: warm off-white with one flat shadow tone. */
  surface: "#FFFDF8",
  surfaceShade: "#EEF2F7",

  /** Placeholder content (text lines, empty rows). */
  muted: "#D9E2EC",

  /** Secondary accent, sparingly: one small detail per picture at most. */
  cream: "#FFE7A8",

  white: "#FFFFFF",
} as const;

/**
 * Category hues for mini icons that sit side by side and should be told apart
 * at a glance (e.g. the four extra-cost types). Mini icons are solid shapes
 * with no outline: the body is a soft diagonal gradient from `from` (light,
 * top-left) to `to` (deep, bottom-right), details are white. Spot
 * illustrations stay brand blue with `SPOT.ink`; hues are for mini icons only.
 */
export const HUES = {
  blue: { from: "#8CC8F7", to: "#3B8FE0" },
  amber: { from: "#FFD37A", to: "#F59E0B" },
  green: { from: "#6EE7B7", to: "#0EA371" },
  violet: { from: "#C4B5FD", to: "#7C4DFF" },
  /** Royal indigo: the VIP badge rim (matches the old icon-vip.png frame). */
  royal: { from: "#5F72FF", to: "#3326C9" },
  /** Bright gold: the VIP badge face, lighter and more saturated than amber. */
  gold: { from: "#FFF3A3", to: "#FFB300" },
  /** Neutral slate: the inactive state of icons that switch on/off (bottom nav). */
  slate: { from: "#D3DBE5", to: "#9AA8BA" },
  /** Rose red: destructive actions only (delete). */
  rose: { from: "#FDA4AF", to: "#E11D48" },
} as const;

export type HueName = keyof typeof HUES;
